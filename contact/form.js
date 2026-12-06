(function () {
  "use strict";
  var cfg = window.BTUFF_CONTACT || {};
  var PLACEHOLDER = "PREVIEW_NOT_SENDING";
  var endpoint = String(cfg.endpoint || PLACEHOLDER);
  var isPreview = endpoint === PLACEHOLDER;
  var fallback = cfg.fallbackEmail || "admin@b-tuff.co";

  var form = document.getElementById("contact-form");
  if (!form) return;
  var submitBtn = document.getElementById("submit-btn");
  var lede = document.getElementById("lede");
  var previewNote = document.getElementById("preview-note");
  var successPanel = document.getElementById("success-panel");
  var successPreview = document.getElementById("success-preview");
  var successText = document.getElementById("success-text");
  var successTitle = document.getElementById("success-title");
  var errorPanel = document.getElementById("error-panel");
  var errorMail = document.getElementById("error-mail");
  var loadedAt = Date.now();
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  errorMail.href = "mailto:" + fallback;
  errorMail.textContent = fallback;
  if (isPreview) previewNote.hidden = false;

  var fields = {
    name: { el: document.getElementById("name"), msg: "Please enter your name." },
    email: { el: document.getElementById("email"), msg: "Please enter your email address." },
    phone: { el: document.getElementById("phone") },
    topic: { el: document.getElementById("topic"), msg: "Please choose what we can help with." },
    message: { el: document.getElementById("message"), msg: "Please tell us a little about what you need." }
  };

  function wrap(id) { return document.getElementById("field-" + id); }
  function val(id) { return fields[id].el.value.trim(); }
  function setError(id, text) {
    var w = wrap(id), e = document.getElementById("error-" + id);
    if (!w || !e) return;
    w.classList.add("is-invalid");
    e.textContent = text;
    fields[id].el.setAttribute("aria-invalid", "true");
  }
  function clearError(id) {
    var w = wrap(id), e = document.getElementById("error-" + id);
    if (!w || !e) return;
    w.classList.remove("is-invalid");
    e.textContent = "";
    fields[id].el.removeAttribute("aria-invalid");
  }

  function validate() {
    var first = null;
    function bad(id, text) { setError(id, text); if (!first) first = fields[id].el; }
    Object.keys(fields).forEach(clearError);
    if (!val("name")) bad("name", fields.name.msg);
    if (!val("email")) bad("email", fields.email.msg);
    else if (!EMAIL_RE.test(val("email"))) bad("email", "That email address does not look right. Please check it.");
    var phone = val("phone");
    if (phone && (phone.replace(/\D/g, "").length < 7 || !/^[0-9+().\-\s]+(ext\.?\s*\d+)?$/i.test(phone))) {
      bad("phone", "Please enter a phone number, or leave this blank.");
    }
    if (!val("topic")) bad("topic", fields.topic.msg);
    if (!val("message")) bad("message", fields.message.msg);
    if (first) { first.focus(); return false; }
    return true;
  }

  Object.keys(fields).forEach(function (id) {
    var ev = id === "topic" ? "change" : "input";
    fields[id].el.addEventListener(ev, function () {
      if (wrap(id).classList.contains("is-invalid") && fields[id].el.value.trim()) clearError(id);
    });
  });

  function busy(on) {
    submitBtn.disabled = on;
    submitBtn.textContent = on ? "Sending..." : "Send message";
  }

  function showSuccess() {
    form.hidden = true;
    lede.hidden = true;
    errorPanel.hidden = true;
    previewNote.hidden = true;
    successText.textContent = "We will read it and write back to you at " + val("email") + ".";
    if (isPreview) successPreview.hidden = false;
    successPanel.hidden = false;
    successTitle.focus();
  }

  function showError() {
    errorPanel.hidden = false;
    errorPanel.focus();
  }

  function payload() {
    var p = new URLSearchParams();
    var topic = val("topic");
    p.set("name", val("name"));
    p.set("email", val("email"));
    p.set("phone", val("phone"));
    p.set("company", document.getElementById("company").value.trim());
    p.set("topic", topic);
    p.set("message", val("message"));
    p.set("_honey", document.getElementById("website").value);
    p.set("_elapsed_ms", String(Date.now() - loadedAt));
    p.set("_page", location.href);
    return p;
  }

  /* Apps Script web apps redirect to script.googleusercontent.com and
     do not send CORS headers, so a cors-mode fetch fails even when mail
     was sent. A completed no-cors (opaque) request is treated as success.
     If fetch is unavailable, post through a hidden iframe instead. */
  function send(body) {
    if (typeof fetch === "function") {
      return fetch(endpoint, {
        method: "POST",
        mode: "no-cors",
        redirect: "follow",
        body: body
      }).then(function () {
        return { ok: true };
      });
    }
    return postThroughIframe(body);
  }

  function postThroughIframe(body) {
    return new Promise(function (resolve, reject) {
      var frame = document.createElement("iframe");
      frame.name = "btuff-contact-sink";
      frame.setAttribute("title", "");
      frame.style.cssText = "position:absolute;width:1px;height:1px;left:-9999px;border:0;";
      var work = document.createElement("form");
      work.action = endpoint;
      work.method = "POST";
      work.target = "btuff-contact-sink";
      work.style.display = "none";
      body.forEach(function (value, key) {
        var input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = value;
        work.appendChild(input);
      });
      var done = false;
      var timer = window.setTimeout(function () {
        if (done) return;
        done = true;
        cleanup();
        resolve({ ok: true });
      }, 8000);
      frame.addEventListener("load", function () {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        cleanup();
        resolve({ ok: true });
      });
      function cleanup() {
        if (work.parentNode) work.parentNode.removeChild(work);
        if (frame.parentNode) frame.parentNode.removeChild(frame);
      }
      document.body.appendChild(frame);
      document.body.appendChild(work);
      try { work.submit(); } catch (err) {
        window.clearTimeout(timer);
        cleanup();
        reject(err);
      }
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    errorPanel.hidden = true;
    if (!validate()) return;

    if (document.getElementById("website").value) { showSuccess(); return; }

    if (isPreview) {
      var wantsError = /[?&]preview=error\b/.test(location.search);
      busy(true);
      window.setTimeout(function () {
        busy(false);
        if (wantsError) showError(); else showSuccess();
      }, 400);
      return;
    }

    busy(true);
    send(payload()).then(function () {
      showSuccess();
    }).catch(function () {
      showError();
    }).then(function () {
      busy(false);
    });
  });

  if (isPreview && /[?&]preview=success\b/.test(location.search)) {
    fields.name.el.value = "Sample Visitor";
    fields.email.el.value = "visitor@example.com";
    showSuccess();
  }
  if (isPreview && /[?&]preview=failure\b/.test(location.search)) showError();
})();

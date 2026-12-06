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
    /* Extra keys that some form handlers read; others ignore them. */
    p.set("_subject", "b-tuff.co contact: " + topic + " (" + val("name") + ")");
    p.set("_replyto", val("email"));
    p.set("_template", "table");
    p.set("_captcha", "false");
    return p;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    errorPanel.hidden = true;
    if (!validate()) return;

    /* A filled hidden field means a bot. Look successful, send nothing. */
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
    var ctl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = window.setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
    fetch(endpoint, {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: payload(),
      signal: ctl ? ctl.signal : undefined
    }).then(function (res) {
      return res.json().then(function (j) { return { ok: res.ok, j: j }; });
    }).then(function (r) {
      var j = r.j || {};
      var good = r.ok && (j.ok === true || j.success === true || j.success === "true");
      if (good) showSuccess(); else showError();
    }).catch(function () {
      showError();
    }).then(function () {
      window.clearTimeout(timer);
      busy(false);
    });
  });

  /* Preview only: ?preview=success shows the thank-you state directly. */
  if (isPreview && /[?&]preview=success\b/.test(location.search)) {
    fields.name.el.value = "Sample Visitor";
    fields.email.el.value = "visitor@example.com";
    showSuccess();
  }
  if (isPreview && /[?&]preview=failure\b/.test(location.search)) showError();
})();

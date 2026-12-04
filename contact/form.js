(function () {
  var form = document.getElementById("contact-form");
  if (!form) return;

  var PLACEHOLDER_KEY = "REPLACE_WITH_WEB3FORMS_ACCESS_KEY";
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var statusEl = document.getElementById("form-status");
  var submitBtn = document.getElementById("submit-btn");
  var keyInput = document.getElementById("access-key");
  var subjectInput = document.getElementById("mail-subject");
  var fields = {
    name: { el: document.getElementById("name"), required: true, label: "Name" },
    email: { el: document.getElementById("email"), required: true, label: "Email", email: true },
    phone: { el: document.getElementById("phone"), required: false, label: "Phone" },
    company: { el: document.getElementById("company"), required: false, label: "Company" },
    topic: { el: document.getElementById("topic"), required: true, label: "What can we help with?" },
    message: { el: document.getElementById("message"), required: true, label: "Message" }
  };

  function fieldWrap(id) {
    return document.getElementById("field-" + id);
  }

  function errorEl(id) {
    return document.getElementById("error-" + id);
  }

  function clearFieldError(id) {
    var wrap = fieldWrap(id);
    var err = errorEl(id);
    var input = fields[id].el;
    if (wrap) wrap.classList.remove("is-invalid");
    if (err) err.textContent = "";
    if (input) {
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    }
  }

  function setFieldError(id, message) {
    var wrap = fieldWrap(id);
    var err = errorEl(id);
    var input = fields[id].el;
    if (wrap) wrap.classList.add("is-invalid");
    if (err) err.textContent = message;
    if (input) {
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", "error-" + id);
    }
  }

  function valueOf(id) {
    return (fields[id].el.value || "").trim();
  }

  function validate() {
    var firstInvalid = null;
    Object.keys(fields).forEach(function (id) {
      clearFieldError(id);
      var spec = fields[id];
      var value = valueOf(id);
      if (spec.required && !value) {
        var emptyMsg = {
          name: "Enter your name.",
          email: "Enter your email.",
          topic: "Choose what we can help with.",
          message: "Enter a message."
        }[id] || ("Enter " + spec.label.toLowerCase() + ".");
        setFieldError(id, emptyMsg);
        if (!firstInvalid) firstInvalid = spec.el;
        return;
      }
      if (spec.email && value && !EMAIL_RE.test(value)) {
        setFieldError(id, "Enter a valid email address.");
        if (!firstInvalid) firstInvalid = spec.el;
      }
    });
    if (fields.topic.el.value === "" && !firstInvalid) {
      firstInvalid = fields.topic.el;
    }
    return firstInvalid;
  }

  function hasKey() {
    var key = (keyInput && keyInput.value || "").trim();
    return key && key !== PLACEHOLDER_KEY;
  }

  function previewWantsError() {
    try {
      var params = new URLSearchParams(window.location.search);
      return params.get("preview") === "error";
    } catch (e) {
      return false;
    }
  }

  function setBusy(busy) {
    if (!submitBtn) return;
    submitBtn.disabled = busy;
    submitBtn.textContent = busy ? "Sending..." : "Send message";
  }

  function showStatus(kind, title, html) {
    if (!statusEl) return;
    statusEl.hidden = false;
    statusEl.className = "form-status is-" + kind;
    statusEl.innerHTML = "<h2>" + title + "</h2><p>" + html + "</p>";
    statusEl.focus();
  }

  function showSuccess() {
    form.hidden = true;
    var lede = document.querySelector(".lede");
    if (lede) lede.hidden = true;
    statusEl.setAttribute("tabindex", "-1");
    showStatus(
      "success",
      "Thanks, we received your message.",
      "We'll get back to you within one business day."
    );
    statusEl.focus();
  }

  function showError() {
    statusEl.setAttribute("tabindex", "-1");
    showStatus(
      "error",
      "Your message wasn't sent.",
      "Something went wrong. Try again, or email <a href=\"mailto:admin@b-tuff.co\">admin@b-tuff.co</a>."
    );
    statusEl.focus();
  }

  Object.keys(fields).forEach(function (id) {
    fields[id].el.addEventListener("input", function () {
      if (fieldWrap(id) && fieldWrap(id).classList.contains("is-invalid")) {
        if (id === "email") {
          var value = valueOf(id);
          if (value && EMAIL_RE.test(value)) clearFieldError(id);
          else if (!value) clearFieldError(id);
        } else if (valueOf(id) || !fields[id].required) {
          if (fields[id].required && !valueOf(id)) return;
          clearFieldError(id);
        }
      }
    });
    fields[id].el.addEventListener("change", function () {
      if (fields[id].required && valueOf(id)) clearFieldError(id);
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (statusEl) {
      statusEl.hidden = true;
      statusEl.className = "form-status";
      statusEl.innerHTML = "";
    }

    var honey = document.getElementById("company_website");
    if (honey && honey.value) {
      showSuccess();
      return;
    }

    var firstInvalid = validate();
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    subjectInput.value = "b-tuff.co contact form: " + valueOf("name");

    var replyto = document.querySelector("input[name='replyto']");
    if (!replyto) {
      replyto = document.createElement("input");
      replyto.type = "hidden";
      replyto.name = "replyto";
      form.appendChild(replyto);
    }
    replyto.value = valueOf("email");

    setBusy(true);

    if (!hasKey()) {
      window.setTimeout(function () {
        setBusy(false);
        if (previewWantsError()) showError();
        else showSuccess();
      }, 400);
      return;
    }

    var data = new FormData(form);
    data.delete("company_website");

    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      body: data
    })
      .then(function (res) {
        return res.json().then(function (body) {
          return { ok: res.ok && body && body.success, body: body };
        }, function () {
          return { ok: false, body: null };
        });
      })
      .then(function (result) {
        setBusy(false);
        if (result.ok) showSuccess();
        else showError();
      })
      .catch(function () {
        setBusy(false);
        showError();
      });
  });
})();

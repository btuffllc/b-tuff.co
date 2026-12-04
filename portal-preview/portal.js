/* B-Tuff client portal mockup. Draft only. No real auth, no network calls. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function params() { return new URLSearchParams(window.location.search); }

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1048576) return (bytes / 1024).toFixed(1).replace(/\.0$/, "") + " KB";
    return (bytes / 1048576).toFixed(1).replace(/\.0$/, "") + " MB";
  }

  /* Login: magic-link placeholder. No network, no real auth. */
  function initLogin() {
    var form = qs("#login-form");
    if (!form) return;

    var email = qs("#email");
    var submit = qs("#login-submit");
    var fieldError = qs("#email-error");
    var sendError = qs("#login-error");
    var expired = qs("#login-expired");
    var sending = qs("#login-sending");
    var sentPanel = qs("#login-sent");
    var sentEmail = qs("#sent-email");
    var sentHeading = qs("#sent-heading");
    var useAnother = qs("#use-another-email");
    var query = params();
    var state = query.get("state") || query.get("error") || "";

    function setFieldError(message) {
      if (!email) return;
      if (message) {
        email.setAttribute("aria-invalid", "true");
        email.setAttribute("aria-describedby", "email-hint email-error");
        if (fieldError) {
          fieldError.hidden = false;
          fieldError.textContent = message;
        }
      } else {
        email.removeAttribute("aria-invalid");
        email.setAttribute("aria-describedby", "email-hint");
        if (fieldError) {
          fieldError.hidden = true;
          fieldError.textContent = "";
        }
      }
    }

    function setSending(on) {
      if (sending) sending.hidden = !on;
      form.setAttribute("aria-busy", on ? "true" : "false");
      if (email) email.disabled = on;
      if (submit) {
        submit.disabled = on;
        submit.textContent = on ? "Sending sign-in link…" : "Email me a sign-in link";
      }
    }

    function showSent(address, moveFocus) {
      form.hidden = true;
      if (sendError) sendError.hidden = true;
      if (expired) expired.hidden = true;
      if (sentEmail) sentEmail.textContent = address || "that address";
      if (sentPanel) sentPanel.hidden = false;
      setSending(false);
      if (moveFocus && sentHeading && sentHeading.focus) sentHeading.focus();
    }

    function showForm() {
      form.hidden = false;
      if (sentPanel) sentPanel.hidden = true;
      setSending(false);
      setFieldError("");
      if (email && email.focus) email.focus();
    }

    function validEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    if (state === "error") {
      if (sendError) sendError.hidden = false;
    }
    if (state === "expired") {
      if (expired) expired.hidden = false;
    }
    if (state === "sending") {
      setSending(true);
    }
    if (state === "sent") {
      showSent(query.get("email") || "that address", false);
    }

    if (useAnother) {
      useAnother.addEventListener("click", function () {
        showForm();
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (sendError) sendError.hidden = true;
      var value = email ? String(email.value || "").trim() : "";
      if (!value) {
        setFieldError("Enter the email address B-Tuff invited.");
        if (email) email.focus();
        return;
      }
      if (!validEmail(value)) {
        setFieldError("Enter a valid email address.");
        if (email) email.focus();
        return;
      }
      setFieldError("");
      setSending(true);
      var wait = reduceMotion ? 0 : 700;
      window.setTimeout(function () {
        showSent(value, true);
      }, wait);
    });
  }

  /* Transactions: placeholder vs sample preview, year/status filters */
  function initTransactions() {
    var root = qs("[data-transactions]");
    if (!root) return;
    var empty = qs("#txn-empty", root);
    var preview = qs("#txn-preview", root);
    var showBtn = qs("#show-sample", root);
    var hideBtn = qs("#hide-sample", root);

    function setPreview(on) {
      if (empty) empty.hidden = on;
      if (preview) preview.hidden = !on;
      var url = new URL(window.location.href);
      if (on) url.searchParams.set("preview", "1");
      else url.searchParams.delete("preview");
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, "", url);
      }
      applyFilters();
    }

    if (params().get("preview") === "1") setPreview(true);
    else setPreview(false);

    if (showBtn) showBtn.addEventListener("click", function (e) { e.preventDefault(); setPreview(true); });
    if (hideBtn) hideBtn.addEventListener("click", function (e) { e.preventDefault(); setPreview(false); });

    var year = qs("#filter-year", root);
    var status = qs("#filter-status", root);
    if (year) year.addEventListener("change", applyFilters);
    if (status) status.addEventListener("change", applyFilters);

    function applyFilters() {
      if (!preview || preview.hidden) return;
      var y = year ? year.value : "all";
      var s = status ? status.value : "all";
      var rows = qsa("[data-year]", preview);
      var shown = 0;
      rows.forEach(function (row) {
        var okY = y === "all" || row.getAttribute("data-year") === y;
        var okS = s === "all" || row.getAttribute("data-status") === s;
        var ok = okY && okS;
        row.hidden = !ok;
        if (ok) shown += 1;
      });
      var none = qs("#filter-empty", preview);
      if (none) none.hidden = shown > 0;
    }
  }

  /* Dashboard transactions card toggle */
  function initDashTransactions() {
    var card = qs("[data-dash-txn]");
    if (!card) return;
    var empty = qs("#dash-txn-empty", card);
    var preview = qs("#dash-txn-preview", card);
    var showBtn = qs("#dash-show-sample", card);
    var hideBtn = qs("#dash-hide-sample", card);
    function setPreview(on) {
      if (empty) empty.hidden = on;
      if (preview) preview.hidden = !on;
    }
    setPreview(false);
    if (showBtn) showBtn.addEventListener("click", function (e) { e.preventDefault(); setPreview(true); });
    if (hideBtn) hideBtn.addEventListener("click", function (e) { e.preventDefault(); setPreview(false); });
  }

  /* File drop mock */
  var ACCEPT = [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".png", ".jpg", ".jpeg", ".zip", ".txt", ".csv"];
  var MAX = 25 * 1048576;

  function allowedName(name) {
    var lower = name.toLowerCase();
    return ACCEPT.some(function (ext) { return lower.endsWith(ext); });
  }

  function initFiles() {
    var zone = qs("[data-dropzone]");
    if (!zone) return;
    var input = qs("#file-input", zone.parentNode) || qs("#file-input");
    var list = qs("#upload-list");
    var choose = qs("#choose-files");

    if (choose && input) {
      choose.addEventListener("click", function () { input.click(); });
    }
    if (input) {
      input.addEventListener("change", function () {
        addFiles(input.files);
        input.value = "";
      });
    }

    zone.addEventListener("dragover", function (e) {
      e.preventDefault();
      zone.classList.add("is-drag");
    });
    zone.addEventListener("dragleave", function () { zone.classList.remove("is-drag"); });
    zone.addEventListener("drop", function (e) {
      e.preventDefault();
      zone.classList.remove("is-drag");
      if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
    });

    function addFiles(fileList) {
      if (!list || !fileList) return;
      Array.prototype.forEach.call(fileList, function (file) {
        var li = document.createElement("li");
        if (!allowedName(file.name)) {
          li.innerHTML = '<span class="file-name"></span><span class="file-size"></span><span class="status">Type not accepted</span>';
          li.querySelector(".file-name").textContent = file.name;
          li.querySelector(".file-size").textContent = formatSize(file.size);
          list.insertBefore(li, list.firstChild);
          return;
        }
        if (file.size > MAX) {
          li.innerHTML = '<span class="file-name"></span><span class="file-size"></span><span class="status">Over 25 MB limit</span>';
          li.querySelector(".file-name").textContent = file.name;
          li.querySelector(".file-size").textContent = formatSize(file.size);
          list.insertBefore(li, list.firstChild);
          return;
        }
        li.innerHTML = '<span class="file-name"></span><span class="file-size"></span><span class="status status-received" data-st><i aria-hidden="true"></i> Uploading</span><div class="file-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>';
        li.querySelector(".file-name").textContent = file.name;
        li.querySelector(".file-size").textContent = formatSize(file.size);
        list.insertBefore(li, list.firstChild);
        simulate(li);
      });
    }

    function simulate(li) {
      var bar = qs(".file-progress > span", li);
      var wrap = qs(".file-progress", li);
      var st = qs("[data-st]", li);
      if (reduceMotion) {
        if (bar) bar.style.width = "100%";
        if (wrap) wrap.setAttribute("aria-valuenow", "100");
        if (st) st.innerHTML = '<i aria-hidden="true"></i> Received';
        return;
      }
      var pct = 0;
      var t = window.setInterval(function () {
        pct += 12 + Math.floor(Math.random() * 18);
        if (pct >= 100) {
          pct = 100;
          window.clearInterval(t);
          if (st) st.innerHTML = '<i aria-hidden="true"></i> Received';
        }
        if (bar) bar.style.width = pct + "%";
        if (wrap) wrap.setAttribute("aria-valuenow", String(pct));
      }, 180);
    }
  }

  /* Support form confirmation */
  function initSupport() {
    var form = qs("#case-form");
    if (!form) return;
    var confirm = qs("#case-confirm");
    if (params().get("state") === "submitted" && confirm) {
      form.hidden = true;
      confirm.hidden = false;
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      form.hidden = true;
      if (confirm) {
        confirm.hidden = false;
        if (confirm.scrollIntoView) confirm.scrollIntoView({ block: "start" });
        var heading = qs("h2", confirm) || confirm;
        if (heading && heading.focus) {
          heading.setAttribute("tabindex", "-1");
          heading.focus();
        }
      }
    });
  }

  /* Case detail: pick sample case from ?id= */
  var CASES = {
    "BT-0004": {
      title: "Invoice question",
      status: "Waiting on you",
      statusClass: "status-waiting",
      updated: "Nov 28, 2026",
      messages: [
        { who: "Example client", when: "Nov 28, 2026, 9:14 AM CT", text: "Can you confirm whether this month’s invoice includes the homepage revisions?" },
        { who: "B-Tuff", when: "Nov 28, 2026, 2:02 PM CT", text: "Yes. The November invoice covers the homepage revisions through Nov 21. We can send a line-item breakdown if you want it." }
      ]
    },
    "BT-0003": {
      title: "Access for a teammate",
      status: "In progress",
      statusClass: "status-progress",
      updated: "Nov 26, 2026",
      messages: [
        { who: "Example client", when: "Nov 26, 2026, 10:02 AM CT", text: "Please add Jordan to the project updates. Same company, same files." },
        { who: "B-Tuff", when: "Nov 26, 2026, 11:40 AM CT", text: "Noted. We’ll issue access once we have Jordan’s email, and we’ll write back here when it’s ready." }
      ]
    },
    "BT-0002": {
      title: "Image export sizes",
      status: "New",
      statusClass: "status-new",
      updated: "Nov 24, 2026",
      messages: [
        { who: "Example client", when: "Nov 24, 2026, 4:18 PM CT", text: "We need the hero image in two widths for the newsletter. Can you export those?" }
      ]
    },
    "BT-0001": {
      title: "Website copy review",
      status: "Resolved",
      statusClass: "status-resolved",
      updated: "Nov 12, 2026",
      messages: [
        { who: "Example client", when: "Nov 10, 2026, 3:05 PM CT", text: "The About page draft looks right. One typo in the second paragraph, otherwise you’re good to publish." },
        { who: "B-Tuff", when: "Nov 12, 2026, 9:30 AM CT", text: "Typo is fixed and the page is up. We’re closing this case. Open a new one if anything else comes up." }
      ]
    }
  };

  function initCase() {
    var root = qs("[data-case-detail]");
    if (!root) return;
    var id = params().get("id") || "BT-0004";
    var data = CASES[id];
    var heading = qs("#case-heading", root);
    var statusEl = qs("#case-status", root);
    var updated = qs("#case-updated", root);
    var timeline = qs("#case-timeline", root);
    var missing = qs("#case-missing", root);
    var article = qs("#case-article", root);

    if (!data) {
      if (article) article.hidden = true;
      if (missing) {
        missing.hidden = false;
        qs("#missing-id", missing).textContent = id;
      }
      return;
    }
    if (heading) heading.textContent = id + " · " + data.title;
    document.title = id + " · " + data.title + " · B-Tuff client portal (draft mockup)";
    if (statusEl) {
      statusEl.className = "status " + data.statusClass;
      statusEl.innerHTML = '<i aria-hidden="true"></i> ' + data.status;
    }
    if (updated) updated.textContent = "Last update " + data.updated;
    if (timeline) {
      timeline.innerHTML = "";
      data.messages.forEach(function (m) {
        var li = document.createElement("li");
        var p1 = document.createElement("p");
        var who = document.createElement("span");
        who.className = "who";
        who.textContent = m.who;
        var when = document.createElement("span");
        when.className = "when";
        when.textContent = m.when;
        p1.appendChild(who);
        p1.appendChild(when);
        var bubble = document.createElement("div");
        bubble.className = "bubble";
        bubble.textContent = m.text;
        li.appendChild(p1);
        li.appendChild(bubble);
        timeline.appendChild(li);
      });
    }
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".receipt-noop");
    if (!a) return;
    e.preventDefault();
    a.setAttribute("data-clicked", "1");
    if (!a.dataset.orig) a.dataset.orig = a.textContent;
    a.textContent = "Receipt unavailable in this mock";
  });

  initLogin();
  initTransactions();
  initDashTransactions();
  initFiles();
  initSupport();
  initCase();
})();

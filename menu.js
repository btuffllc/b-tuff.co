(function () {
  var nav = document.getElementById("site-nav");
  if (!nav) return;
  var button = document.getElementById("menu-toggle");
  var menu = document.getElementById("site-menu");
  if (!button || !menu) return;

  var hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  var leaveTimer = null;

  function isOpen() {
    return button.getAttribute("aria-expanded") === "true";
  }

  function setOpen(open) {
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    if (!open && leaveTimer) {
      window.clearTimeout(leaveTimer);
      leaveTimer = null;
    }
  }

  function openMenu() {
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
  }

  // A pointer click focuses the button first. Opening on focusin and then
  // toggling on click would open and immediately close the menu.
  var skipFocusOpen = false;
  button.addEventListener("pointerdown", function () {
    skipFocusOpen = true;
  });

  button.addEventListener("click", function (event) {
    event.stopPropagation();
    skipFocusOpen = false;
    setOpen(!isOpen());
  });

  nav.addEventListener("mouseenter", function () {
    if (!hoverQuery.matches) return;
    if (leaveTimer) {
      window.clearTimeout(leaveTimer);
      leaveTimer = null;
    }
    openMenu();
  });

  nav.addEventListener("mouseleave", function () {
    if (!hoverQuery.matches) return;
    leaveTimer = window.setTimeout(function () {
      if (nav.contains(document.activeElement)) return;
      closeMenu();
    }, 150);
  });

  nav.addEventListener("focusin", function () {
    if (skipFocusOpen) return;
    openMenu();
  });

  nav.addEventListener("focusout", function (event) {
    var next = event.relatedTarget;
    if (next && nav.contains(next)) return;
    closeMenu();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isOpen()) {
      event.preventDefault();
      closeMenu();
      button.focus();
    }
  });

  document.addEventListener("click", function (event) {
    if (!isOpen()) return;
    if (nav.contains(event.target)) return;
    closeMenu();
  });
})();

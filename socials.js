  var SOCIAL_ICONS = {
    Instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.2A4.8 4.8 0 1 0 16.8 12 4.8 4.8 0 0 0 12 7.2zm0 7.92A3.12 3.12 0 1 1 15.12 12 3.12 3.12 0 0 1 12 15.12zM17.88 6.89a1.12 1.12 0 1 0 1.12 1.12 1.12 1.12 0 0 0-1.12-1.12zM12 4.4c-2.07 0-2.33.01-3.14.05a4.86 4.86 0 0 0-1.62.3 3.2 3.2 0 0 0-1.17.76 3.2 3.2 0 0 0-.76 1.17 4.86 4.86 0 0 0-.3 1.62c-.04.81-.05 1.07-.05 3.14s.01 2.33.05 3.14a4.86 4.86 0 0 0 .3 1.62 3.2 3.2 0 0 0 .76 1.17 3.2 3.2 0 0 0 1.17.76 4.86 4.86 0 0 0 1.62.3c.81.04 1.07.05 3.14.05s2.33-.01 3.14-.05a4.86 4.86 0 0 0 1.62-.3 3.2 3.2 0 0 0 1.17-.76 3.2 3.2 0 0 0 .76-1.17 4.86 4.86 0 0 0 .3-1.62c.04-.81.05-1.07.05-3.14s-.01-2.33-.05-3.14a4.86 4.86 0 0 0-.3-1.62 3.2 3.2 0 0 0-.76-1.17 3.2 3.2 0 0 0-1.17-.76 4.86 4.86 0 0 0-1.62-.3c-.81-.04-1.07-.05-3.14-.05zm0 1.44c2.03 0 2.27.01 3.07.05a3.4 3.4 0 0 1 1.13.21 1.76 1.76 0 0 1 .98.98 3.4 3.4 0 0 1 .21 1.13c.04.8.05 1.04.05 3.07s-.01 2.27-.05 3.07a3.4 3.4 0 0 1-.21 1.13 1.76 1.76 0 0 1-.98.98 3.4 3.4 0 0 1-1.13.21c-.8.04-1.04.05-3.07.05s-2.27-.01-3.07-.05a3.4 3.4 0 0 1-1.13-.21 1.76 1.76 0 0 1-.98-.98 3.4 3.4 0 0 1-.21-1.13c-.04-.8-.05-1.04-.05-3.07s.01-2.27.05-3.07a3.4 3.4 0 0 1 .21-1.13 1.76 1.76 0 0 1 .98-.98 3.4 3.4 0 0 1 1.13-.21c.8-.04 1.04.05 3.07-.05z"/></svg>',
    TikTok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.76.14 2.89 2.89 0 0 1 2.88-2.88c.28 0 .55.04.81.1V9.01a6.33 6.33 0 0 0-.81-.05A6.34 6.34 0 0 0 3.25 15.3 6.34 6.34 0 0 0 9.59 21.64a6.34 6.34 0 0 0 6.34-6.34V8.73a8.28 8.28 0 0 0 4.77 1.52V6.79a4.86 4.86 0 0 1-1.11-.1z"/></svg>',
    X: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.24 3.5h2.67l-5.84 6.67 6.87 9.33h-5.38l-4.21-5.5-4.82 5.5H4.86l6.24-7.13L4.5 3.5h5.52l3.8 5.03L18.24 3.5zm-.94 14.4h1.48L7.76 5.01H6.17l11.13 12.89z"/></svg>',
    Facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 8.6V6.9c0-.56.12-.78.9-.78h1.5V3.5h-2.07c-2.52 0-3.73 1.54-3.73 3.9v1.2H9v2.62h1.8V20.5h3.4V11.22h2.25l.35-2.62h-2.6z"/></svg>',
    YouTube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 7.2a3.12 3.12 0 0 0-2.2-2.21C19.5 4.6 12 4.6 12 4.6s-7.5 0-9.3.39A3.12 3.12 0 0 0 .5 7.2 32.6 32.6 0 0 0 .1 12a32.6 32.6 0 0 0 .4 4.8 3.12 3.12 0 0 0 2.2 2.21c1.8.39 9.3.39 9.3.39s7.5 0 9.3-.39a3.12 3.12 0 0 0 2.2-2.21A32.6 32.6 0 0 0 23.9 12a32.6 32.6 0 0 0-.4-4.8zM9.75 15.43V8.57L15.84 12l-6.09 3.43z"/></svg>',
    Rumble: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4a9.6 9.6 0 1 0 0 19.2 9.6 9.6 0 0 0 0-19.2zm-1.7 5.47 7.05 4.07a.12.12 0 0 1 0 .21l-7.05 4.07a.12.12 0 0 1-.18-.1V7.97a.12.12 0 0 1 .18-.1z"/></svg>',
    Alignable: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 4.6 20.8h3.02l1.48-3.52h6.8l1.48 3.52H20.4L12 3.2zm0 4.66 2.42 5.78H9.58L12 7.86z"/></svg>'
  };

  (function renderSocials() {
    var nav = document.getElementById("socials");
    var cfgEl = document.getElementById("socials-config");
    if (!nav || !cfgEl) return;
    var config;
    try { config = JSON.parse(cfgEl.textContent); } catch (e) { return; }
    var ul = document.createElement("ul");
    ul.className = "social-list";
    config.forEach(function (item) {
      if (!item || !item.enabled || !item.url || !SOCIAL_ICONS[item.platform]) return;
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", "B-Tuff on " + item.platform + " (opens in a new tab)");
      a.innerHTML = SOCIAL_ICONS[item.platform];
      li.appendChild(a);
      ul.appendChild(li);
    });
    if (ul.childNodes.length) nav.appendChild(ul);
  })();

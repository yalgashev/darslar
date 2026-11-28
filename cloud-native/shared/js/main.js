/* Shared reading controls for both languages and all lectures. */
(() => {
  "use strict";
  const root = document.documentElement;
  const logo = document.querySelector(".brand-logo");
  if (logo && !document.querySelector('link[rel~="icon"]')) {
    const icon = document.createElement("link");
    icon.rel = "icon";
    icon.type = "image/png";
    icon.href = logo.src;
    document.head.append(icon);
  }
  const ru = root.lang === "ru";
  const key = "cs-course.reader.v1";
  const url = new URL(location.href);
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key) || localStorage.getItem("cloud-native.reader.v1")) || {}; } catch { /* Storage may be disabled. */ }
  // Browsers vary in how they isolate file URLs. Carry reader preferences across local links as well.
  const carried = location.protocol === "file:" ? url.searchParams.get("reader") : null;
  if (carried && /^(light|dark)-(14|16|18|20|22)$/.test(carried)) {
    const [theme, size] = carried.split("-");
    saved = {theme, size: Number(size)};
  }
  const prefs = {
    theme: saved.theme === "dark" ? "dark" : "light",
    size: [14,16,18,20,22].includes(saved.size) ? saved.size : 16
  };
  const themeButton = document.querySelector(".theme");
  const sizes = document.querySelectorAll("[data-size]");
  function applyPrefs() {
    root.dataset.theme = prefs.theme;
    root.style.setProperty("--reader", prefs.size + "px");
    themeButton.setAttribute("aria-pressed", String(prefs.theme === "dark"));
    sizes.forEach(button => {
      const delta = Number(button.dataset.size);
      button.disabled = (delta < 0 && prefs.size === 14) || (delta > 0 && prefs.size === 22);
    });
    try { localStorage.setItem(key, JSON.stringify(prefs)); } catch { /* Link transfer still works. */ }
    if (location.protocol === "file:") {
      // Keep reloads and bookmarks of a transferred preference in sync with later edits.
      if (carried) {
        const current = new URL(location.href);
        current.searchParams.set("reader", prefs.theme + "-" + prefs.size);
        try { history.replaceState(null, "", current.href); } catch { /* Some file viewers prohibit URL replacement. */ }
      }
      document.querySelectorAll('a[href]').forEach(link => {
        const original = link.getAttribute("href");
        if (original.startsWith("#")) return;
        const target = new URL(original, location.href);
        if (target.protocol !== "file:" || !target.pathname.endsWith(".html")) return;
        target.searchParams.set("reader", prefs.theme + "-" + prefs.size);
        link.setAttribute("href", original.split(/[?#]/)[0] + target.search + target.hash);
      });
    }
  }
  applyPrefs();
  themeButton.addEventListener("click", () => {
    prefs.theme = prefs.theme === "light" ? "dark" : "light";
    applyPrefs();
  });
  sizes.forEach(button => button.addEventListener("click", () => {
    const delta = Number(button.dataset.size);
    prefs.size = delta ? Math.max(14, Math.min(22, prefs.size + delta)) : 16;
    applyPrefs();
  }));
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    try {
      const current = JSON.parse(localStorage.getItem(key));
      if (current && ["light","dark"].includes(current.theme) && [14,16,18,20,22].includes(current.size)) {
        Object.assign(prefs,current);
        applyPrefs();
      }
    } catch { /* Private browsing. */ }
  });

  const toc = document.querySelector("#contents");
  const toggle = document.querySelector("[data-toc-toggle]");
  const mobile = matchMedia("(max-width:760px)");
  const overlay = document.querySelector(".scrim");
  let desktopToc = true;
  let drawerOpen = false;
  function showToc(open, returnFocus = true) {
    if (!toc) return;
    const wasOpen = drawerOpen;
    drawerOpen = mobile.matches && open;
    document.body.classList.toggle("drawer-open", drawerOpen);
    document.body.classList.toggle("toc-off", !mobile.matches && !desktopToc);
    overlay.hidden = !drawerOpen;
    toggle.setAttribute("aria-expanded", String(mobile.matches ? drawerOpen : desktopToc));
    if (drawerOpen) {
      toc.setAttribute("role","dialog");
      toc.setAttribute("aria-modal","true");
      toc.setAttribute("aria-label",ru ? "Содержание" : "Mundarija");
      toc.querySelector("button").focus();
    } else {
      toc.removeAttribute("role");
      toc.removeAttribute("aria-modal");
      if (wasOpen && returnFocus) toggle.focus();
    }
  }
  if (toc) {
    showToc(false);
    toggle.addEventListener("click", () => {
      if (!mobile.matches) desktopToc = !desktopToc;
      showToc(!drawerOpen);
    });
    overlay.addEventListener("click", () => showToc(false));
    toc.querySelector("[data-toc-close]").addEventListener("click", () => showToc(false));
    toc.addEventListener("click", event => {
      const target = event.target.closest("a");
      if (!target || !drawerOpen) return;
      showToc(false,false);
      if (target.hash) {
        const section = document.getElementById(target.hash.slice(1));
        section.tabIndex = -1;
        section.focus({preventScroll:true});
      }
    });
    document.addEventListener("keydown", event => {
      if (!drawerOpen) return;
      if (event.key === "Escape") showToc(false);
      if (event.key !== "Tab") return;
      const stops = toc.querySelectorAll("button,a");
      if (event.shiftKey && document.activeElement === stops[0]) {
        event.preventDefault(); stops[stops.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === stops[stops.length - 1]) {
        event.preventDefault(); stops[0].focus();
      }
    });
    mobile.addEventListener("change", () => showToc(false));
  }
  const sections = Array.from(document.querySelectorAll(".textbook section"));
  const links = Array.from(document.querySelectorAll("[data-spy]"));
  const bar = document.querySelector(".read-progress");
  const up = document.querySelector(".to-top");
  const top = document.querySelector(".top");
  let queued = false;
  function updateScroll() {
    queued = false;
    const range = root.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (range > 0 ? Math.min(1,scrollY / range) : 0) + ")";
    up.hidden = scrollY < innerHeight * 0.55;
    if (sections.length) {
      const threshold = top.getBoundingClientRect().height + 64;
      const active = sections.filter(el => el.getBoundingClientRect().top <= threshold).pop() || sections[0];
      links.forEach(a => {
        if (a.dataset.spy === active.id) a.setAttribute("aria-current","location");
        else a.removeAttribute("aria-current");
      });
    }
  }
  function schedule() {
    if (!queued) {queued = true; requestAnimationFrame(updateScroll);}
  }
  addEventListener("scroll",schedule,{passive:true});
  addEventListener("resize",schedule);
  new ResizeObserver(schedule).observe(document.body);
  up.addEventListener("click", () => scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant":"smooth"}));
  schedule();

  document.querySelectorAll("[data-copy]").forEach(button => {
    const original = button.textContent;
    let timer;
    button.addEventListener("click", async () => {
      const code = button.closest(".codeblock").querySelector("code").textContent;
      let ok = false;
      try {await navigator.clipboard.writeText(code); ok = true;} catch {
        const area = document.createElement("textarea");
        area.value = code;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.append(area);
        area.select();
        try {ok = document.execCommand("copy");} catch { /* Manual selection remains available. */ }
        area.remove();
        button.focus({preventScroll:true});
      }
      button.textContent = ok ? (ru ? "Скопировано" : "Nusxa olindi") : (ru ? "Выделите и скопируйте" : "Belgilang va nusxa oling");
      button.setAttribute("aria-live","polite");
      clearTimeout(timer);
      timer = setTimeout(() => {button.textContent = original;},1800);
    });
  });
  let wasClosed = [];
  addEventListener("beforeprint", () => {
    wasClosed = Array.from(document.querySelectorAll("details:not([open])"));
    wasClosed.forEach(el => {el.open = true;});
  });
  addEventListener("afterprint", () => wasClosed.forEach(el => {el.open = false;}));
})();

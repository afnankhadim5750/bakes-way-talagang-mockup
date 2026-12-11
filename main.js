/* Bakes Way — Talagang · main.js */
(function () {
  "use strict";

  /* Scroll guard: never restore a mid-page scroll position on load. */
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }
  window.addEventListener("load", function () {
    if (window.scrollY > 0 && !window.location.hash) window.scrollTo(0, 0);
  });

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- mobile menu ---------- */
  var toggle = $("[data-menu-toggle]");
  var mobileMenu = $("[data-mobile-menu]");
  function closeMenu() {
    if (!mobileMenu || mobileMenu.hidden) return;
    mobileMenu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }
  if (toggle && mobileMenu) {
    toggle.addEventListener("click", function () {
      var open = mobileMenu.hidden;
      mobileMenu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    $$("a", mobileMenu).forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- nav highlight (IntersectionObserver) ---------- */
  var navLinks = $$(".main-nav a[data-nav]");
  var sections = navLinks
    .map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); })
    .filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        navLinks.forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (s) { obs.observe(s); });
  }

  /* ---------- tabs ---------- */
  var tabs = $$(".tab");
  var panels = $$(".tab-panel");
  function activateTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) {
      var on = p.id === tab.getAttribute("data-tab");
      p.classList.toggle("active", on);
      p.hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { activateTab(tab, false); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); activateTab(next, true); }
    });
  });

  /* ---------- FAQ accordion ---------- */
  $$(".accordion-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
    });
  });

  /* ---------- animated counters (real numbers only) ---------- */
  var counters = $$(".trust-num[data-count]");
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var start = null, dur = 1400;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(decimals);
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window && counters.length) {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          cObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { cObs.observe(c); });
  } else {
    counters.forEach(function (c) {
      var d = parseInt(c.getAttribute("data-decimals") || "0", 10);
      c.textContent = parseFloat(c.getAttribute("data-count")).toFixed(d);
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = $$(".menu-card, .why-card, .step-card, .gallery-item, .feature-copy, .feature-media, .about-copy, .about-media");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealEls.forEach(function (el) { el.classList.add("reveal"); });
    var rObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          rObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { rObs.observe(el); });
  }

  /* ---------- lightbox ---------- */
  var items = $$(".gallery-item");
  var lightbox = $("#lightbox");
  var lbImg = $("#lightbox-img");
  var lbCaption = $("#lightbox-caption");
  var current = -1;
  var lastFocus = null;
  function showLb(i) {
    current = (i + items.length) % items.length;
    var btn = items[current];
    lbImg.src = btn.getAttribute("data-lightbox");
    lbImg.alt = btn.querySelector("img").alt;
    lbCaption.textContent = btn.getAttribute("data-caption") || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    $(".lightbox-close").focus();
  }
  function hideLb() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  items.forEach(function (btn, i) {
    btn.addEventListener("click", function () {
      lastFocus = btn;
      showLb(i);
    });
  });
  if (lightbox) {
    $(".lightbox-close").addEventListener("click", hideLb);
    $(".lightbox-prev").addEventListener("click", function () { showLb(current - 1); });
    $(".lightbox-next").addEventListener("click", function () { showLb(current + 1); });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) hideLb();
    });
    document.addEventListener("keydown", function (e) {
      if (lightbox.hidden) return;
      if (e.key === "Escape") hideLb();
      if (e.key === "ArrowLeft") showLb(current - 1);
      if (e.key === "ArrowRight") showLb(current + 1);
    });
  }

  /* ---------- back to top ---------- */
  var toTop = $(".back-to-top");
  function onScroll() {
    if (toTop) toTop.hidden = window.scrollY < 600;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();

/* =========================================================
   Shanghai Shengwo Law Firm — homepage interactions
   ========================================================= */

(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Header: scroll state, progress, current section ------- */

  var header = doc.querySelector("[data-header]");
  var progress = doc.querySelector("[data-progress]");
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll("[data-nav]"));

  var tracked = [
    { id: "home", nav: "home" },
    { id: "scenarios", nav: "practice" },
    { id: "practice", nav: "practice" },
    { id: "why", nav: "practice" },
    { id: "process", nav: "practice" },
    { id: "lawyers", nav: "lawyers" },
    { id: "about", nav: "about" },
    { id: "insights", nav: "about" },
    { id: "faq", nav: "about" },
    { id: "contact", nav: "contact" }
  ].map(function (item) {
    return { el: doc.getElementById(item.id), nav: item.nav };
  }).filter(function (item) {
    return Boolean(item.el);
  });

  var scrollQueued = false;

  function setActiveNav(name) {
    navLinks.forEach(function (link) {
      var active = link.getAttribute("data-nav") === name;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateScrollState() {
    var scrollY = window.scrollY || window.pageYOffset;
    var maxScroll = Math.max(1, root.scrollHeight - window.innerHeight);
    var ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 16);
    }

    if (progress) {
      progress.style.transform = "scaleX(" + ratio + ")";
    }

    var probe = scrollY + window.innerHeight * 0.36;
    var current = "home";

    tracked.forEach(function (item) {
      var top = item.el.getBoundingClientRect().top + scrollY;
      if (top <= probe) current = item.nav;
    });

    if (scrollY < 60) current = "home";

    setActiveNav(current);
    scrollQueued = false;
  }

  function requestScrollUpdate() {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(updateScrollState);
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });
  updateScrollState();

  /* Reveal on scroll --------------------------------------- */

  var revealItems = Array.prototype.slice.call(doc.querySelectorAll("[data-reveal]"));

  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  /* Mobile navigation -------------------------------------- */

  var menuToggle = doc.querySelector("[data-menu-toggle]");
  var mobileNav = doc.querySelector("[data-mobile-nav]");
  var menuPanel = mobileNav ? mobileNav.querySelector(".mobile-nav__panel") : null;
  var menuCloseButtons = Array.prototype.slice.call(doc.querySelectorAll("[data-menu-close]"));
  var menuLinks = Array.prototype.slice.call(doc.querySelectorAll("[data-menu-link]"));
  var lastFocused = null;
  var isMenuOpen = false;

  function focusableIn(container) {
    if (!container) return [];
    return Array.prototype.slice.call(
      container.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function (element) {
      return element.offsetParent !== null;
    });
  }

  function openMenu() {
    if (!mobileNav || !menuToggle || isMenuOpen) return;
    isMenuOpen = true;
    lastFocused = doc.activeElement;
    mobileNav.classList.add("is-open");
    mobileNav.removeAttribute("inert");
    mobileNav.setAttribute("aria-hidden", "false");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "关闭导航菜单");
    doc.body.classList.add("menu-open");

    window.setTimeout(function () {
      var focusables = focusableIn(menuPanel);
      if (focusables.length) focusables[0].focus();
    }, 100);
  }

  function closeMenu(restoreFocus) {
    if (!mobileNav || !menuToggle || !isMenuOpen) return;
    isMenuOpen = false;
    mobileNav.classList.remove("is-open");
    mobileNav.setAttribute("aria-hidden", "true");
    mobileNav.setAttribute("inert", "");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "打开导航菜单");
    doc.body.classList.remove("menu-open");

    if (restoreFocus !== false && lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      if (isMenuOpen) {
        closeMenu(true);
      } else {
        openMenu();
      }
    });
  }

  menuCloseButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      closeMenu(true);
    });
  });

  menuLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      closeMenu(true);
    });
  });

  doc.addEventListener("keydown", function (event) {
    if (!isMenuOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
      return;
    }

    if (event.key !== "Tab" || !menuPanel) return;

    var focusables = focusableIn(menuPanel);
    if (!focusables.length) return;

    var first = focusables[0];
    var last = focusables[focusables.length - 1];

    if (event.shiftKey && doc.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && doc.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  var desktopQuery = window.matchMedia("(min-width: 1121px)");
  function handleDesktopChange(event) {
    if (event.matches) closeMenu(false);
  }

  if (typeof desktopQuery.addEventListener === "function") {
    desktopQuery.addEventListener("change", handleDesktopChange);
  } else if (typeof desktopQuery.addListener === "function") {
    desktopQuery.addListener(handleDesktopChange);
  }

  /* FAQ: one open answer at a time ------------------------ */

  var faqItems = Array.prototype.slice.call(doc.querySelectorAll(".faq-item"));
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* Year --------------------------------------------------- */

  var yearEls = Array.prototype.slice.call(doc.querySelectorAll("[data-year]"));
  var currentYear = String(new Date().getFullYear());
  yearEls.forEach(function (el) {
    el.textContent = currentYear;
  });

  /* Anchor scrolling with fixed-header offset -------------- */

  Array.prototype.slice.call(doc.querySelectorAll('a[href^="#"]')).forEach(function (link) {
    link.addEventListener("click", function (event) {
      var hash = link.getAttribute("href");
      if (!hash || hash === "#") return;

      var target = doc.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY;
      var headerOffset = header ? header.offsetHeight : 0;
      var behavior = reduceMotion.matches ? "auto" : "smooth";

      window.scrollTo({
        top: Math.max(0, top - headerOffset - 8),
        behavior: behavior
      });

      if (history.replaceState) {
        try {
          history.replaceState(null, "", hash);
        } catch (error) {
          /* Local-file previews can reject history updates; scrolling still works. */
        }
      }
    });
  });
})();

(function () {
  "use strict";

  var header = document.getElementById("header");
  var navbar = document.getElementById("navbar");
  var mobileNavToggle = navbar ? navbar.querySelector(".mobile-nav-toggle") : null;
  var backToTop = document.querySelector(".back-to-top");
  var isHomePage = Boolean(document.getElementById("internshipApplicationForm"));
  var navLinks = navbar ? Array.prototype.slice.call(navbar.querySelectorAll(".nav-link[href*='#']")) : [];
  var scrollQueued = false;

  function removePreloader() {
    var preloader = document.getElementById("preloader");
    if (preloader) preloader.remove();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", removePreloader, { once: true });
  } else {
    removePreloader();
  }

  function closeMobileNav() {
    if (!navbar || !mobileNavToggle) return;

    navbar.classList.remove("navbar-mobile");
    mobileNavToggle.classList.remove("bi-x");
    mobileNavToggle.classList.add("bi-list");
    mobileNavToggle.setAttribute("aria-expanded", "false");
    mobileNavToggle.setAttribute("aria-label", "Open navigation menu");
  }

  function toggleMobileNav() {
    if (!navbar || !mobileNavToggle) return;

    var isOpen = navbar.classList.toggle("navbar-mobile");
    mobileNavToggle.classList.toggle("bi-x", isOpen);
    mobileNavToggle.classList.toggle("bi-list", !isOpen);
    mobileNavToggle.setAttribute("aria-expanded", String(isOpen));
    mobileNavToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  }

  if (mobileNavToggle && navbar) {
    mobileNavToggle.setAttribute("role", "button");
    mobileNavToggle.setAttribute("tabindex", "0");
    mobileNavToggle.setAttribute("aria-expanded", "false");
    mobileNavToggle.addEventListener("click", toggleMobileNav);
    mobileNavToggle.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleMobileNav();
      }
    });

    navbar.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMobileNav();
    });

    document.addEventListener("click", function (event) {
      if (navbar.classList.contains("navbar-mobile") && !navbar.contains(event.target)) {
        closeMobileNav();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMobileNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 991) closeMobileNav();
    });
  }

  function findSamePageTarget(link) {
    var href = link.getAttribute("href");
    if (!href || href === "#") return null;

    var url;
    try {
      url = new URL(href, window.location.href);
    } catch (error) {
      return null;
    }

    if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash) {
      return null;
    }

    var targetId;
    try {
      targetId = decodeURIComponent(url.hash.slice(1));
    } catch (error) {
      return null;
    }

    return document.getElementById(targetId);
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[href]");
    if (!link || link === backToTop) return;

    var target = findSamePageTarget(link);
    if (!target) return;

    event.preventDefault();
    closeMobileNav();

    var headerOffset = header ? header.offsetHeight : 0;
    var top = Math.max(0, window.pageYOffset + target.getBoundingClientRect().top - headerOffset);
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });

    var destination = new URL(link.href, window.location.href);
    if (window.location.hash !== destination.hash) {
      window.history.pushState(null, "", destination.hash);
    }
  });

  function updateScrollState() {
    var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;

    if (header) header.classList.toggle("header-scrolled", scrollY > 50);
    if (backToTop) backToTop.classList.toggle("active", scrollY > 100);

    if (navLinks.length) {
      var activeLink = null;
      var threshold = scrollY + (header ? header.offsetHeight : 0) + 80;

      navLinks.forEach(function (link) {
        var target = findSamePageTarget(link);
        if (target && target.offsetTop <= threshold) activeLink = link;
      });

      if (activeLink) {
        navLinks.forEach(function (link) {
          link.classList.toggle("active", link === activeLink);
        });
      }
    }

    scrollQueued = false;
  }

  function requestScrollUpdate() {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(updateScrollState);
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  updateScrollState();

  if (backToTop) {
    backToTop.addEventListener("click", function (event) {
      event.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
      });
    });
  }

  // Service pages initialize AOS in their own inline scripts. The homepage does not.
  if (isHomePage && window.AOS && typeof window.AOS.init === "function" && document.querySelector("[data-aos]")) {
    window.AOS.init({ duration: 1000, easing: "ease-in-out", once: true, mirror: false });
  }

  // Initialize optional homepage plugins only when their matching markup exists.
  if (isHomePage && window.GLightbox && document.querySelector(".glightbox")) {
    window.GLightbox({ selector: ".glightbox" });
  }

  if (isHomePage && window.Swiper && document.querySelector(".swiper")) {
    document.querySelectorAll(".swiper").forEach(function (element) {
      if (!element.swiper) new window.Swiper(element, {});
    });
  }
})();

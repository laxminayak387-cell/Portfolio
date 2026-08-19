(function () {
  "use strict";

  /* ---- Navbar scroll state ---- */
  var nav = document.getElementById("nav");
  var backTop = document.getElementById("backTop");

  function onScroll() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle("scrolled", y > 40);
    if (backTop) backTop.classList.toggle("show", y > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Theme toggle (dark/light) ---- */
  var themeToggle = document.getElementById("themeToggle");
  var metaTheme = document.getElementById("metaTheme");
  var root = document.documentElement;

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (metaTheme) metaTheme.setAttribute("content", theme === "light" ? "#f5f7fb" : "#0a0e17");
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {}
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var current = root.getAttribute("data-theme") || "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  /* ---- Mobile menu ---- */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");

  function closeMenu() {
    navToggle.classList.remove("open");
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("open");
      navToggle.classList.toggle("open", isOpen);
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      document.body.style.overflow = isOpen ? "hidden" : "";
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  /* ---- Back to top ---- */
  if (backTop) {
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---- Active nav link on scroll ---- */
  var sections = document.querySelectorAll("section[id]");
  var navLinkEls = document.querySelectorAll(".nav__link");

  function activeLink() {
    var scrollPos = window.scrollY + 120;
    var currentId = "";
    sections.forEach(function (sec) {
      if (scrollPos >= sec.offsetTop) currentId = sec.id;
    });
    navLinkEls.forEach(function (link) {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === "#" + currentId
      );
    });
  }
  window.addEventListener("scroll", activeLink, { passive: true });
  activeLink();

  /* ---- Reveal on scroll ---- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            var delay = el.getAttribute("data-delay") || 0;
            setTimeout(function () {
              el.classList.add("visible");
            }, delay);
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -50px 0px" }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("visible");
    });
  }

  /* ---- Animated stat counters ---- */
  var stats = document.querySelectorAll(".about__stat-num");
  if ("IntersectionObserver" in window) {
    var statObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var target = parseInt(el.getAttribute("data-count"), 10) || 0;
          var suffix = el.getAttribute("data-suffix") || "";
          var start = 0;
          var duration = 1400;
          var startTime = null;

          function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(eased * target) + suffix;
            if (progress < 1) requestAnimationFrame(step);
            else el.textContent = target + suffix;
          }
          requestAnimationFrame(step);
          statObserver.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    stats.forEach(function (el) {
      statObserver.observe(el);
    });
  } else {
    stats.forEach(function (el) {
      el.textContent = el.getAttribute("data-count");
    });
  }

  /* ---- Language bars animate ---- */
  var langBars = document.querySelectorAll(".lang__bar span");
  if ("IntersectionObserver" in window) {
    var langObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var w = el.style.width;
          el.style.width = "0";
          setTimeout(function () {
            el.style.width = w;
          }, 100);
          langObserver.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    langBars.forEach(function (el) {
      langObserver.observe(el);
    });
  }

  /* ---- Hero title rotator (typewriter) ---- */
  var rotator = document.getElementById("rotator");
  if (rotator) {
    var words = ["AI Engineer", "ML Developer", "GenAI Specialist", "Data Scientist"];
    var wordIndex = 0;
    var charIndex = 0;
    var deleting = false;
    rotator.classList.add("caret-blink");

    function typeLoop() {
      var current = words[wordIndex];
      if (deleting) {
        charIndex--;
        rotator.textContent = current.substring(0, charIndex);
      } else {
        charIndex++;
        rotator.textContent = current.substring(0, charIndex);
      }

      var delay = deleting ? 45 : 90;

      if (!deleting && charIndex === current.length) {
        delay = 1600;
        deleting = true;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 350;
      }
      setTimeout(typeLoop, delay);
    }
    setTimeout(typeLoop, 800);
  }

  /* ---- Contact form (mailto fallback) ---- */
  var form = document.getElementById("contactForm");
  var status = document.getElementById("formStatus");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var name = (data.get("name") || "").toString().trim();
      var email = (data.get("email") || "").toString().trim();
      var subject = (data.get("subject") || "").toString().trim();
      var message = (data.get("message") || "").toString().trim();

      var mailSubject = encodeURIComponent(
        subject ? subject : "Portfolio contact from " + name
      );
      var mailBody = encodeURIComponent(
        "Name: " + name + "\nEmail: " + email + "\n\n" + message
      );

      if (status) {
        status.textContent = "Opening your email client...";
        status.style.color = "var(--accent)";
      }

      window.location.href =
        "mailto:laxmi.nyk01@gmail.com?subject=" + mailSubject + "&body=" + mailBody;

      setTimeout(function () {
        if (status) status.textContent = "Thank you! Your message is ready to send.";
        form.reset();
      }, 1200);
    });
  }

  /* ---- Footer year ---- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- Project filters ---- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var projectCards = document.querySelectorAll(".project-card");

  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-filter");

        filterBtns.forEach(function (b) {
          b.classList.remove("is-active");
        });
        btn.classList.add("is-active");

        projectCards.forEach(function (card) {
          var cat = card.getAttribute("data-category");
          if (filter === "all" || cat === filter) {
            card.classList.remove("hide");
          } else {
            card.classList.add("hide");
          }
        });
      });
    });
  }
})();

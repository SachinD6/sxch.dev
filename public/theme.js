(function () {
  var root = document.documentElement;
  var btn = document.getElementById("theme-toggle");

  function current() {
    var saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function paint(mode) {
    root.setAttribute("data-theme", mode);
    if (!btn) return;
    btn.setAttribute("aria-label", mode === "dark" ? "Switch to light theme" : "Switch to dark theme");
    btn.setAttribute("title", mode === "dark" ? "Light mode" : "Dark mode");
    if (!btn.querySelector("svg")) {
      btn.textContent = mode === "dark" ? "light" : "dark";
    }
  }

  paint(current());

  if (btn) {
    btn.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      localStorage.setItem("theme", next);
      paint(next);
      btn.classList.remove("is-spinning");
      void btn.offsetWidth;
      btn.classList.add("is-spinning");
    });
  }

  // One-click email copy
  var copyBtns = document.querySelectorAll("[data-copy]");
  copyBtns.forEach(function (el) {
    el.addEventListener("click", function () {
      var value = el.getAttribute("data-copy");
      if (!value || !navigator.clipboard) return;
      navigator.clipboard.writeText(value).then(function () {
        var label = el.querySelector("[data-copy-label]");
        var orig = label ? label.textContent : "";
        el.classList.add("is-copied");
        if (label) label.textContent = "Copied";
        window.clearTimeout(el._copyTimer);
        el._copyTimer = window.setTimeout(function () {
          el.classList.remove("is-copied");
          if (label) label.textContent = orig;
        }, 1800);
      });
    });
  });

  // Progressive scroll-reveal for Orbit performance bars
  var bars = document.querySelectorAll(".bar-fill");
  if (bars.length && "IntersectionObserver" in window &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    bars.forEach(function (bar) {
      bar.classList.add("bar-animate");
      io.observe(bar);
    });
  }

  // Reveal header hairline only after scrolling past the top edge
  var header = document.querySelector(".site-header");
  if (header) {
    var syncHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
  }
})();

(function () {
  // Show clean addresses: linusfischer.com instead of /index.html, and /rocket instead of /rocket.html.
  if (/\.html$/.test(location.pathname) && location.protocol !== "file:" && window.history && history.replaceState) {
    var clean = location.pathname.replace(/index\.html$/, "").replace(/\.html$/, "");
    history.replaceState(null, "", clean + location.search + location.hash);
  }

  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav-toggle");

  if (nav) {
    var onScroll = function () {
      nav.classList.toggle("is-scrolled", window.scrollY > 4);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  if (nav && toggle) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  // Ambient loops play only while on screen, and never when the visitor asked for less motion.
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var loops = Array.prototype.slice.call(document.querySelectorAll("video[data-ambient]"));

  loops.forEach(function (v) {
    v.muted = true;
    if (reduce.matches) {
      v.removeAttribute("autoplay");
      v.pause();
      // No autoplay, so give the visitor a play button instead of a frozen poster.
      v.controls = true;
    }
  });

  if ("IntersectionObserver" in window && !reduce.matches) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var v = entry.target;
          if (entry.isIntersecting) {
            var p = v.play();
            // Phones in low power mode refuse autoplay. Show the controls so the clip can still be played.
            if (p && p.catch) p.catch(function () { v.controls = true; });
          } else {
            v.pause();
          }
        });
      },
      { threshold: 0.2 }
    );
    loops.forEach(function (v) {
      io.observe(v);
    });
  }

  // The address is stored reversed so scrapers that read the HTML don't find it.
  Array.prototype.slice.call(document.querySelectorAll("a[data-mail]")).forEach(function (a) {
    var addr = a.getAttribute("data-mail").split("").reverse().join("");
    a.href = "mailto:" + addr;
    a.removeAttribute("data-mail");
  });
})();

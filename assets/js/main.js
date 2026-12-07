/* HostMatrix site — interactions: i18n, nav, copy, faq, lightbox, reveal */
(function () {
  "use strict";

  /* ---------- i18n ---------- */

  var dicts = window.HM_I18N || {};
  var metas = window.HM_META || {};
  var toggle = document.getElementById("lang-toggle");
  var lang = null;

  try { lang = localStorage.getItem("hm-lang"); } catch (e) { /* private mode */ }
  if (lang !== "zh" && lang !== "en") {
    var nav = (navigator.language || "zh").toLowerCase();
    lang = nav.indexOf("zh") === 0 ? "zh" : "en";
  }

  function t(key) {
    var d = dicts[lang] || {};
    return d[key];
  }

  function applyLang(next) {
    lang = next;
    var d = dicts[lang] || dicts.zh || {};
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (d[key] != null) el.innerHTML = d[key];
    });
    document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
    var meta = metas[lang];
    if (meta) {
      document.title = meta.title;
      var desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute("content", meta.desc);
    }
    if (toggle) {
      toggle.textContent = lang === "zh" ? "EN" : "中文";
      toggle.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换到中文");
    }
    var copyBtn = document.getElementById("copy-btn");
    if (copyBtn) copyBtn.textContent = t("hero.copy");
    try { localStorage.setItem("hm-lang", lang); } catch (e) { /* ignore */ }
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      applyLang(lang === "zh" ? "en" : "zh");
    });
  }

  applyLang(lang);

  /* ---------- nav scrolled state ---------- */

  var navbar = document.getElementById("navbar");

  function onScroll() {
    if (!navbar) return;
    navbar.classList.toggle("scrolled", window.scrollY > 8);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */

  var menuBtn = document.getElementById("menu-btn");
  var navLinks = document.getElementById("nav-links");

  function closeMenu() {
    if (!navLinks || !menuBtn) return;
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }

  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }

  /* ---------- copy terminal command ---------- */

  var copyBtn = document.getElementById("copy-btn");
  var codeEl = document.getElementById("terminal-code");

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  if (copyBtn && codeEl) {
    copyBtn.addEventListener("click", function () {
      var lines = codeEl.textContent.split("\n").map(function (line) {
        return line.replace(/^\s*\$\s?/, "");
      });
      var text = lines.join("\n").trim();
      var done = function () {
        copyBtn.textContent = t("hero.copied") || "Copied";
        window.setTimeout(function () {
          copyBtn.textContent = t("hero.copy") || "Copy";
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {
          fallbackCopy(text);
          done();
        });
      } else {
        fallbackCopy(text);
        done();
      }
    });
  }

  /* ---------- faq accordion ---------- */

  document.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    if (!q) return;
    q.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      q.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ---------- screenshot lightbox ---------- */

  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxClose = document.getElementById("lightbox-close");

  function openLightbox(src) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightboxImg.src = "";
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".shot").forEach(function (fig) {
    fig.addEventListener("click", function () {
      openLightbox(fig.getAttribute("data-full"));
    });
  });

  if (lightbox) lightbox.addEventListener("click", closeLightbox);
  if (lightboxClose) {
    lightboxClose.addEventListener("click", function (e) {
      e.stopPropagation();
      closeLightbox();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lightbox && !lightbox.hidden) closeLightbox();
  });

  /* ---------- generative hero matrix canvas ---------- */

  var canvas = document.getElementById("hero-canvas");

  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var nodes = [];
    var W = 0;
    var H = 0;
    var raf = null;
    var visible = true;
    var DPR = Math.min(window.devicePixelRatio || 1, 2);

    var initNodes = function () {
      var count = Math.max(24, Math.min(56, Math.floor((W * H) / 30000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          r: 1.2 + Math.random() * 1.8,
          p: Math.random() * Math.PI * 2
        });
      }
    };

    var draw = function (time) {
      ctx.clearRect(0, 0, W, H);
      var i, j, a, b, dx, dy, d;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          dx = a.x - b.x;
          dy = a.y - b.y;
          d = Math.sqrt(dx * dx + dy * dy);
          if (d < 170) {
            ctx.strokeStyle = "rgba(62,240,140," + ((1 - d / 170) * 0.09).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        var glow = 0.35 + 0.3 * Math.sin(time / 1100 + a.p);
        ctx.fillStyle = "rgba(62,240,140," + (0.12 + 0.18 * glow).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    var step = function (time) {
      if (!visible) { raf = null; return; }
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
      }
      draw(time);
      raf = requestAnimationFrame(step);
    };

    var startCanvas = function () {
      if (!raf && !reduced) raf = requestAnimationFrame(step);
    };

    var resizeCanvas = function () {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.floor(W * DPR);
      canvas.height = Math.floor(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      initNodes();
      draw(0);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    if ("ResizeObserver" in window) {
      new ResizeObserver(function () {
        if (canvas.clientWidth !== W || canvas.clientHeight !== H) resizeCanvas();
      }).observe(canvas);
    }
    if (!reduced && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) startCanvas();
      }, { threshold: 0 }).observe(canvas.parentElement);
    }
    startCanvas();
  }

  /* ---------- cursor glow ---------- */

  var glowEl = document.getElementById("cursor-glow");

  if (glowEl && window.matchMedia("(hover: hover)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var gx = -2000;
    var gy = -2000;
    var gRaf = null;
    window.addEventListener("mousemove", function (e) {
      gx = e.clientX;
      gy = e.clientY;
      glowEl.classList.add("active");
      if (!gRaf) {
        gRaf = requestAnimationFrame(function () {
          glowEl.style.transform = "translate(" + gx + "px," + gy + "px) translate(-50%,-50%)";
          gRaf = null;
        });
      }
    }, { passive: true });
  }

  /* ---------- scroll reveal ---------- */

  var revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }
})();

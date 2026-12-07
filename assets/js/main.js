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
    try { localStorage.setItem("hm-lang", lang); } catch (e) { /* ignore */ }
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      applyLang(lang === "zh" ? "en" : "zh");
    });
  }

  applyLang(lang);

  /* ---------- nav scrolled state + scroll progress + scrollspy ---------- */

  var navbar = document.getElementById("navbar");
  var progressEl = document.getElementById("scroll-progress");
  var toTopBtn = document.getElementById("to-top");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
  var spyTargets = [];

  spyLinks.forEach(function (link) {
    var sec = document.querySelector(link.getAttribute("href"));
    if (sec) spyTargets.push({ link: link, sec: sec });
  });

  spyTargets.sort(function (a, b) {
    return a.sec.getBoundingClientRect().top - b.sec.getBoundingClientRect().top;
  });

  function updateSpy() {
    if (!spyTargets.length) return;
    var pos = window.scrollY + window.innerHeight * 0.3;
    var current = "";
    spyTargets.forEach(function (item) {
      if (item.sec.getBoundingClientRect().top + window.scrollY <= pos) current = item.sec.id;
    });
    spyTargets.forEach(function (item) {
      item.link.classList.toggle("active", item.sec.id === current);
    });
  }

  function onScroll() {
    if (navbar) navbar.classList.toggle("scrolled", window.scrollY > 8);
    if (progressEl) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      progressEl.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }
    if (toTopBtn) toTopBtn.classList.toggle("show", window.scrollY > 700);
    updateSpy();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", onScroll);
  onScroll();

  if (toTopBtn) {
    toTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    });
  }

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

  document.querySelectorAll(".show-frame").forEach(function (fig) {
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

  /* ---------- feature demo: matrix view switcher ---------- */

  document.querySelectorAll(".fv-demo").forEach(function (demo) {
    var tabs = demo.querySelectorAll(".fv-tabs button");
    var panes = demo.querySelectorAll(".fv-pane");
    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-fv");
        tabs.forEach(function (b) { b.classList.toggle("active", b === btn); });
        panes.forEach(function (p) {
          p.classList.toggle("active", p.getAttribute("data-pane") === key);
        });
      });
    });
  });

  /* ---------- feature demo: permission level pills ---------- */

  document.querySelectorAll(".perm-demo").forEach(function (demo) {
    var pills = demo.querySelectorAll(".perm-pills button");
    var card = demo.querySelector(".approve-card");
    pills.forEach(function (btn) {
      btn.addEventListener("click", function () {
        pills.forEach(function (b) { b.classList.toggle("active", b === btn); });
        if (card) card.style.opacity = btn.getAttribute("data-perm") === "auto" ? "0.35" : "1";
      });
    });
  });

  /* ---------- showcase tabs ---------- */

  var showTabs = Array.prototype.slice.call(document.querySelectorAll(".show-tabs button"));
  var showPanes = Array.prototype.slice.call(document.querySelectorAll(".show-pane"));

  showTabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-show");
      showTabs.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      showPanes.forEach(function (p) {
        p.classList.toggle("active", p.getAttribute("data-show-pane") === key);
      });
    });
  });

  /* ---------- theme accent dots ---------- */

  function hexToRgb(hex) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }

  var accentDots = Array.prototype.slice.call(document.querySelectorAll(".theme-dots button"));

  accentDots.forEach(function (dot) {
    dot.addEventListener("click", function () {
      var hex = dot.getAttribute("data-accent");
      var rgb = hexToRgb(hex).join(",");
      var root = document.documentElement.style;
      root.setProperty("--accent", hex);
      root.setProperty("--accent-dim", "rgba(" + rgb + ",0.1)");
      root.setProperty("--accent-line", "rgba(" + rgb + ",0.32)");
      accentDots.forEach(function (d) { d.classList.toggle("active", d === dot); });
    });
  });

  /* the accent is never persisted — the site always starts from the brand green */
  try { localStorage.removeItem("hm-accent"); } catch (e) { /* ignore */ }
  accentDots.forEach(function (d) {
    d.classList.toggle("active", d.getAttribute("data-accent") === "#3ef08c");
  });

  /* ---------- sha256 copy ---------- */

  var copySha = document.getElementById("copy-sha");
  var shaEl = document.getElementById("sha256-value");

  if (copySha && shaEl) {
    var resetCopy = function () {
      copySha.classList.remove("done");
      copySha.textContent = t("dl.copy") || "复制";
    };
    var doneCopy = function () {
      copySha.classList.add("done");
      copySha.textContent = t("dl.copied") || "已复制";
      setTimeout(resetCopy, 1800);
    };
    copySha.addEventListener("click", function () {
      var text = shaEl.textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        var settled = false;
        var settle = function () {
          if (settled) return;
          settled = true;
          doneCopy();
        };
        navigator.clipboard.writeText(text).then(settle, settle);
        setTimeout(settle, 500);
        return;
      }
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;top:-999px;opacity:0";
      document.body.appendChild(area);
      area.select();
      try { document.execCommand("copy"); } catch (err) { /* ignore */ }
      document.body.removeChild(area);
      doneCopy();
    });
  }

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

  /* ---------- ambient particle canvas ---------- */

  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var bgCanvas = document.getElementById("bg-particles");

  if (bgCanvas && bgCanvas.getContext && !calm) {
    var pctx = bgCanvas.getContext("2d");
    var PD = Math.min(window.devicePixelRatio || 1, 2);
    var PW = 0;
    var PH = 0;
    var parts = [];
    var pRaf = null;

    var initParts = function () {
      var count = Math.max(26, Math.min(72, Math.floor((PW * PH) / 32000)));
      parts = [];
      for (var i = 0; i < count; i++) {
        parts.push({
          x: Math.random() * PW,
          y: Math.random() * PH,
          r: 0.6 + Math.random() * 1.5,
          vx: (Math.random() - 0.5) * 0.06,
          vy: -(0.04 + Math.random() * 0.16),
          tw: Math.random() * Math.PI * 2,
          green: Math.random() < 0.7
        });
      }
    };

    var resizeParts = function () {
      PW = window.innerWidth;
      PH = window.innerHeight;
      bgCanvas.width = Math.floor(PW * PD);
      bgCanvas.height = Math.floor(PH * PD);
      pctx.setTransform(PD, 0, 0, PD, 0, 0);
      initParts();
    };

    var pstep = function (t) {
      if (document.hidden) { pRaf = null; return; }
      pctx.clearRect(0, 0, PW, PH);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -12) { p.y = PH + 12; p.x = Math.random() * PW; }
        if (p.x < -12) p.x = PW + 12;
        else if (p.x > PW + 12) p.x = -12;
        var a = 0.025 + 0.075 * (0.5 + 0.5 * Math.sin(t / 1400 + p.tw));
        pctx.fillStyle = p.green
          ? "rgba(140,255,190," + a.toFixed(3) + ")"
          : "rgba(220,230,255," + a.toFixed(3) + ")";
        pctx.beginPath();
        pctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        pctx.fill();
      }
      pRaf = requestAnimationFrame(pstep);
    };

    resizeParts();
    window.addEventListener("resize", resizeParts);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && !pRaf) pRaf = requestAnimationFrame(pstep);
    });
    pRaf = requestAnimationFrame(pstep);
  }

  /* ---------- aurora mouse parallax ---------- */

  var auroraEl = document.querySelector(".aurora");

  if (auroraEl && window.matchMedia("(hover: hover)").matches && !calm) {
    var aX = 0;
    var aY = 0;
    var aTX = 0;
    var aTY = 0;
    var aRaf = null;

    var easeAurora = function () {
      aX += (aTX - aX) * 0.06;
      aY += (aTY - aY) * 0.06;
      auroraEl.style.transform = "translate3d(" + (aX * 26).toFixed(1) + "px," + (aY * 18).toFixed(1) + "px,0)";
      if (Math.abs(aTX - aX) > 0.001 || Math.abs(aTY - aY) > 0.001) {
        aRaf = requestAnimationFrame(easeAurora);
      } else {
        aRaf = null;
      }
    };

    window.addEventListener("mousemove", function (e) {
      aTX = e.clientX / window.innerWidth - 0.5;
      aTY = e.clientY / window.innerHeight - 0.5;
      if (!aRaf) aRaf = requestAnimationFrame(easeAurora);
    }, { passive: true });
  }

  /* ---------- hero screenshot 3D tilt ---------- */

  var heroShot = document.querySelector(".hero-shot");

  if (heroShot && window.matchMedia("(hover: hover)").matches && !still) {
    var tiltRaf = null;

    heroShot.addEventListener("mousemove", function (e) {
      if (tiltRaf) return;
      tiltRaf = requestAnimationFrame(function () {
        var r = heroShot.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        heroShot.style.transform =
          "perspective(1300px) rotateX(" + (-dy * 3.2).toFixed(2) + "deg) rotateY(" +
          (dx * 4.2).toFixed(2) + "deg) translateY(-6px)";
        tiltRaf = null;
      });
    });

    heroShot.addEventListener("mouseleave", function () {
      heroShot.style.transform = "";
    });
  }

  /* ---------- feature card pointer spotlight ---------- */

  if (window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".feature-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
        card.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
      }, { passive: true });
    });
  }

  /* ---------- horizontal timeline ---------- */

  var tlViewport = document.getElementById("tl-viewport");
  var tlBar = document.getElementById("tl-progress-bar");
  var tlPrev = document.getElementById("tl-prev");
  var tlNext = document.getElementById("tl-next");

  if (tlViewport) {
    var tlStep = function () {
      var item = tlViewport.querySelector(".tl-item");
      return item ? item.getBoundingClientRect().width + 28 : 320;
    };

    /* stage index — auto-generated from the DOM, stays in sync when stages are added */
    var tlIndexEl = document.getElementById("tl-index");
    var tlEntries = [];

    if (tlIndexEl) {
      Array.prototype.forEach.call(tlViewport.querySelectorAll(".tl-item"), function (item, i) {
        var btn = document.createElement("button");
        var num = String(i + 1);
        var stage = item.querySelector(".tl-stage");
        var ver = item.querySelector(".tl-ver");
        btn.type = "button";
        btn.textContent = num.length < 2 ? "0" + num : num;
        btn.setAttribute("aria-label", (stage ? stage.textContent.trim() : "Stage " + (i + 1)) + (ver ? " " + ver.textContent.trim() : ""));
        btn.addEventListener("click", function () {
          tlViewport.scrollTo({ left: item.offsetLeft, behavior: still ? "auto" : "smooth" });
        });
        tlIndexEl.appendChild(btn);
        tlEntries.push({ btn: btn, item: item });
      });
    }

    var tlSyncIndex = function () {
      if (!tlEntries.length) return;
      var best = 0;
      var bestDist = Infinity;
      tlEntries.forEach(function (entry, i) {
        var d = Math.abs(entry.item.offsetLeft - tlViewport.scrollLeft);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      tlEntries.forEach(function (entry, i) {
        entry.btn.classList.toggle("active", i === best);
        if (i === best) entry.btn.setAttribute("aria-current", "true");
        else entry.btn.removeAttribute("aria-current");
      });
    };

    var tlUpdate = function () {
      var max = tlViewport.scrollWidth - tlViewport.clientWidth;
      if (tlBar) tlBar.style.transform = "scaleX(" + (max > 0 ? Math.min(tlViewport.scrollLeft / max, 1) : 0).toFixed(4) + ")";
      if (tlPrev) tlPrev.disabled = tlViewport.scrollLeft < 4;
      if (tlNext) tlNext.disabled = tlViewport.scrollLeft > max - 4;
      tlSyncIndex();
    };

    tlViewport.addEventListener("scroll", tlUpdate, { passive: true });
    window.addEventListener("resize", tlUpdate);

    if (tlPrev) {
      tlPrev.addEventListener("click", function () {
        tlViewport.scrollBy({ left: -tlStep(), behavior: still ? "auto" : "smooth" });
      });
    }
    if (tlNext) {
      tlNext.addEventListener("click", function () {
        tlViewport.scrollBy({ left: tlStep(), behavior: still ? "auto" : "smooth" });
      });
    }

    /* keyboard paging */
    tlViewport.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      tlViewport.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * tlStep(), behavior: still ? "auto" : "smooth" });
    });

    /* drag to scroll (mouse) */
    var tlDown = false;
    var tlStartX = 0;
    var tlStartLeft = 0;

    tlViewport.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      tlDown = true;
      tlStartX = e.clientX;
      tlStartLeft = tlViewport.scrollLeft;
    });

    window.addEventListener("pointermove", function (e) {
      if (!tlDown) return;
      var dx = e.clientX - tlStartX;
      if (Math.abs(dx) > 3) {
        tlViewport.classList.add("dragging");
        tlViewport.scrollLeft = tlStartLeft - dx;
      }
    });

    window.addEventListener("pointerup", function () {
      tlDown = false;
      tlViewport.classList.remove("dragging");
    });

    tlUpdate();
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
    }, { threshold: 0.05, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }
})();

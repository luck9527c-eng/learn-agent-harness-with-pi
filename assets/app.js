/* ==========================================================================
   Pi Agent Harness 架构精读 — Offline Interactive Engine
   Features:
   - Light / Dark theme toggle (persisted in localStorage)
   - Mobile sidebar drawer & scrollspy page TOC
   - Click-to-zoom SVG Lightbox modal
   - Reusable Diagram Node Inspector
   - Reusable Step-by-Step Walkthrough Controller (StepPlayer)
   - Code snippet copy button
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Theme Management
     ------------------------------------------------------------------------ */
  const THEME_KEY = "pi-learn-theme";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) {
      // Ignore storage failures under strict file:// settings
    }
    const label = document.querySelector("[data-theme-label]");
    const icon = document.querySelector("[data-theme-icon]");
    if (label) {
      label.textContent = theme === "dark" ? "浅色模式" : "暗色模式";
    }
    if (icon) {
      icon.textContent = theme === "dark" ? "☀" : "☾";
    }
  }

  function initTheme() {
    let saved = "light";
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored === "dark" || stored === "light") {
        saved = stored;
      }
    } catch (_) {
      saved = "light";
    }
    applyTheme(saved);

    const btn = document.querySelector("[data-theme-toggle]");
    if (btn) {
      btn.addEventListener("click", function () {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        applyTheme(current === "dark" ? "light" : "dark");
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Mobile Sidebar Drawer
     ------------------------------------------------------------------------ */
  function initSidebar() {
    const sidebar = document.querySelector(".sidebar");
    const scrim = document.querySelector(".sidebar-scrim");
    const toggle = document.querySelector("[data-menu-toggle]");
    if (!sidebar || !toggle) return;

    function closeDrawer() {
      sidebar.classList.remove("is-open");
      if (scrim) scrim.classList.remove("is-open");
    }

    toggle.addEventListener("click", function () {
      const opening = !sidebar.classList.contains("is-open");
      sidebar.classList.toggle("is-open", opening);
      if (scrim) scrim.classList.toggle("is-open", opening);
    });

    if (scrim) {
      scrim.addEventListener("click", closeDrawer);
    }

    sidebar.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeDrawer);
    });
  }

  /* ------------------------------------------------------------------------
     3. Auto Scrollspy for On-Page Section TOC
     ------------------------------------------------------------------------ */
  function initScrollspy() {
    const tocLinks = Array.from(document.querySelectorAll(".page-toc-list a[href^='#']"));
    if (!tocLinks.length) return;

    const targets = tocLinks
      .map(function (a) {
        const id = a.getAttribute("href").slice(1);
        const el = document.getElementById(id);
        return el ? { link: a, el: el } : null;
      })
      .filter(Boolean);

    if (!targets.length) return;

    function updateActive() {
      const offset = 110;
      let current = targets[0];
      for (let i = 0; i < targets.length; i++) {
        if (targets[i].el.getBoundingClientRect().top <= offset) {
          current = targets[i];
        }
      }
      tocLinks.forEach(function (a) {
        a.classList.toggle("active", a === current.link);
      });
    }

    window.addEventListener("scroll", updateActive, { passive: true });
    updateActive();
  }

  /* ------------------------------------------------------------------------
     4. Copy Code Button
     ------------------------------------------------------------------------ */
  function initCopyButtons() {
    document.querySelectorAll("[data-copy-code]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const card = btn.closest(".code-card");
        if (!card) return;
        const codeEl = card.querySelector("pre code");
        if (!codeEl) return;
        const text = codeEl.textContent || "";

        function showCopied() {
          const orig = btn.textContent;
          btn.textContent = "已复制";
          setTimeout(function () {
            btn.textContent = orig;
          }, 1400);
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(showCopied).catch(function () {
            fallbackCopy(text, showCopied);
          });
        } else {
          fallbackCopy(text, showCopied);
        }
      });
    });
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      cb();
    } catch (_) {
      // Ignore
    }
    document.body.removeChild(ta);
  }

  /* ------------------------------------------------------------------------
     5. SVG Zoom Lightbox
     ------------------------------------------------------------------------ */
  function initLightbox() {
    const backdrop = document.createElement("div");
    backdrop.className = "lightbox-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.innerHTML =
      '<div class="lightbox-bar">' +
      '  <div class="lightbox-title" data-lb-title>图表全屏预览</div>' +
      '  <div class="lightbox-controls">' +
      '    <button type="button" class="diagram-btn" data-lb-zoom="-0.2">缩小 −</button>' +
      '    <button type="button" class="diagram-btn" data-lb-reset>100%</button>' +
      '    <button type="button" class="diagram-btn" data-lb-zoom="0.2">放大 +</button>' +
      '    <button type="button" class="diagram-btn primary" data-lb-close>关闭 (Esc)</button>' +
      "  </div>" +
      "</div>" +
      '<div class="lightbox-viewport"><div class="lightbox-canvas" data-lb-canvas></div></div>';
    document.body.appendChild(backdrop);

    const canvas = backdrop.querySelector("[data-lb-canvas]");
    const titleEl = backdrop.querySelector("[data-lb-title]");
    const resetBtn = backdrop.querySelector("[data-lb-reset]");
    let scale = 1;

    function updateScale() {
      canvas.style.transform = "scale(" + scale.toFixed(2) + ")";
      resetBtn.textContent = Math.round(scale * 100) + "%";
    }

    function openLightbox(svg, title) {
      scale = 1;
      canvas.innerHTML = "";
      const clone = svg.cloneNode(true);
      clone.removeAttribute("id");
      canvas.appendChild(clone);
      titleEl.textContent = title || "图表全屏预览";
      updateScale();
      backdrop.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      backdrop.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    backdrop.querySelectorAll("[data-lb-zoom]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const delta = parseFloat(btn.getAttribute("data-lb-zoom"));
        scale = Math.min(2.4, Math.max(0.6, scale + delta));
        updateScale();
      });
    });

    resetBtn.addEventListener("click", function () {
      scale = 1;
      updateScale();
    });

    backdrop.querySelector("[data-lb-close]").addEventListener("click", closeLightbox);
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop || e.target.classList.contains("lightbox-viewport")) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && backdrop.classList.contains("is-open")) {
        closeLightbox();
      }
    });

    document.querySelectorAll("[data-zoom-diagram]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const card = btn.closest(".diagram-card");
        if (!card) return;
        const svg = card.querySelector(".diagram-stage svg");
        const title = card.querySelector(".diagram-title");
        if (svg) openLightbox(svg, title ? title.textContent : "");
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Public Reusable Helpers: Diagram Inspector & StepPlayer
     ------------------------------------------------------------------------ */
  function createDiagramInspector(config) {
    const container = document.getElementById(config.containerId);
    if (!container) return;

    const nodes = container.querySelectorAll("[data-inspect-id]");
    const panel = container.querySelector("[data-inspector-panel]");
    if (!nodes.length || !panel) return;

    function select(id) {
      const data = config.items[id];
      if (!data) return;

      nodes.forEach(function (n) {
        const isCurrent = n.getAttribute("data-inspect-id") === id;
        n.classList.toggle("is-selected", isCurrent);
        if (config.dimUnselected) {
          n.classList.toggle("svg-dimmed", !isCurrent);
          n.classList.toggle("svg-active", isCurrent);
        }
      });

      if (typeof config.onSelect === "function") {
        config.onSelect(id, container);
      }

      const badgeHtml = data.badge
        ? '<span class="badge ' + data.badgeClass + '">' + data.badge + "</span>"
        : "";
      const kvsHtml = (data.meta || [])
        .map(function (kv) {
          return (
            '<div class="inspector-kv"><span>' +
            kv.label +
            "</span><strong>" +
            kv.value +
            "</strong></div>"
          );
        })
        .join("");

      panel.innerHTML =
        '<div class="inspector-header">' +
        '  <div class="inspector-title">' + badgeHtml + " " + data.title + "</div>" +
        '  <span style="font-size:12px;color:var(--text-muted)">点击图中任意模块切换说明</span>' +
        "</div>" +
        '<p class="inspector-body">' + data.body + "</p>" +
        (kvsHtml ? '<div class="inspector-grid">' + kvsHtml + "</div>" : "");
    }

    nodes.forEach(function (node) {
      node.setAttribute("tabindex", "0");
      node.setAttribute("role", "button");
      node.addEventListener("click", function () {
        select(node.getAttribute("data-inspect-id"));
      });
      node.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          select(node.getAttribute("data-inspect-id"));
        }
      });
    });

    if (config.initialId) {
      select(config.initialId);
    }
  }

  function createStepPlayer(config) {
    const root = document.getElementById(config.containerId);
    if (!root) return;

    const steps = config.steps || [];
    if (!steps.length) return;

    const pillsWrap = root.querySelector("[data-step-pills]");
    const prevBtn = root.querySelector("[data-step-prev]");
    const nextBtn = root.querySelector("[data-step-next]");
    const playBtn = root.querySelector("[data-step-play]");
    const resetBtn = root.querySelector("[data-step-reset]");
    const badgeEl = root.querySelector("[data-step-badge]");
    const titleEl = root.querySelector("[data-step-title]");
    const descEl = root.querySelector("[data-step-desc]");
    const stateEl = root.querySelector("[data-step-state]");

    let currentIndex = 0;
    let timer = null;

    // Build step pills
    if (pillsWrap) {
      pillsWrap.innerHTML = "";
      steps.forEach(function (step, idx) {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "step-pill";
        pill.textContent = String(idx + 1);
        pill.title = "第 " + (idx + 1) + " 步：" + step.title;
        pill.addEventListener("click", function () {
          stopAuto();
          render(idx);
        });
        pillsWrap.appendChild(pill);
      });
    }

    function stopAuto() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (playBtn) {
        playBtn.textContent = "自动播放";
      }
    }

    function render(index) {
      currentIndex = Math.max(0, Math.min(steps.length - 1, index));
      const step = steps[currentIndex];

      // Update pills
      if (pillsWrap) {
        pillsWrap.querySelectorAll(".step-pill").forEach(function (p, i) {
          p.classList.toggle("is-active", i === currentIndex);
          p.classList.toggle("is-done", i < currentIndex);
        });
      }

      if (prevBtn) prevBtn.disabled = currentIndex === 0;
      if (nextBtn) nextBtn.disabled = currentIndex === steps.length - 1;

      if (badgeEl) {
        badgeEl.className = "badge " + (step.badgeClass || "badge-neutral");
        badgeEl.textContent = step.badge || ("Step " + (currentIndex + 1));
      }
      if (titleEl) {
        titleEl.textContent = (currentIndex + 1) + " / " + steps.length + " · " + step.title;
      }
      if (descEl) {
        descEl.innerHTML = step.desc;
      }
      if (stateEl) {
        stateEl.textContent = step.state || "";
      }

      // Update SVG step groups
      const stepGroups = root.querySelectorAll("[data-step-group]");
      stepGroups.forEach(function (g) {
        const groupStep = parseInt(g.getAttribute("data-step-group"), 10);
        g.classList.remove("svg-active", "svg-done", "svg-dimmed");
        if (groupStep === currentIndex + 1) {
          g.classList.add("svg-active");
        } else if (groupStep < currentIndex + 1) {
          g.classList.add("svg-done");
        } else {
          g.classList.add("svg-dimmed");
        }

        // Toggle animated flow strokes on active arrows
        g.querySelectorAll("[data-flow-line]").forEach(function (line) {
          line.classList.toggle("flow-animated", groupStep === currentIndex + 1);
        });
      });

      // Highlight active participant headers if specified
      const participants = root.querySelectorAll("[data-participant]");
      const activeList = step.participants || [];
      participants.forEach(function (p) {
        const pid = p.getAttribute("data-participant");
        const isHit = activeList.indexOf(pid) !== -1;
        p.style.opacity = activeList.length ? (isHit ? "1" : "0.45") : "1";
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        stopAuto();
        render(currentIndex - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        stopAuto();
        render(currentIndex + 1);
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        stopAuto();
        render(0);
      });
    }
    if (playBtn) {
      playBtn.addEventListener("click", function () {
        if (timer) {
          stopAuto();
          return;
        }
        if (currentIndex === steps.length - 1) {
          render(0);
        }
        playBtn.textContent = "暂停";
        timer = setInterval(function () {
          if (currentIndex >= steps.length - 1) {
            stopAuto();
          } else {
            render(currentIndex + 1);
          }
        }, config.intervalMs || 2600);
      });
    }

    render(0);
  }

  /* Expose global namespace for lesson pages */
  window.PiLearn = {
    createDiagramInspector: createDiagramInspector,
    createStepPlayer: createStepPlayer,
  };

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initSidebar();
    initScrollspy();
    initCopyButtons();
    initLightbox();
  });
})();

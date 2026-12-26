(function () {
  // 輕量互動粒子與儀表計數器特效引擎（嚴格連動 body.fx-off 與 prefers-reduced-motion）
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const THEMES = {
    gold: ["#FFE694", "#F5C542", "#D4AF37", "#FFF8DC"],
    rainbow: ["#F5C542", "#FF3B5C", "#E879F9", "#38BDF8", "#34D399", "#FFE694"],
    cyan: ["#93E2FE", "#38BDF8", "#E0F2FE", "#60A5FA"],
  };

  let canvas = null;
  let ctx = null;
  let dpr = 1;
  let w = 0;
  let h = 0;
  let enabled = !prefersReduced;
  let rafId = 0;
  let lastTs = 0;

  const dust = [];
  const sparks = [];
  const rings = [];

  function isDark() {
    return !document.body.classList.contains("light");
  }

  function ensureCanvas() {
    if (canvas && ctx) return true;
    canvas = document.getElementById("fxCanvas");
    if (!canvas || !canvas.getContext) return false;
    ctx = canvas.getContext("2d");
    resize();
    seedDust();
    return true;
  }

  function resize() {
    if (!canvas || !ctx) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeDustParticle(randomY) {
    const roll = Math.random();
    const color =
      roll < 0.72 ? "#F5C542" : roll < 0.86 ? "#FF5C77" : "#38BDF8";
    return {
      x: Math.random() * (w || 390),
      y: randomY ? Math.random() * (h || 844) : (h || 844) + 8 + Math.random() * 40,
      r: 0.9 + Math.random() * 1.9,
      vy: -(10 + Math.random() * 18),
      vx: (Math.random() - 0.5) * 8,
      driftPhase: Math.random() * Math.PI * 2,
      alpha: 0.14 + Math.random() * 0.28,
      color,
    };
  }

  function seedDust() {
    dust.length = 0;
    const count = w <= 560 ? 18 : 22;
    for (let i = 0; i < count; i += 1) {
      dust.push(makeDustParticle(true));
    }
  }

  function drawStar(x, y, r, color, alpha, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.45);
    ctx.lineTo(r * 0.42, -r * 0.42);
    ctx.lineTo(r * 1.45, 0);
    ctx.lineTo(r * 0.42, r * 0.42);
    ctx.lineTo(0, r * 1.45);
    ctx.lineTo(-r * 0.42, r * 0.42);
    ctx.lineTo(-r * 1.45, 0);
    ctx.lineTo(-r * 0.42, -r * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function shouldRun() {
    if (!enabled || prefersReduced || document.hidden) return false;
    if (!ensureCanvas()) return false;
    return isDark() || sparks.length > 0 || rings.length > 0;
  }

  function startLoop() {
    if (rafId || !shouldRun()) return;
    lastTs = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (ctx) {
      ctx.clearRect(0, 0, w, h);
    }
  }

  function tick(now) {
    rafId = 0;
    if (!shouldRun()) {
      if (ctx) ctx.clearRect(0, 0, w, h);
      return;
    }
    const dt = Math.min(0.05, Math.max(0.008, (now - lastTs) / 1000));
    lastTs = now;

    ctx.clearRect(0, 0, w, h);

    // 背景柔和浮動光塵（僅暗色模式繪製，不干擾文字閱讀）
    if (isDark()) {
      for (let i = 0; i < dust.length; i += 1) {
        const p = dust[i];
        p.driftPhase += dt * 1.1;
        p.x += (p.vx + Math.sin(p.driftPhase) * 6) * dt;
        p.y += p.vy * dt;
        if (p.y < -12 || p.x < -16 || p.x > w + 16) {
          dust[i] = makeDustParticle(false);
          continue;
        }
        const twinkle = 0.72 + Math.sin(p.driftPhase * 1.8) * 0.28;
        ctx.globalAlpha = p.alpha * twinkle;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // 確定虹光擴散波紋環
    for (let i = rings.length - 1; i >= 0; i -= 1) {
      const rg = rings[i];
      rg.age += dt;
      const t = rg.age / rg.life;
      if (t >= 1) {
        rings.splice(i, 1);
        continue;
      }
      const ease = 1 - Math.pow(1 - t, 3);
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.65;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 2.2 * (1 - t * 0.6);
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, 8 + ease * rg.maxR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 點擊爆發粒子
    for (let i = sparks.length - 1; i >= 0; i -= 1) {
      const s = sparks[i];
      s.age += dt;
      if (s.age >= s.life) {
        sparks.splice(i, 1);
        continue;
      }
      const t = s.age / s.life;
      s.vy += 195 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.965;
      s.rot += s.vrot * dt;
      const alpha = Math.pow(1 - t, 1.35);

      if (s.star) {
        drawStar(s.x, s.y, s.r * (1 - t * 0.3), s.color, alpha, s.rot);
      } else {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (1 - t * 0.25), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (shouldRun()) {
      rafId = requestAnimationFrame(tick);
    } else if (ctx) {
      ctx.clearRect(0, 0, w, h);
    }
  }

  function setEnabled(nextEnabled) {
    enabled = Boolean(nextEnabled) && !prefersReduced;
    if (!enabled) {
      sparks.length = 0;
      rings.length = 0;
      stopLoop();
      return;
    }
    if (ensureCanvas()) {
      startLoop();
    }
  }

  function burst(x, y, theme = "gold") {
    if (!enabled || prefersReduced || document.hidden) return;
    if (!ensureCanvas()) return;
    const palette = THEMES[theme] || THEMES.gold;
    const count = theme === "rainbow" ? 16 : theme === "cyan" ? 12 : 14;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 70 + Math.random() * (theme === "rainbow" ? 130 : 105);
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        r: 2.1 + Math.random() * 2.2,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 6,
        color: palette[i % palette.length],
        star: i % 2 === 0,
        age: 0,
        life: 0.42 + Math.random() * 0.26,
      });
    }
    if (theme === "rainbow") {
      rings.push({ x, y, maxR: 54, color: "#F5C542", age: 0, life: 0.48 });
    }
    startLoop();
  }

  function burstFromEl(el, theme = "gold") {
    if (!el || !el.getBoundingClientRect) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, theme);
  }

  function countUp(el, target, suffix = "") {
    if (!el) return;
    const end = Number(target) || 0;
    if (!enabled || prefersReduced || end <= 0) {
      el.textContent = `${end}${suffix}`;
      return;
    }
    const dur = 520;
    const startTs = performance.now();
    function step(now) {
      const p = Math.min(1, (now - startTs) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(eased * end);
      el.textContent = `${val}${suffix}`;
      if (p < 1 && enabled) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${end}${suffix}`;
      }
    }
    requestAnimationFrame(step);
  }

  window.addEventListener("resize", () => {
    if (!canvas) return;
    resize();
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopLoop();
    } else if (enabled) {
      startLoop();
    }
  });

  // 監聽亮／暗色切換，確保亮色模式不繪製暗黑浮塵但保留點擊火花
  if (window.MutationObserver && document.body) {
    const mo = new MutationObserver(() => {
      if (enabled) startLoop();
    });
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  window.SLOT_FX = { setEnabled, burst, burstFromEl, countUp };
})();

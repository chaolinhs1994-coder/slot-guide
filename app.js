(function () {
  const DATA = window.SLOT_GUIDES || { guides: [] };
  const guides = DATA.guides || [];
  const ico = (name, cls = "", tone = "gold") =>
    window.SLOT_ICONS ? window.SLOT_ICONS.icon(name, cls, tone) : "";
  const FX = window.SLOT_FX || null;

  const homeView = document.getElementById("homeView");
  const detailView = document.getElementById("detailView");
  const backBtn = document.getElementById("backBtn");
  const fxBtn = document.getElementById("fxBtn");
  const themeBtn = document.getElementById("themeBtn");
  const brandIconHost = document.getElementById("brandIconHost");
  const brandText = document.getElementById("brandText");
  const readProgressFill = document.getElementById("readProgressFill");

  const heroMachineCount = document.getElementById("heroMachineCount");
  const heroHighCount = document.getElementById("heroHighCount");
  const heroBalCount = document.getElementById("heroBalCount");
  const heroFavCount = document.getElementById("heroFavCount");
  const heroFilterBtns = Array.from(document.querySelectorAll("[data-hero-filter]"));

  const volIconHost = document.getElementById("volIconHost");
  const volPanelToggle = document.getElementById("volPanelToggle");
  const volPanelBody = document.getElementById("volPanelBody");
  const volSplitBar = document.getElementById("volSplitBar");
  const volMiniLegend = document.getElementById("volMiniLegend");
  const volTierGrid = document.getElementById("volTierGrid");

  const favFilterChip = document.getElementById("favFilterChip");
  const uraFilterChip = document.getElementById("uraFilterChip");
  const toastEl = document.getElementById("toast");

  const globalSearch = document.getElementById("globalSearch");
  const clearGlobalSearch = document.getElementById("clearGlobalSearch");
  const filterChips = Array.from(document.querySelectorAll(".filter-chip"));
  const homeSort = document.getElementById("homeSort");
  const machineCount = document.getElementById("machineCount");
  const clearSubTierBtn = document.getElementById("clearSubTierBtn");
  const machineGrid = document.getElementById("machineGrid");
  const scrollTopBtn = document.getElementById("scrollTopBtn");

  const detailHero = document.getElementById("detailHero");
  const tabBtns = Array.from(document.querySelectorAll(".tab-btn"));
  const uraTabBtn = document.getElementById("uraTabBtn");
  const cueFilterBar = document.getElementById("cueFilterBar");
  const cueSearch = document.getElementById("cueSearch");
  const clearCueSearch = document.getElementById("clearCueSearch");
  const tabContent = document.getElementById("tabContent");

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbTitle = document.getElementById("lbTitle");
  const zoomInBtn = document.getElementById("zoomInBtn");
  const zoomOutBtn = document.getElementById("zoomOutBtn");
  const zoomResetBtn = document.getElementById("zoomResetBtn");
  const closeLbBtn = document.getElementById("closeLbBtn");

  // 6 階波動分級定義（與 build_app.py 完全對應）
  const TIER_DEFS = [
    { key: "extreme", label: "極荒波", camp: "高波動", range: "≥4.5円", color: "#E879F9" },
    { key: "high", label: "高波動", camp: "高波動", range: "4.0–4.4円", color: "#FF3B5C" },
    { key: "midhigh", label: "準荒波", camp: "高波動", range: "3.5–3.9円", color: "#F59E0B" },
    { key: "bal_burst", label: "平衡偏爆", camp: "平衡", range: "3.1–3.5円", color: "#38BDF8" },
    { key: "balanced", label: "標準平衡", camp: "平衡", range: "3.0–3.2円", color: "#0EA5E9" },
    { key: "mild", label: "溫和BT", camp: "平衡", range: "<3.0円", color: "#34D399" },
  ];
  const TIER_MAP = Object.fromEntries(TIER_DEFS.map((t) => [t.key, t]));

  let activeGuide = null;
  let activeTab = "overview";
  let homeFilter = "all";
  let volSubFilter = "";
  let sortMode = "intro";
  let lbZoom = 100;
  let toastTimer = null;
  let lastPopFavId = "";

  const FAV_KEY = "slot_favorites";
  const FX_KEY = "slot_fx";

  function loadFavorites() {
    try {
      const raw = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      if (Array.isArray(raw)) return new Set(raw.map(String));
    } catch (_) {}
    return new Set();
  }
  const favSet = loadFavorites();

  function saveFavorites() {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(favSet)));
    } catch (_) {}
  }

  function isFav(id) {
    return favSet.has(String(id));
  }

  function syncFavCounters() {
    if (heroFavCount) heroFavCount.textContent = `${favSet.size} 台`;
    if (favFilterChip) {
      favFilterChip.textContent = favSet.size > 0 ? `★ 最愛 ${favSet.size}` : "★ 最愛";
    }
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add("hidden");
    }, 1500);
  }

  function toggleFav(id) {
    const key = String(id);
    if (favSet.has(key)) {
      favSet.delete(key);
      lastPopFavId = "";
      showToast("已取消訂選");
    } else {
      favSet.add(key);
      lastPopFavId = key;
      showToast("★ 已加入我的最愛");
    }
    saveFavorites();
    syncFavCounters();
    return favSet.has(key);
  }

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 頂部圖示與 6 欄均分分頁圖示
  if (brandIconHost) brandIconHost.innerHTML = ico("crown", "ico-lg", "gold");
  if (volIconHost) volIconHost.innerHTML = ico("sliders", "ico-sm", "gold");

  // 統計具備開獎前預先暴雷 PUSH 的機台數並顯示於篩選膠囊
  const uraSpoilerCnt = guides.filter((g) => g.ura && g.ura.category === "spoiler").length;
  if (uraFilterChip) {
    uraFilterChip.textContent = `🎮 有暴雷 ${uraSpoilerCnt}`;
  }

  const TAB_ICON_MAP = {
    overview: ["bolt", "速查", "gold"],
    ura: ["bell", "暴雷", "danger"],
    flow: ["map", "流程圖", "gold"],
    ceiling: ["target", "天井", "gold"],
    cues: ["trophy", "示唆", "gold"],
    specs: ["gauge", "設定", "gold"],
  };
  tabBtns.forEach((btn) => {
    const spec = TAB_ICON_MAP[btn.dataset.tab];
    if (spec) {
      btn.innerHTML = `${ico(spec[0], "ico-sm", spec[2])}<span>${spec[1]}</span>`;
    }
  });

  // 統計 46 台波動陣營與細分等級
  const totalCount = guides.length;
  const highCount = guides.filter((g) => g.card?.volatility === "高波動").length;
  const balCount = guides.filter((g) => g.card?.volatility === "平衡").length;
  const tierCounts = {};
  TIER_DEFS.forEach((t) => {
    tierCounts[t.key] = guides.filter((g) => (g.card?.volTier || "balanced") === t.key).length;
  });

  if (heroMachineCount) heroMachineCount.textContent = `${totalCount} 台`;
  if (heroHighCount) heroHighCount.textContent = `${highCount} 台`;
  if (heroBalCount) heroBalCount.textContent = `${balCount} 台`;
  syncFavCounters();

  // 初始化深淺色模式
  const savedTheme = localStorage.getItem("slot_theme") || "dark";
  if (savedTheme === "light") {
    document.body.classList.add("light");
    themeBtn.textContent = "🌙 深色";
  }

  themeBtn.addEventListener("click", () => {
    const isLight = document.body.classList.toggle("light");
    localStorage.setItem("slot_theme", isLight ? "light" : "dark");
    themeBtn.textContent = isLight ? "🌙 深色" : "☀️ 亮色";
  });

  // 初始化克制流光特效與粒子畫布開關
  function applyFxState(fxOn) {
    document.body.classList.toggle("fx-off", !fxOn);
    if (FX) FX.setEnabled(fxOn);
    if (fxBtn) {
      fxBtn.classList.toggle("fx-active", fxOn);
      fxBtn.setAttribute("aria-pressed", String(fxOn));
      fxBtn.textContent = fxOn ? "✨ 特效" : "⚡ 省電";
    }
  }
  const savedFx = localStorage.getItem(FX_KEY);
  applyFxState(savedFx !== "off");

  if (FX) {
    FX.countUp(heroMachineCount, totalCount, " 台");
    FX.countUp(heroHighCount, highCount, " 台");
    FX.countUp(heroBalCount, balCount, " 台");
  }

  if (fxBtn) {
    fxBtn.addEventListener("click", () => {
      const nextOn = document.body.classList.contains("fx-off");
      localStorage.setItem(FX_KEY, nextOn ? "on" : "off");
      applyFxState(nextOn);
      showToast(nextOn ? "✨ 已開啟流光特效" : "已切換省電靜態模式");
    });
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function plainText(raw) {
    return String(raw || "")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]+>/g, "")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
      .replace(/[*_`]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function renderVolMeter(level, tier) {
    const lv = Math.max(1, Math.min(5, Number(level) || 2));
    const tKey = TIER_MAP[tier] ? tier : "balanced";
    let segs = "";
    for (let i = 1; i <= 5; i += 1) {
      segs += `<span class="vol-seg${i <= lv ? ` on lv-${tKey}` : ""}"></span>`;
    }
    return `<span class="vol-meter" title="波動強度 ${lv}/5" aria-label="波動強度 ${lv}/5">${segs}</span>`;
  }

  // 渲染波動度分析總覽面板（6 段比例條＋6 階細分篩選膠囊）
  function renderVolPanel() {
    if (!volSplitBar || !volMiniLegend || !volTierGrid) return;
    volSplitBar.innerHTML = TIER_DEFS.filter((t) => tierCounts[t.key] > 0)
      .map((t) => {
        const pct = totalCount > 0 ? (tierCounts[t.key] / totalCount) * 100 : 0;
        return `<span class="vs-seg vs-${t.key}" style="width:${pct.toFixed(2)}%" title="${t.label} ${tierCounts[t.key]} 台"></span>`;
      })
      .join("");

    const highPct = totalCount > 0 ? Math.round((highCount / totalCount) * 100) : 0;
    const balPct = 100 - highPct;
    volMiniLegend.innerHTML = `
      <span class="vml-item"><span class="vml-dot" style="background:#FF3B5C"></span>高波動 ${highCount} 台（${highPct}%）</span>
      <span class="vml-item"><span class="vml-dot" style="background:#38BDF8"></span>平衡型 ${balCount} 台（${balPct}%）</span>
      <span class="vml-item"><span class="vml-dot" style="background:#E879F9"></span>極荒波 ${tierCounts.extreme} 台</span>
    `;

    volTierGrid.innerHTML = TIER_DEFS.map(
      (t) => `
      <button type="button" class="vt-chip vt-${t.key}${volSubFilter === t.key ? " active" : ""}" data-tier="${t.key}">
        <span class="vt-name">${t.label}</span>
        <span class="vt-cnt">${tierCounts[t.key]} 台・${t.range}</span>
      </button>`
    ).join("");

    volTierGrid.querySelectorAll(".vt-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tk = btn.dataset.tier;
        volSubFilter = volSubFilter === tk ? "" : tk;
        if (volSubFilter) {
          homeFilter = "all";
          filterChips.forEach((c) => c.classList.toggle("active", c.dataset.filter === "all"));
        }
        renderVolPanel();
        renderHome();
      });
    });
  }

  if (volPanelToggle && volPanelBody) {
    volPanelToggle.addEventListener("click", () => {
      const expanded = volPanelToggle.getAttribute("aria-expanded") === "true";
      volPanelToggle.setAttribute("aria-expanded", String(!expanded));
      volPanelBody.classList.toggle("hidden", expanded);
    });
  }

  // 柔和強化斯洛關鍵數字（僅著色與等寬，不加雜亂方框邊）
  function enhanceSlotNumbers(html) {
    const tokens = html.split(/(<[^>]+>)/g);
    let lockDepth = 0;
    return tokens
      .map((tok) => {
        if (!tok) return "";
        if (tok.startsWith("<")) {
          if (/^<(?:a|code|mark)\b/i.test(tok) && !/\/>$/.test(tok)) {
            lockDepth += 1;
          } else if (/^<\/(?:a|code|mark)>/i.test(tok)) {
            lockDepth = Math.max(0, lockDepth - 1);
          }
          return tok;
        }
        if (lockDepth > 0) return tok;
        let t = tok.replace(
          /(^|[\s(（【：:｜~～→・\/])(1\/\d+(?:\.\d+)?)/g,
          '$1<span class="num-data num-prob">$2</span>'
        );
        t = t.replace(
          /(^|[\s(（【：:｜~～→・])([+-]?\d+(?:\.\d+)?\s*(?:%|枚\/G|枚|G|pt|連|回|円))(?=[\s)）】、，,。；;｜~～→・]|$)/g,
          '$1<span class="num-data num-gold">$2</span>'
        );
        return t;
      })
      .join("");
  }

  function formatInline(raw, highlightTerm) {
    let s = esc(raw);
    s = s.replace(/&lt;br\s*\/?&gt;/gi, "<br>");
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
      if (url.startsWith("http://") || url.startsWith("https://")) {
        return `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
      }
      return label;
    });
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*(?!\s)([^*\n]+?)(?<!\s)\*/g, '<em class="inline-note">$1</em>');
    s = s.replace(
      /(設定\s*6\s*(?:濃厚|確定)|100%\s*保底|長凍結確定|全非停長凍結濃厚)/g,
      '<span class="hl-rainbow">$1</span>'
    );
    s = s.replace(
      /(設定\s*[45]\s*以上(?:濃厚|確定)?|天國濃厚|天國模式濃厚|絕不棄台|不可離席|必進本前兆)/g,
      '<span class="hl-ok">$1</span>'
    );
    s = s.replace(/(❌|不可棄台|絕對不要走|切勿|違規)/g, '<span class="hl-danger">$1</span>');
    s = enhanceSlotNumbers(s);
    if (highlightTerm) {
      const safeTerm = highlightTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const rx = new RegExp(`(${safeTerm})`, "gi");
      s = s
        .split(/(<[^>]+>)/g)
        .map((part) => (part.startsWith("<") ? part : part.replace(rx, '<mark class="hl-search">$1</mark>')))
        .join("");
    }
    return s;
  }

  function updateReadProgress() {
    if (!readProgressFill) return;
    const docEl = document.documentElement;
    const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
    const pct = maxScroll > 2 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
    readProgressFill.style.width = pct.toFixed(1) + "%";
  }

  function shortPurityVal(g) {
    const c = g.card || {};
    if (c.purityMax > 0) return `${c.purityMax.toFixed(1)} 枚/G`;
    if (String(c.coin || "").includes("真實獎金")) return "真實獎金+BT";
    return c.coin || "—";
  }

  function shortWariVal(g) {
    const w = Number(g.card?.maxWari) || 0;
    return w > 0 ? `${w.toFixed(1)}%` : "—";
  }

  function syncHeroActiveBtns() {
    heroFilterBtns.forEach((btn) => {
      const active = !volSubFilter && btn.dataset.heroFilter === homeFilter;
      btn.classList.toggle("is-active", active);
    });
  }

  function renderHome() {
    const q = globalSearch.value.trim();
    clearGlobalSearch.classList.toggle("hidden", !q);
    const ql = q.toLowerCase();

    syncHeroActiveBtns();

    let matched = guides.filter((g) => {
      const c = g.card || {};
      if (volSubFilter && c.volTier !== volSubFilter) return false;
      if (homeFilter === "fav" && !isFav(g.id)) return false;
      if (homeFilter === "ura" && g.ura?.category !== "spoiler") return false;
      if (homeFilter === "high" && c.volatility !== "高波動") return false;
      if (homeFilter === "bal" && c.volatility !== "平衡") return false;
      if (homeFilter === "reset" && !c.hasResetShorten) return false;
      if (!ql) return true;
      const u = g.ura;
      const uraBlob = u
        ? [
            u.badge || "",
            u.summary || "",
            ...(u.items || []).map((it) => `${it.when || ""} ${it.action || ""} ${it.result || ""}`),
          ]
            .join(" ")
            .toLowerCase()
        : "";
      return (
        g.title.toLowerCase().includes(ql) ||
        g.jpTitle.toLowerCase().includes(ql) ||
        (g.meta?.alias || "").toLowerCase().includes(ql) ||
        (g.searchText || "").toLowerCase().includes(ql) ||
        uraBlob.includes(ql)
      );
    });

    // 已訂選機台於任何排序皆自動置頂；其餘依所選專業排序呈現
    matched = matched.slice().sort((a, b) => {
      const fa = isFav(a.id) ? 1 : 0;
      const fb = isFav(b.id) ? 1 : 0;
      if (fa !== fb) return fb - fa;

      const ca = a.card || {};
      const cb = b.card || {};
      const ma = a.meta || {};
      const mb = b.meta || {};

      if (sortMode === "vol_desc") {
        return (cb.coinPriceNum - ca.coinPriceNum) || (cb.purityMax - ca.purityMax) || (mb.introSort - ma.introSort);
      }
      if (sortMode === "vol_asc") {
        return (ca.coinPriceNum - cb.coinPriceNum) || (ca.purityMax - cb.purityMax) || (mb.introSort - ma.introSort);
      }
      if (sortMode === "purity") {
        return (cb.purityMax - ca.purityMax) || (cb.coinPriceNum - ca.coinPriceNum);
      }
      if (sortMode === "wari") {
        return (cb.maxWari - ca.maxWari) || (cb.coinPriceNum - ca.coinPriceNum);
      }
      if (sortMode === "readme") {
        return (a.order || 0) - (b.order || 0);
      }
      // 預設：intro 最新導入優先
      return (mb.introSort - ma.introSort) || ((b.order || 0) - (a.order || 0));
    });

    if (volSubFilter && TIER_MAP[volSubFilter]) {
      machineCount.textContent = `${TIER_MAP[volSubFilter].label}：${matched.length} 台`;
      if (clearSubTierBtn) {
        clearSubTierBtn.textContent = `✕ 清除「${TIER_MAP[volSubFilter].label}」`;
        clearSubTierBtn.classList.remove("hidden");
      }
    } else {
      if (clearSubTierBtn) clearSubTierBtn.classList.add("hidden");
      machineCount.textContent = q
        ? `找到 ${matched.length} 台符合「${q}」`
        : homeFilter === "fav"
        ? `最愛置頂：${matched.length} 台`
        : homeFilter === "ura"
        ? `PUSH 預先暴雷機台：${matched.length} 台`
        : homeFilter === "high"
        ? `高波動陣營：${matched.length} 台`
        : homeFilter === "bal"
        ? `平衡型陣營：${matched.length} 台`
        : homeFilter === "reset"
        ? `朝一重置優遇：${matched.length} 台`
        : `共 ${matched.length} / ${guides.length} 台`;
    }

    if (!matched.length) {
      if (homeFilter === "fav" && !q && !volSubFilter) {
        machineGrid.innerHTML = `<div class="sec-block">尚未訂選任何最愛機台，點擊任一機台右上角的 ☆ 星號即可置頂收藏！<br><button id="resetToAllBtn" class="empty-cta">瀏覽全部機台</button></div>`;
        const resetBtn = document.getElementById("resetToAllBtn");
        if (resetBtn) {
          resetBtn.addEventListener("click", () => {
            homeFilter = "all";
            volSubFilter = "";
            filterChips.forEach((c) => c.classList.toggle("active", c.dataset.filter === "all"));
            renderVolPanel();
            renderHome();
          });
        }
      } else {
        machineGrid.innerHTML = `<div class="sec-block">找不到符合「${esc(q || (TIER_MAP[volSubFilter]?.label || ""))}」的攻略，請調整條件再試。</div>`;
      }
      updateReadProgress();
      return;
    }

    machineGrid.innerHTML = matched
      .map((g, idx) => {
        const fav = isFav(g.id);
        const staggerMs = idx < 8 ? idx * 35 : 0;
        const popCls = lastPopFavId === String(g.id) ? " pop" : "";
        const c = g.card || {};
        const tier = TIER_MAP[c.volTier] ? c.volTier : "balanced";
        const tierLabel = c.volLabel || (c.volatility === "高波動" ? "高波動" : "標準平衡");
        const priceShort = c.coinPriceNum > 0 ? ` ${c.coinPriceNum.toFixed(1)}円` : "";
        const badgeIcon = c.volatility === "高波動" ? "🔥" : "⚖️";

        const subParts = [];
        if (g.jpTitle) subParts.push(esc(g.jpTitle));
        if (g.meta?.maker) subParts.push(esc(g.meta.maker));
        if (g.meta?.intro) subParts.push(esc(g.meta.intro));
        const subLine = subParts.join("｜");

        let snipHtml = "";
        if (ql && !g.title.toLowerCase().includes(ql) && !(g.meta?.alias || "").toLowerCase().includes(ql)) {
          const idx = (g.searchText || "").toLowerCase().indexOf(ql);
          if (idx >= 0) {
            const start = Math.max(0, idx - 18);
            const end = Math.min(g.searchText.length, idx + ql.length + 34);
            snipHtml = `<div class="match-snip">🔍 …${esc(g.searchText.slice(start, end))}…</div>`;
          }
        }

        const campCls = c.volatility === "高波動" ? "ms-danger" : "ms-cyan";
        const resetDot = c.hasResetShorten ? "・朝一優" : "";
        const u = g.ura;
        const uraBarHtml =
          u && (u.items || []).length
            ? `<button type="button" class="mc-ura ${u.category === "spoiler" ? "is-hot" : "is-after"}" data-open-ura="${esc(g.id)}" aria-label="查看${esc(g.title)}的 PUSH 暴雷與裏按鈕">
                <span class="mc-ura-body"><span class="mc-tag">${u.category === "spoiler" ? "🔥 PUSH暴雷" : "🔍 結束PUSH"}</span>${esc(u.summary || u.badge || "")}</span>
                <span class="mc-ura-go">看圖 →</span>
              </button>`
            : "";

        return `
          <article class="machine-card tier-${tier}${fav ? " is-fav" : ""}" data-id="${esc(g.id)}" style="--stagger:${staggerMs}ms">
            <div class="mc-head">
              <div class="mc-title">${esc(g.title)}</div>
              <div class="mc-actions">
                <span class="badge tier-b-${tier}">${badgeIcon} ${esc(tierLabel)}${esc(priceShort)}</span>
                <button class="fav-btn${fav ? " is-fav" : ""}${popCls}" data-fav="${esc(g.id)}" aria-label="${fav ? "取消訂選" : "訂選為我的最愛"}" aria-pressed="${fav}">${ico(fav ? "starSolid" : "star", "ico-sm", "gold")}</button>
              </div>
            </div>
            <div class="mc-sub-row">
              <div class="mc-jp">${subLine}</div>
              ${renderVolMeter(c.volLevel, tier)}
            </div>
            <div class="mc-stats">
              <div class="ms-cell">
                <span class="ms-lbl">純增上限</span>
                <span class="ms-val ms-gold">${esc(shortPurityVal(g))}</span>
              </div>
              <div class="ms-cell">
                <span class="ms-lbl">設 6 機械割</span>
                <span class="ms-val ms-ok">${esc(shortWariVal(g))}</span>
              </div>
              <div class="ms-cell">
                <span class="ms-lbl">陣營定位</span>
                <span class="ms-val ${campCls}">${esc(c.volatility || "平衡")}${resetDot}</span>
              </div>
            </div>
            <div class="mc-actions-grid">
              <div class="mc-ceil"><span class="mc-clamp"><span class="mc-tag">🎯 天井</span>${esc(c.ceiling || "詳見內頁攻略")}</span></div>
              <div class="mc-nerai"><span class="mc-clamp"><span class="mc-tag">⚡ 狙い目</span>${esc(c.nerai || "詳見天井分頁")}</span></div>
              ${uraBarHtml}
            </div>
            ${snipHtml}
          </article>
        `;
      })
      .join("");

    lastPopFavId = "";

    machineGrid.querySelectorAll(".fav-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const nowFav = toggleFav(btn.dataset.fav);
        if (nowFav && FX) FX.burstFromEl(btn, "gold");
        renderHome();
      });
    });

    machineGrid.querySelectorAll(".mc-ura").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (FX) FX.burstFromEl(btn, btn.classList.contains("is-hot") ? "rainbow" : "cyan");
        openGuide(btn.dataset.openUra, "", "ura");
      });
    });

    machineGrid.querySelectorAll(".machine-card").forEach((el) => {
      el.addEventListener("click", () => {
        openGuide(el.dataset.id, q);
      });
    });
    updateReadProgress();
  }

  function renderTable(b, filterTerm) {
    const rows = b.rows.filter((r) => {
      if (!filterTerm) return true;
      return r.join(" ").toLowerCase().includes(filterTerm.toLowerCase());
    });
    if (!rows.length) return "";

    if (b.headers.length === 2) {
      return `<div class="kv-list">${rows
        .map(
          (r) => `
        <div class="kv-card">
          <div class="kv-k">${formatInline(r[0], filterTerm)}</div>
          <div class="kv-v">${formatInline(r[1], filterTerm)}</div>
        </div>`
        )
        .join("")}</div>`;
    }

    const isShortCompact =
      b.headers.length <= 4 &&
      b.headers.every((h) => plainText(h).length <= 10) &&
      rows.every(
        (r) =>
          r.every((c) => plainText(c).length <= 12) &&
          r.reduce((acc, c) => acc + plainText(c).length, 0) <= 34
      );

    if (isShortCompact) {
      return `
        <div class="tbl-fit-wrap">
          <table class="data-tbl fit-tbl">
            <thead><tr>${b.headers.map((h) => `<th>${formatInline(h, filterTerm)}</th>`).join("")}</tr></thead>
            <tbody>${rows
              .map((r) => `<tr>${r.map((c) => `<td>${formatInline(c, filterTerm)}</td>`).join("")}</tr>`)
              .join("")}</tbody>
          </table>
        </div>`;
    }

    const restHeaders = b.headers.slice(1);
    const useGrid =
      b.headers.length >= 4 &&
      restHeaders.every((h) => plainText(h).length <= 14) &&
      rows.every((r) => r.slice(1).every((c) => plainText(c).length <= 16));

    return `<div class="mt-cards">${rows
      .map((r) => {
        const titleCell = formatInline(r[0], filterTerm);
        const cellsHtml = useGrid
          ? `<div class="mt-grid">${restHeaders
              .map(
                (h, idx) => `
              <div class="mt-cell">
                <div class="mt-lbl">${formatInline(h, filterTerm)}</div>
                <div class="mt-val">${formatInline(r[idx + 1], filterTerm)}</div>
              </div>`
              )
              .join("")}</div>`
          : `<div class="mt-rows">${restHeaders
              .map((h, idx) => {
                const val = r[idx + 1];
                if (!plainText(val) || plainText(val) === "—" || plainText(val) === "-") return "";
                return `
                  <div class="mt-row">
                    <span class="mt-rlbl">${formatInline(h, filterTerm)}</span>
                    <span class="mt-rval">${formatInline(val, filterTerm)}</span>
                  </div>`;
              })
              .filter(Boolean)
              .join("")}</div>`;
        return `
          <div class="mt-card">
            <div class="mt-head">${titleCell}</div>
            ${cellsHtml}
          </div>`;
      })
      .join("")}</div>`;
  }

  function renderCodeFlow(text, filterTerm) {
    const rawLines = String(text || "")
      .split(/\r?\n/)
      .map((ln) => ln.replace(/\t/g, "  "));

    const items = [];
    for (const ln of rawLines) {
      const trimmed = ln.trim();
      if (!trimmed || /^[│|]+$/.test(trimmed)) continue;
      if (/^[▼↓]$/.test(trimmed)) {
        items.push(`<div class="fs-arrow" aria-hidden="true">↓</div>`);
        continue;
      }
      const leadSpaces = (ln.match(/^(\s*)/) || ["", ""])[1].length;
      const cleaned = trimmed
        .replace(/^[├─└]+▶?\s*/, "")
        .replace(/^▶\s*/, "")
        .trim();
      if (!cleaned) continue;
      const isSub = leadSpaces >= 4 || ln.includes("└") || ln.includes("├");
      items.push(
        `<div class="fs-step${isSub ? " is-sub" : ""}">${formatInline(cleaned, filterTerm)}</div>`
      );
    }
    return `<div class="flow-steps">${items.join("")}</div>`;
  }

  function renderBlock(b, filterTerm) {
    if (b.type === "h3") {
      return `<h3 class="h3-title">${formatInline(b.text, filterTerm)}</h3>`;
    }
    if (b.type === "callout") {
      let cls = b.kind || "note";
      let iconName = "spark";
      let tone = "info";
      if (cls === "pos") {
        iconName = "trophy";
        tone = "gold";
      } else if (cls === "warn") {
        iconName = "alert";
        tone = "danger";
      } else if (/激熱|設定\s*6|確定|濃厚|完走|必看|必做/.test(b.text || "")) {
        cls = "hot";
        iconName = "flame";
        tone = "danger";
      }
      return `<div class="callout ${cls}"><span class="callout-ico">${ico(iconName, "ico-sm", tone)}</span><div class="callout-txt">${formatInline(b.text, filterTerm)}</div></div>`;
    }
    if (b.type === "p") {
      return `<p class="body-p">${formatInline(b.text, filterTerm)}</p>`;
    }
    if (b.type === "code") {
      return renderCodeFlow(b.text, filterTerm);
    }
    if (b.type === "list") {
      const items = b.items
        .filter((it) => {
          if (!filterTerm) return true;
          const all = it.text + " " + (it.sub || []).join(" ");
          return all.toLowerCase().includes(filterTerm.toLowerCase());
        })
        .map((it, idx) => {
          const prefix = b.ordered ? `<strong class="num-data num-gold">${idx + 1}.</strong> ` : "";
          const subHtml =
            it.sub && it.sub.length
              ? `<ul class="sub-list">${it.sub.map((s) => `<li>・${formatInline(s, filterTerm)}</li>`).join("")}</ul>`
              : "";
          return `<li class="item-li">${prefix}${formatInline(it.text, filterTerm)}${subHtml}</li>`;
        })
        .join("");
      return items ? `<ul class="item-list">${items}</ul>` : "";
    }
    if (b.type === "table") {
      return renderTable(b, filterTerm);
    }
    if (b.type === "gallery") {
      const items = (b.items || []).filter((it) => {
        if (!filterTerm) return true;
        return (it.alt || "").toLowerCase().includes(filterTerm.toLowerCase());
      });
      if (!items.length) return "";
      if (items.length === 1) {
        const it = items[0];
        return `
          <div class="cue-single">
            <div class="cue-tile">
              <img class="cue-img" src="./${esc(it.src)}" alt="${esc(it.alt)}" data-title="${esc(it.alt)}" loading="lazy">
              <div class="cue-cap"><span class="cue-zoom">🔍 點擊放大</span>${formatInline(it.alt, filterTerm)}</div>
            </div>
          </div>`;
      }
      return `
        <div class="cue-gallery">
          ${items
            .map(
              (it) => `
            <div class="cue-tile">
              <img class="cue-img" src="./${esc(it.src)}" alt="${esc(it.alt)}" data-title="${esc(it.alt)}" loading="lazy">
              <div class="cue-cap">${formatInline(it.alt, filterTerm)}</div>
            </div>`
            )
            .join("")}
        </div>`;
    }
    return "";
  }

  function renderBlocksWithCueFilter(blocks, term) {
    if (!term) {
      return blocks.map((b) => renderBlock(b, "")).join("");
    }
    let html = "";
    let pendingH3 = "";
    for (const b of blocks) {
      if (b.type === "h3") {
        pendingH3 = renderBlock(b, term);
        continue;
      }
      const rendered = renderBlock(b, term);
      if (rendered && rendered.includes("hl-search")) {
        if (pendingH3) {
          html += pendingH3;
          pendingH3 = "";
        }
        html += rendered;
      }
    }
    return html || `<div class="callout note"><div class="callout-txt">在「關鍵示唆」中找不到符合「${esc(term)}」的項目。</div></div>`;
  }

  function renderSectionCard(opts) {
    const {
      title,
      iconName = "bolt",
      tone = "gold",
      blocks,
      extraClass = "",
      filterTerm = "",
      collapsibleWhole = false,
    } = opts;
    if (!blocks || !blocks.length) return "";
    const inner = filterTerm
      ? renderBlocksWithCueFilter(blocks, filterTerm)
      : blocks.map((b) => renderBlock(b, "")).join("");
    if (!inner.trim()) return "";

    if (collapsibleWhole) {
      return `
        <details class="sec-acc ${extraClass}">
          <summary class="sec-acc-summary">
            <span class="sec-acc-head">${ico(iconName, "ico-sm", tone)}<span>${esc(title)}</span></span>
            <span class="acc-chev">${ico("chevron", "ico-sm", "gold")}</span>
          </summary>
          <div class="sec-acc-body">${inner}</div>
        </details>
      `;
    }
    return `
      <section class="sec-block ${extraClass}">
        <div class="sec-title">${ico(iconName, "ico-lg", tone)}<span>${esc(title)}</span></div>
        ${inner}
      </section>
    `;
  }

  function renderProTrio(c) {
    const cards = [];
    if (c.nerai) {
      cards.push(`
        <div class="pt-card pt-nerai">
          <div class="pt-head">${ico("zap", "ico-sm", "gold")}<span>30 秒決策：進場狙い目</span></div>
          <div class="pt-val">${formatInline(c.nerai, "")}</div>
        </div>`);
    }
    if (c.yame) {
      cards.push(`
        <div class="pt-card pt-yame">
          <div class="pt-head">${ico("stop", "ico-sm", "danger")}<span>30 秒決策：棄台與必追</span></div>
          <div class="pt-val">${formatInline(c.yame, "")}</div>
        </div>`);
    }
    if (c.reset) {
      cards.push(`
        <div class="pt-card pt-reset">
          <div class="pt-head">${ico("sunrise", "ico-sm", "info")}<span>30 秒決策：朝一重置恩惠</span></div>
          <div class="pt-val">${formatInline(c.reset, "")}</div>
        </div>`);
    }
    return cards.length ? `<div class="pro-trio">${cards.join("")}</div>` : "";
  }

  function renderUraRulesHtml(ura, filterTerm = "") {
    const rules = (ura.items || [])
      .map(
        (it) => `
        <div class="ura-rule">
          <div class="ur-meta">
            <span class="ur-when">⏱️ ${formatInline(it.when || "", filterTerm)}</span>
            <span class="ur-action">🎮 ${esc(it.action || "按 PUSH")}</span>
          </div>
          <div class="ur-res">${formatInline(it.result || "", filterTerm)}</div>
        </div>`
      )
      .join("");
    const imgs = ura.images || [];
    const imgsHtml = imgs.length
      ? `<div class="ura-imgs${imgs.length === 1 ? " single" : ""}">${imgs
          .map(
            (im) => `
          <div class="ura-img-tile">
            <img class="ura-img" src="./${esc(im.src)}" alt="${esc(im.caption || "")}" data-title="${esc(im.caption || "裏按鈕實機畫面")}" loading="lazy">
            ${im.caption ? `<div class="ura-img-cap">${formatInline(im.caption, filterTerm)}</div>` : ""}
          </div>`
          )
          .join("")}</div>`
      : "";
    return `<div class="ura-rules">${rules}</div>${imgsHtml}`;
  }

  function renderUraQuickPeek(g) {
    const ura = g.ura;
    if (!ura || !(ura.items || []).length) return "";
    const isHot = ura.category === "spoiler";
    const badgeCls = isHot ? "ura-b-hot" : "ura-b-after";
    const first = ura.items[0];
    const itemCnt = ura.items.length;
    const imgCnt = (ura.images || []).length;
    const ctaMeta = imgCnt > 0 ? `${itemCnt} 招・${imgCnt} 張圖` : `${itemCnt} 招`;
    return `
      <button type="button" class="ura-quick-peek${isHot ? "" : " is-after"}" data-goto-tab="ura" aria-label="前往本台 PUSH 暴雷與裏按鈕完整分頁">
        <div class="uqp-head">
          <span class="uqp-title">${ico("bell", "ico-sm", isHot ? "danger" : "info")}<span>${isHot ? "本台 PUSH 預先暴雷" : "本台結束必按 PUSH"}</span></span>
          <span class="badge ${badgeCls}">${esc(ura.badge || (isHot ? "🔥 預先暴雷" : "🔍 結束必按"))}</span>
        </div>
        ${ura.summary ? `<div class="uqp-sum">${formatInline(ura.summary, "")}</div>` : ""}
        ${first ? `<div class="uqp-first"><span class="uqp-when">⏱️ ${esc(first.when || "")}</span><span class="uqp-act">🎮 ${esc(first.action || "按 PUSH")}</span></div>` : ""}
        <div class="uqp-cta">看完整暴雷步驟與實機圖（${ctaMeta}）→</div>
      </button>
    `;
  }

  function renderUraSpotlight(g) {
    const ura = g.ura;
    if (!ura || !(ura.items || []).length) return "";
    const isHot = ura.category === "spoiler";
    const badgeCls = isHot ? "ura-b-hot" : "ura-b-after";
    const afterNote = isHot
      ? ""
      : `<div class="us-note">ℹ️ 本機台目前無已知開獎前預先暴雷按鍵，以下為結束／失敗畫面必按操作：</div>`;
    return `
      <section id="uraSpotlight" class="ura-spotlight${isHot ? "" : " is-after"}" aria-label="本台 PUSH 預先暴雷與裏按鈕">
        <div class="us-head">
          <span class="us-title">${ico("bell", "ico-sm", isHot ? "danger" : "info")}<span>${isHot ? "本台 PUSH 預先暴雷・裏按鈕" : "本台結束必按 PUSH・裏按鈕"}</span></span>
          <span class="badge ${badgeCls}">${esc(ura.badge || (isHot ? "🔥 預先暴雷" : "🔍 結束必按"))}</span>
        </div>
        ${afterNote}
        ${ura.summary ? `<div class="us-summary">${formatInline(ura.summary, "")}</div>` : ""}
        ${renderUraRulesHtml(ura, "")}
      </section>
      <button type="button" class="ura-to-cues-btn" data-goto-tab="cues">查看本台完整示唆演出（過場／終了畫面）→</button>
    `;
  }

  function renderTab() {
    if (!activeGuide) return;
    const g = activeGuide;
    const s = g.sections || {};
    const c = g.card || {};
    const isCueTab = activeTab === "cues";
    cueFilterBar.classList.toggle("hidden", !isCueTab);
    tabBtns.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === activeTab));

    let html = "";
    if (activeTab === "overview") {
      html += renderUraQuickPeek(g);
      html += renderProTrio(c);
      html += renderSectionCard({
        title: "速查與玩法總覽",
        iconName: "bolt",
        tone: "gold",
        blocks: s.overview?.blocks,
        extraClass: "rainbow-frame",
      });
      if (s.traps?.blocks?.length) {
        html += renderSectionCard({
          title: "新手常見陷阱（進場前必看）",
          iconName: "alert",
          tone: "danger",
          blocks: s.traps.blocks,
          extraClass: "danger-zone",
        });
      }
      if (s.sources?.blocks?.length) {
        html += renderSectionCard({
          title: "資料來源與更新紀錄",
          iconName: "book",
          tone: "info",
          blocks: s.sources.blocks,
          collapsibleWhole: true,
        });
      }
    } else if (activeTab === "ura") {
      html = renderUraSpotlight(g) || `<div class="sec-block">此機台目前尚無已整理之 PUSH 裏按鈕資料。</div>`;
    } else if (activeTab === "flow") {
      const imgs = g.images || {};
      const order = [
        ["real_zh", "實機畫面流程圖（繁體中文翻譯版）", "map"],
        ["real_zh_at", "AT 實機畫面流程圖（繁體中文翻譯版）", "flame"],
        ["custom", "重點玩法遊戲流程圖（繁中整理版）", "seven"],
        ["real_jp", "日文原版實機流程圖（對照用）", "book"],
        ["real_jp_at", "日文原版 AT 流程圖（對照用）", "book"],
      ];
      html = order
        .filter(([k]) => imgs[k])
        .map(
          ([k, label, iconName]) => `
          <div class="flow-card">
            <div class="flow-head">
              <span class="flow-title">${ico(iconName, "ico-sm", "gold")}<span>${label}</span></span>
              <span class="flow-hint">點擊放大</span>
            </div>
            <img class="flow-img" src="./${esc(imgs[k].path)}" alt="${esc(imgs[k].alt)}" data-title="${esc(label)}">
          </div>`
        )
        .join("");
    } else if (activeTab === "ceiling") {
      html += renderSectionCard({
        title: "天井・進場・棄台・朝一重置",
        iconName: "target",
        tone: "gold",
        blocks: s.ceiling?.blocks,
      });
    } else if (activeTab === "cues") {
      const term = cueSearch.value.trim();
      clearCueSearch.classList.toggle("hidden", !term);
      html += renderSectionCard({
        title: "特殊示唆演出總整理（決定追不追）",
        iconName: "trophy",
        tone: "gold",
        blocks: s.cues?.blocks,
        filterTerm: term,
      });
    } else if (activeTab === "specs") {
      html += renderSectionCard({
        title: "轉輪打法、小役確率與機制",
        iconName: "seven",
        tone: "gold",
        blocks: s.play?.blocks,
      });
      if (s.specs?.blocks?.length) {
        html += renderSectionCard({
          title: "完整規格與設定判別",
          iconName: "gauge",
          tone: "info",
          blocks: s.specs.blocks,
        });
      }
    }

    tabContent.innerHTML = html || `<div class="sec-block">此分頁暫無資料</div>`;
    tabContent.querySelectorAll(".flow-img, .cue-img, .ura-img").forEach((img) => {
      img.addEventListener("click", () => openLightbox(img.src, img.dataset.title));
    });
    tabContent.querySelectorAll("[data-goto-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.gotoTab;
        if (target === "ura" && FX) {
          FX.burstFromEl(btn, btn.classList.contains("is-after") ? "cyan" : "rainbow");
        }
        activeTab = target;
        renderTab();
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
        updateReadProgress();
      });
    });
    updateReadProgress();
  }

  function extractBlocksVisibleText(blocks) {
    const parts = [];
    for (const b of blocks || []) {
      if (!b) continue;
      if (b.text) parts.push(String(b.text));
      if (Array.isArray(b.headers)) parts.push(...b.headers.map(String));
      if (Array.isArray(b.rows)) {
        for (const r of b.rows) {
          if (Array.isArray(r)) parts.push(...r.map(String));
        }
      }
      if (Array.isArray(b.items)) {
        for (const it of b.items) {
          if (!it) continue;
          if (typeof it === "string") {
            parts.push(it);
          } else {
            if (it.text) parts.push(String(it.text));
            if (Array.isArray(it.sub)) parts.push(...it.sub.map(String));
            if (it.alt) parts.push(String(it.alt));
          }
        }
      }
    }
    return parts.join(" ").toLowerCase();
  }

  function extractUraVisibleText(ura) {
    if (!ura) return "";
    const parts = [ura.badge || "", ura.summary || ""];
    for (const it of ura.items || []) {
      parts.push(it.when || "", it.action || "", it.result || "");
    }
    for (const im of ura.images || []) {
      parts.push(im.caption || "");
    }
    return parts.join(" ").toLowerCase();
  }

  function openGuide(id, initialSearch = "", initialTab = "") {
    const found = guides.find((x) => x.id === id);
    if (!found) return;
    activeGuide = found;
    cueSearch.value = "";

    const validTabs = ["overview", "ura", "flow", "ceiling", "cues", "specs"];
    if (initialTab && validTabs.includes(initialTab)) {
      activeTab = initialTab;
    } else if (initialSearch) {
      const ql = initialSearch.toLowerCase();
      const matchesMachineName = [
        found.title || "",
        found.jpTitle || "",
        found.meta?.alias || "",
        found.id || "",
      ].some((s) => s.toLowerCase().includes(ql));

      if (matchesMachineName) {
        activeTab = "overview";
      } else {
        const cuesPlain = extractBlocksVisibleText(found.sections?.cues?.blocks);
        const uraPlain = extractUraVisibleText(found.ura);
        if (cuesPlain.includes(ql)) {
          activeTab = "cues";
          cueSearch.value = initialSearch;
        } else if (uraPlain.includes(ql)) {
          activeTab = "ura";
        } else {
          activeTab = "overview";
        }
      }
    } else {
      activeTab = "overview";
    }

    // 依本台暴雷類型動態切換「暴雷 / 裏鍵」分頁外觀
    if (uraTabBtn) {
      const isHot = found.ura?.category === "spoiler";
      uraTabBtn.classList.toggle("tab-ura-hot", isHot);
      uraTabBtn.classList.toggle("tab-ura-after", !isHot);
      uraTabBtn.innerHTML = `${ico("bell", "ico-sm", isHot ? "danger" : "info")}<span>${isHot ? "暴雷" : "裏鍵"}</span>`;
    }

    homeView.classList.add("hidden");
    detailView.classList.remove("hidden");
    backBtn.classList.remove("hidden");
    if (brandText) brandText.textContent = found.title;

    const heroMeta = [];
    if (found.meta?.maker) heroMeta.push(`<span>🏭 ${esc(found.meta.maker)}</span>`);
    if (found.meta?.intro) heroMeta.push(`<span>📅 ${esc(found.meta.intro)}</span>`);
    if (found.meta?.units) heroMeta.push(`<span>📦 ${esc(found.meta.units)}</span>`);
    if (found.meta?.updated) heroMeta.push(`<span>🔄 ${esc(found.meta.updated)}</span>`);

    const c = found.card || {};
    const tier = TIER_MAP[c.volTier] ? c.volTier : "balanced";
    const badgeIcon = c.volatility === "高波動" ? "🔥" : "⚖️";
    const resetLabel = c.hasResetShorten ? "有短縮 / 優遇" : "無天井短縮";
    const resetTone = c.hasResetShorten ? "dc-cyan" : "dc-gold";

    const uraJumpHtml =
      found.ura && (found.ura.items || []).length
        ? `<button type="button" id="uraJumpBtn" class="ura-jump-btn">${found.ura.category === "spoiler" ? "🔥 PUSH 暴雷 →" : "🔍 結束 PUSH →"}</button>`
        : "";

    const radarHtml = `
      <div class="vol-radar">
        <div class="vr-top">
          <div class="vr-left">
            <span class="badge tier-b-${tier}">${badgeIcon} ${esc(c.volLabel || c.volatility)}</span>
            <span class="badge gold">${esc(c.volatility === "高波動" ? "高波動陣營" : "平衡型陣營")}</span>
            ${uraJumpHtml}
          </div>
          ${renderVolMeter(c.volLevel, tier)}
        </div>
        ${c.volReason ? `<div class="vr-desc">${esc(c.volReason)}</div>` : ""}
      </div>
    `;

    const counterHtml = `
      <div class="data-counter cols-2">
        <div class="dc-cell"><span class="dc-label">純增效率</span><span class="dc-val dc-gold">${esc(c.coin || "詳見內文")}</span></div>
        <div class="dc-cell"><span class="dc-label">機械割</span><span class="dc-val dc-ok">${esc(c.payout || "詳見設定表")}</span></div>
        <div class="dc-cell"><span class="dc-label">代幣單價</span><span class="dc-val dc-cyan">${esc(c.coinPrice || "實測")}</span></div>
        <div class="dc-cell"><span class="dc-label">朝一重置</span><span class="dc-val ${resetTone}">${resetLabel}</span></div>
      </div>
    `;

    const fav = isFav(found.id);
    detailHero.dataset.tier = tier;
    detailHero.innerHTML = `
      <div class="detail-hero-bg" aria-hidden="true"></div>
      <div class="detail-hero-inner">
        <div class="dh-top-row">
          <div class="dh-title">${esc(found.title)}</div>
          <button id="detailFavBtn" class="detail-fav-btn${fav ? " is-fav" : ""}" aria-pressed="${fav}">${ico(fav ? "starSolid" : "star", "ico-sm", "gold")}<span>${fav ? "已訂選" : "訂選"}</span></button>
        </div>
        ${found.jpTitle ? `<div class="dh-jp">${esc(found.jpTitle)}</div>` : ""}
        ${heroMeta.length ? `<div class="dh-meta">${heroMeta.join("")}</div>` : ""}
        ${radarHtml}
        ${counterHtml}
      </div>
      <div class="hero-led-strip" aria-hidden="true"></div>
    `;
    const uraJumpBtn = document.getElementById("uraJumpBtn");
    if (uraJumpBtn) {
      uraJumpBtn.addEventListener("click", () => {
        if (FX) FX.burstFromEl(uraJumpBtn, found.ura?.category === "spoiler" ? "rainbow" : "cyan");
        activeTab = "ura";
        renderTab();
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
        updateReadProgress();
      });
    }
    const detailFavBtn = document.getElementById("detailFavBtn");
    if (detailFavBtn) {
      detailFavBtn.addEventListener("click", () => {
        const nowFav = toggleFav(found.id);
        if (nowFav && FX) FX.burstFromEl(detailFavBtn, "gold");
        detailFavBtn.classList.toggle("is-fav", nowFav);
        detailFavBtn.setAttribute("aria-pressed", String(nowFav));
        detailFavBtn.innerHTML = `${ico(nowFav ? "starSolid" : "star", "ico-sm", "gold")}<span>${nowFav ? "已訂選" : "訂選"}</span>`;
      });
    }
    renderTab();
    window.scrollTo({ top: 0, behavior: "instant" });
    updateReadProgress();
  }

  function goHome() {
    activeGuide = null;
    detailView.classList.add("hidden");
    homeView.classList.remove("hidden");
    backBtn.classList.add("hidden");
    if (brandText) brandText.textContent = "斯洛對策手冊";
    renderHome();
    window.scrollTo({ top: 0, behavior: "instant" });
    updateReadProgress();
  }

  function openLightbox(src, title) {
    lbImg.src = src;
    lbTitle.textContent = title || "流程圖檢視";
    lbZoom = 100;
    applyZoom();
    lightbox.classList.remove("hidden");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightbox.classList.add("hidden");
    lightbox.setAttribute("aria-hidden", "true");
  }

  function applyZoom() {
    lbImg.style.width = lbZoom + "%";
    lbImg.style.maxWidth = lbZoom > 100 ? "none" : "100%";
    zoomResetBtn.textContent = lbZoom + "%";
  }

  // 事件綁定
  backBtn.addEventListener("click", goHome);
  globalSearch.addEventListener("input", renderHome);
  clearGlobalSearch.addEventListener("click", () => {
    globalSearch.value = "";
    renderHome();
  });

  heroFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      homeFilter = btn.dataset.heroFilter;
      volSubFilter = "";
      filterChips.forEach((c) => c.classList.toggle("active", c.dataset.filter === homeFilter));
      renderVolPanel();
      renderHome();
    });
  });

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      homeFilter = chip.dataset.filter;
      volSubFilter = "";
      filterChips.forEach((c) => c.classList.toggle("active", c === chip));
      renderVolPanel();
      renderHome();
    });
  });

  if (clearSubTierBtn) {
    clearSubTierBtn.addEventListener("click", () => {
      volSubFilter = "";
      renderVolPanel();
      renderHome();
    });
  }

  if (homeSort) {
    homeSort.addEventListener("change", () => {
      sortMode = homeSort.value;
      renderHome();
    });
  }

  window.addEventListener(
    "scroll",
    () => {
      scrollTopBtn.classList.toggle("hidden", window.scrollY < 320);
      updateReadProgress();
    },
    { passive: true }
  );
  window.addEventListener("resize", updateReadProgress, { passive: true });

  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab;
      if (activeTab === "ura" && FX) {
        FX.burstFromEl(btn, btn.classList.contains("tab-ura-after") ? "cyan" : "rainbow");
      }
      renderTab();
      window.scrollTo({ top: 0, behavior: "instant" });
      updateReadProgress();
    });
  });

  cueSearch.addEventListener("input", renderTab);
  clearCueSearch.addEventListener("click", () => {
    cueSearch.value = "";
    renderTab();
  });

  zoomInBtn.addEventListener("click", () => {
    lbZoom = Math.min(280, lbZoom + 30);
    applyZoom();
  });
  zoomOutBtn.addEventListener("click", () => {
    lbZoom = Math.max(80, lbZoom - 30);
    applyZoom();
  });
  zoomResetBtn.addEventListener("click", () => {
    lbZoom = 100;
    applyZoom();
  });
  closeLbBtn.addEventListener("click", closeLightbox);

  if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  renderVolPanel();

  function checkHash() {
    const h = location.hash.replace(/^#/, "");
    if (!h) {
      renderHome();
      return;
    }
    const params = new URLSearchParams(h);
    const id = params.get("id");
    const tab = params.get("tab");
    if (id) {
      openGuide(id, "", tab && ["overview", "ura", "flow", "ceiling", "cues", "specs"].includes(tab) ? tab : "");
      return;
    }
    renderHome();
  }

  checkHash();
})();

(function () {
  const DATA = window.SLOT_GUIDES || { guides: [] };
  const guides = DATA.guides || [];
  const ico = (name, cls = "", tone = "gold") =>
    window.SLOT_ICONS ? window.SLOT_ICONS.icon(name, cls, tone) : "";

  const homeView = document.getElementById("homeView");
  const detailView = document.getElementById("detailView");
  const backBtn = document.getElementById("backBtn");
  const themeBtn = document.getElementById("themeBtn");
  const brandIconHost = document.getElementById("brandIconHost");
  const brandText = document.getElementById("brandText");
  const readProgressFill = document.getElementById("readProgressFill");
  const heroMachineCount = document.getElementById("heroMachineCount");
  const heroFavCount = document.getElementById("heroFavCount");
  const favFilterChip = document.getElementById("favFilterChip");
  const toastEl = document.getElementById("toast");

  const globalSearch = document.getElementById("globalSearch");
  const clearGlobalSearch = document.getElementById("clearGlobalSearch");
  const filterChips = Array.from(document.querySelectorAll(".filter-chip"));
  const machineCount = document.getElementById("machineCount");
  const machineGrid = document.getElementById("machineGrid");
  const scrollTopBtn = document.getElementById("scrollTopBtn");

  const detailHero = document.getElementById("detailHero");
  const tabBtns = Array.from(document.querySelectorAll(".tab-btn"));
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

  let activeGuide = null;
  let activeTab = "overview";
  let homeFilter = "newest";
  let lbZoom = 100;
  let toastTimer = null;

  const FAV_KEY = "slot_favorites";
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
      showToast("已取消訂選");
    } else {
      favSet.add(key);
      showToast("★ 已加入我的最愛");
    }
    saveFavorites();
    syncFavCounters();
    return favSet.has(key);
  }

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 頂部導覽與 5 欄均分分頁鈕圖示
  if (brandIconHost) {
    brandIconHost.innerHTML = ico("crown", "ico-lg", "gold");
  }
  const TAB_ICON_MAP = {
    overview: ["bolt", "速查"],
    flow: ["map", "流程圖"],
    ceiling: ["target", "天井"],
    cues: ["trophy", "示唆"],
    specs: ["gauge", "設定"],
  };
  tabBtns.forEach((btn) => {
    const spec = TAB_ICON_MAP[btn.dataset.tab];
    if (spec) {
      btn.innerHTML = `${ico(spec[0], "ico-sm", "gold")}<span>${spec[1]}</span>`;
    }
  });

  if (heroMachineCount) heroMachineCount.textContent = `${guides.length} 台`;
  syncFavCounters();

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
      /(設定\s*6\s*濃厚|設定\s*6\s*確定|天國濃厚|天國模式濃厚|絕不棄台|不可離席|必進本前兆|100%\s*保底)/g,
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

  function renderHome() {
    const q = globalSearch.value.trim();
    clearGlobalSearch.classList.toggle("hidden", !q);
    const ql = q.toLowerCase();

    let matched = guides.filter((g) => {
      if (homeFilter === "fav" && !isFav(g.id)) return false;
      if (homeFilter === "high" && g.card?.volatility !== "高波動") return false;
      if (homeFilter === "bal" && g.card?.volatility !== "平衡") return false;
      if (!ql) return true;
      return (
        g.title.toLowerCase().includes(ql) ||
        g.jpTitle.toLowerCase().includes(ql) ||
        (g.meta?.alias || "").toLowerCase().includes(ql) ||
        (g.searchText || "").toLowerCase().includes(ql)
      );
    });

    // 已訂選機台於任意分頁皆自動置頂，同組內保留原排序
    matched = matched.slice().sort((a, b) => {
      const fa = isFav(a.id) ? 1 : 0;
      const fb = isFav(b.id) ? 1 : 0;
      if (fa !== fb) return fb - fa;
      const oa = a.order || 0;
      const ob = b.order || 0;
      return homeFilter === "readme" ? oa - ob : ob - oa;
    });

    machineCount.textContent = q
      ? `找到 ${matched.length} 台符合「${q}」的機台`
      : homeFilter === "fav"
      ? `我的最愛：共訂選 ${matched.length} 台機台`
      : `顯示 ${matched.length} / 共 ${guides.length} 台機台（離線速查與流程圖）`;

    if (!matched.length) {
      if (homeFilter === "fav" && !q) {
        machineGrid.innerHTML = `<div class="sec-block">尚未訂選任何最愛機台，點擊任一機台右上角的 ☆ 星號即可置頂收藏！<br><button id="resetToAllBtn" class="empty-cta">瀏覽全部機台</button></div>`;
        const resetBtn = document.getElementById("resetToAllBtn");
        if (resetBtn) {
          resetBtn.addEventListener("click", () => {
            homeFilter = "newest";
            filterChips.forEach((c) => c.classList.toggle("active", c.dataset.filter === "newest"));
            renderHome();
          });
        }
      } else {
        machineGrid.innerHTML = `<div class="sec-block">找不到符合「${esc(q)}」的攻略，請換個關鍵字再試。</div>`;
      }
      updateReadProgress();
      return;
    }

    machineGrid.innerHTML = matched
      .map((g) => {
        const fav = isFav(g.id);
        const volCls = g.card.volatility === "高波動" ? "vol-high" : "vol-bal";
        const subParts = [];
        if (g.jpTitle) subParts.push(esc(g.jpTitle));
        if (g.meta?.maker) subParts.push(esc(g.meta.maker));
        const subLine = subParts.join("｜") + (g.meta?.intro ? `（${esc(g.meta.intro)}）` : "");

        const badgeList = [];
        if (g.card?.coin) badgeList.push(`<span class="badge gold">${esc(g.card.coin)}</span>`);
        if (g.card?.payout) badgeList.push(`<span class="badge">${esc(g.card.payout)}</span>`);
        if (g.card?.coinPrice) badgeList.push(`<span class="badge">單價 ${esc(g.card.coinPrice)}</span>`);

        let snipHtml = "";
        if (ql && !g.title.toLowerCase().includes(ql) && !(g.meta?.alias || "").toLowerCase().includes(ql)) {
          const idx = (g.searchText || "").toLowerCase().indexOf(ql);
          if (idx >= 0) {
            const start = Math.max(0, idx - 18);
            const end = Math.min(g.searchText.length, idx + ql.length + 34);
            snipHtml = `<div class="match-snip">🔍 …${esc(g.searchText.slice(start, end))}…</div>`;
          }
        }
        return `
          <article class="machine-card${fav ? " is-fav" : ""}" data-id="${esc(g.id)}">
            <div class="mc-head">
              <div class="mc-title">${esc(g.title)}</div>
              <div class="mc-actions">
                <span class="badge ${volCls}">${esc(g.card.volatility)}</span>
                <button class="fav-btn${fav ? " is-fav" : ""}" data-fav="${esc(g.id)}" aria-label="${fav ? "取消訂選" : "訂選為我的最愛"}" aria-pressed="${fav}">${ico(fav ? "starSolid" : "star", "ico-sm", "gold")}</button>
              </div>
            </div>
            ${subLine ? `<div class="mc-jp">${subLine}</div>` : ""}
            <div class="badges">${badgeList.join("")}</div>
            ${g.card?.position ? `<div class="mc-pos">${esc(g.card.position)}</div>` : ""}
            <div class="mc-ceil">🎯 ${esc(g.card?.ceiling || "詳見內頁攻略")}</div>
            ${snipHtml}
          </article>
        `;
      })
      .join("");

    machineGrid.querySelectorAll(".fav-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFav(btn.dataset.fav);
        renderHome();
      });
    });

    machineGrid.querySelectorAll(".machine-card").forEach((el) => {
      el.addEventListener("click", () => openGuide(el.dataset.id, q));
    });
    updateReadProgress();
  }

  function renderTable(b, filterTerm) {
    const rows = b.rows.filter((r) => {
      if (!filterTerm) return true;
      return r.join(" ").toLowerCase().includes(filterTerm.toLowerCase());
    });
    if (!rows.length) return "";

    // 1. 2 欄表格：俐落鍵值列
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

    // 2. 3~4 欄極短純數據緊湊表（例如 設定 | CZ | AT | 機械割）：100% 滿寬直接看，絕不水平滑動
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

    // 3. 其餘所有較寬／長說明多欄表：全數轉為「直式數據卡片」，手機零左右滑動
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

  function renderTab() {
    if (!activeGuide) return;
    const g = activeGuide;
    const s = g.sections || {};
    const isCueTab = activeTab === "cues";
    cueFilterBar.classList.toggle("hidden", !isCueTab);
    tabBtns.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === activeTab));

    let html = "";
    if (activeTab === "overview") {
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
    tabContent.querySelectorAll(".flow-img, .cue-img").forEach((img) => {
      img.addEventListener("click", () => openLightbox(img.src, img.dataset.title));
    });
    updateReadProgress();
  }

  function openGuide(id, initialSearch = "") {
    const found = guides.find((x) => x.id === id);
    if (!found) return;
    activeGuide = found;
    activeTab = "overview";
    cueSearch.value = "";

    if (initialSearch && found.sections?.cues) {
      const cuesPlain = JSON.stringify(found.sections.cues).toLowerCase();
      if (cuesPlain.includes(initialSearch.toLowerCase())) {
        activeTab = "cues";
        cueSearch.value = initialSearch;
      }
    }

    homeView.classList.add("hidden");
    detailView.classList.remove("hidden");
    backBtn.classList.remove("hidden");
    if (brandText) brandText.textContent = found.title;

    const heroMeta = [];
    if (found.meta?.maker) heroMeta.push(`<span>🏭 ${esc(found.meta.maker)}</span>`);
    if (found.meta?.intro) heroMeta.push(`<span>📅 ${esc(found.meta.intro)}</span>`);
    if (found.meta?.alias) heroMeta.push(`<span>💬 ${esc(found.meta.alias)}</span>`);
    if (found.meta?.updated) heroMeta.push(`<span>🔄 更新 ${esc(found.meta.updated)}</span>`);

    const c = found.card || {};
    const volTone = c.volatility === "高波動" ? "dc-danger" : "dc-cyan";
    const counterHtml = `
      <div class="data-counter cols-2">
        <div class="dc-cell"><span class="dc-label">純增效率</span><span class="dc-val dc-gold">${esc(c.coin || "詳見內文")}</span></div>
        <div class="dc-cell"><span class="dc-label">機械割</span><span class="dc-val dc-ok">${esc(c.payout || "詳見設定表")}</span></div>
        <div class="dc-cell"><span class="dc-label">代幣單價</span><span class="dc-val dc-cyan">${esc(c.coinPrice || "一般貸")}</span></div>
        <div class="dc-cell"><span class="dc-label">波動定位</span><span class="dc-val ${volTone}">${esc(c.volatility || "平衡")}</span></div>
      </div>
    `;

    const fav = isFav(found.id);
    detailHero.innerHTML = `
      <div class="detail-hero-bg" aria-hidden="true"></div>
      <div class="detail-hero-inner">
        <div class="dh-top-row">
          <div class="dh-title">${esc(found.title)}</div>
          <button id="detailFavBtn" class="detail-fav-btn${fav ? " is-fav" : ""}" aria-pressed="${fav}">${ico(fav ? "starSolid" : "star", "ico-sm", "gold")}<span>${fav ? "已訂選" : "訂選"}</span></button>
        </div>
        ${found.jpTitle ? `<div class="dh-jp">${esc(found.jpTitle)}</div>` : ""}
        ${heroMeta.length ? `<div class="dh-meta">${heroMeta.join("")}</div>` : ""}
        ${counterHtml}
      </div>
    `;
    const detailFavBtn = document.getElementById("detailFavBtn");
    if (detailFavBtn) {
      detailFavBtn.addEventListener("click", () => {
        const nowFav = toggleFav(found.id);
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

  backBtn.addEventListener("click", goHome);
  globalSearch.addEventListener("input", renderHome);
  clearGlobalSearch.addEventListener("click", () => {
    globalSearch.value = "";
    renderHome();
  });
  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      homeFilter = chip.dataset.filter;
      filterChips.forEach((c) => c.classList.toggle("active", c === chip));
      renderHome();
    });
  });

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
      openGuide(id);
      if (tab && ["overview", "flow", "ceiling", "cues", "specs"].includes(tab)) {
        activeTab = tab;
        renderTab();
      }
      return;
    }
    renderHome();
  }

  checkHash();
})();

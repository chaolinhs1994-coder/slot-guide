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
  const heroUpdatedDate = document.getElementById("heroUpdatedDate");

  const globalSearch = document.getElementById("globalSearch");
  const clearGlobalSearch = document.getElementById("clearGlobalSearch");
  const filterChips = Array.from(document.querySelectorAll(".filter-chip"));
  const machineCount = document.getElementById("machineCount");
  const machineGrid = document.getElementById("machineGrid");
  const scrollTopBtn = document.getElementById("scrollTopBtn");

  const detailHero = document.getElementById("detailHero");
  const tabBtns = Array.from(document.querySelectorAll(".tab-btn"));
  const jumpPills = document.getElementById("jumpPills");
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
  let revealObserver = null;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 頂部導覽與分頁按鈕注入統一金屬金 SVG 圖示
  if (brandIconHost) {
    brandIconHost.innerHTML = ico("crown", "ico-lg", "gold");
  }
  const TAB_ICON_MAP = {
    overview: ["bolt", "速查總覽"],
    flow: ["map", "流程圖"],
    ceiling: ["target", "天井棄台"],
    cues: ["trophy", "關鍵示唆"],
    specs: ["gauge", "打法設定"],
  };
  tabBtns.forEach((btn) => {
    const spec = TAB_ICON_MAP[btn.dataset.tab];
    if (spec) {
      btn.innerHTML = `${ico(spec[0], "ico-sm", "gold")}<span>${spec[1]}</span>`;
    }
  });

  // 首頁 Hero 儀表資訊初始化
  if (heroMachineCount) heroMachineCount.textContent = `${guides.length} 台`;
  if (heroUpdatedDate) heroUpdatedDate.textContent = DATA.generatedAt || "--";

  // 深淺色主題初始化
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

  // 安全強化斯洛關鍵數字（僅作用於純文字節點，避開 HTML 標籤與 a/code/mark 內部）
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
        // 先標記機率 1/xxx（電光藍）
        let t = tok.replace(
          /(^|[\s(（【：:｜~～→・\/])(1\/\d+(?:\.\d+)?)/g,
          '$1<span class="num-data num-prob">$2</span>'
        );
        // 再標記 G 數 / 枚數 / 機械割 % / pt / 連 / 回 / 円（柔和金）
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

  function renderGlowDivider() {
    return `<div class="glow-divider" aria-hidden="true"><span class="glow-line"></span><span class="glow-node">${ico("spark", "ico-sm", "gold")}</span><span class="glow-line"></span></div>`;
  }

  function renderVisualBreather(imgPath, kicker, title, sub, iconName = "trophy") {
    return `
      <figure class="visual-breather">
        <img class="vb-img" src="./${esc(imgPath)}" alt="${esc(title)}" loading="lazy">
        <div class="vb-scrim" aria-hidden="true"></div>
        <figcaption class="vb-content">
          <span class="vb-kicker">${ico(iconName, "ico-sm", "gold")}<span>${esc(kicker)}</span></span>
          <div class="vb-title">${esc(title)}</div>
          <div class="vb-sub">${esc(sub)}</div>
        </figcaption>
      </figure>
    `;
  }

  function renderHome() {
    const q = globalSearch.value.trim();
    clearGlobalSearch.classList.toggle("hidden", !q);
    const ql = q.toLowerCase();

    let matched = guides.filter((g) => {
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

    matched = matched.slice().sort((a, b) => {
      const oa = a.order || 0;
      const ob = b.order || 0;
      return homeFilter === "readme" ? oa - ob : ob - oa;
    });

    machineCount.textContent = q
      ? `找到 ${matched.length} 台符合「${q}」的機台`
      : `顯示 ${matched.length} / 共 ${guides.length} 台機台（支援離線瀏覽與流程圖放大）`;

    if (!matched.length) {
      machineGrid.innerHTML = `<div class="sec-block">找不到符合「${esc(q)}」的攻略，試試看切換上方篩選或改搜機台簡稱（如 罪惡王冠、哥吉拉、惡魔獵人）。</div>`;
      updateReadProgress();
      return;
    }

    machineGrid.innerHTML = matched
      .map((g) => {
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
          <article class="machine-card" data-id="${esc(g.id)}">
            <div class="mc-head">
              <div class="mc-title">${esc(g.title)}</div>
              <span class="badge ${volCls}">${esc(g.card.volatility)}</span>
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

    machineGrid.querySelectorAll(".machine-card").forEach((el) => {
      el.addEventListener("click", () => openGuide(el.dataset.id, q));
    });
    updateReadProgress();
  }

  function resolveCalloutMeta(b) {
    if (b.kind === "pos") {
      return { cls: "pos", icon: ico("trophy", "ico-sm", "gold"), label: "狙擊勝利點・核心定位" };
    }
    if (b.kind === "warn") {
      return { cls: "warn", icon: ico("alert", "ico-sm", "danger"), label: "停手注意・防坑提醒" };
    }
    if (/激熱|設定\s*6|確定|濃厚|完走|必看|必做/.test(b.text || "")) {
      return { cls: "hot", icon: ico("flame", "ico-sm", "danger"), label: "激熱演出與判定提示" };
    }
    return { cls: "note", icon: ico("spark", "ico-sm", "info"), label: "實戰重點補充" };
  }

  function renderBlock(b, filterTerm) {
    if (b.type === "h3") {
      return `<h3 class="h3-title">${formatInline(b.text, filterTerm)}</h3>`;
    }
    if (b.type === "callout") {
      const meta = resolveCalloutMeta(b);
      return `
        <div class="callout ${meta.cls}">
          <div class="callout-head">${meta.icon}<span>${meta.label}</span></div>
          <div>${formatInline(b.text, filterTerm)}</div>
        </div>`;
    }
    if (b.type === "p") {
      return `<p class="body-p">${formatInline(b.text, filterTerm)}</p>`;
    }
    if (b.type === "code") {
      return `<pre class="ascii-flow"><code>${esc(b.text)}</code></pre>`;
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
      const wide = b.headers.length >= 4;
      const hintHtml = `<div class="tbl-hint">${wide ? "↔ 左右滑動查看完整數據（首欄固定）" : "↔ 若表格較寬可左右滑動"}</div>`;
      const stickyCls = wide ? " sticky-first" : "";
      return `
        <div class="tbl-shell">
          ${hintHtml}
          <div class="tbl-wrap-outer">
            <div class="tbl-wrap">
              <table class="data-tbl${stickyCls}">
                <thead><tr>${b.headers.map((h) => `<th>${formatInline(h, filterTerm)}</th>`).join("")}</tr></thead>
                <tbody>${rows
                  .map((r) => `<tr>${r.map((c) => `<td>${formatInline(c, filterTerm)}</td>`).join("")}</tr>`)
                  .join("")}</tbody>
              </table>
            </div>
          </div>
        </div>`;
    }
    return "";
  }

  function shortJumpLabel(text) {
    const clean = String(text || "")
      .replace(/（[^）]*）/g, "")
      .replace(/\([^)]*\)/g, "")
      .replace(/[⚡🔍🎯📊⚠️📚]/g, "")
      .trim();
    return clean.length > 11 ? clean.slice(0, 10) + "…" : clean;
  }

  // 依 h3 分組並轉換為折疊面板（Accordion），回傳 HTML 與快跳膠囊錨點
  function renderAccordionGroups(blocks, filterTerm, defaultOpenCount, jumpCollector) {
    const introParts = [];
    const groups = [];
    let currentGroup = null;

    for (const b of blocks) {
      if (b.type === "h3") {
        currentGroup = { title: b.text, items: [] };
        groups.push(currentGroup);
      } else if (currentGroup) {
        currentGroup.items.push(b);
      } else {
        introParts.push(b);
      }
    }

    let out = introParts.map((b) => renderBlock(b, filterTerm)).join("");

    groups.forEach((grp, idx) => {
      const innerHtml = grp.items
        .map((item) => renderBlock(item, filterTerm))
        .filter(Boolean)
        .join("");

      if (!innerHtml) return;
      if (filterTerm && !innerHtml.includes("hl-search") && !grp.title.toLowerCase().includes(filterTerm.toLowerCase())) {
        return;
      }

      const jumpId = `sec-jump-${jumpCollector.length}`;
      jumpCollector.push({ id: jumpId, label: shortJumpLabel(grp.title) });

      const hasTbl = grp.items.some((it) => it.type === "table");
      const forceOpen = Boolean(filterTerm) || idx < defaultOpenCount;
      const badgeLabel = hasTbl ? "數據表" : `${grp.items.length} 項`;

      out += `
        <details class="acc-card" id="${jumpId}"${forceOpen ? " open" : ""}>
          <summary class="acc-sum">
            <span class="acc-sum-main">
              <span class="acc-bar" aria-hidden="true"></span>
              <span class="acc-title">${formatInline(grp.title, filterTerm)}</span>
            </span>
            <span class="acc-right">
              <span class="acc-pill">${badgeLabel}</span>
              <span class="acc-chev">${ico("chevron", "ico-sm", "gold")}</span>
            </span>
          </summary>
          <div class="acc-body">${innerHtml}</div>
        </details>
      `;
    });

    return out;
  }

  function renderSectionCard(opts) {
    const {
      title,
      iconName = "bolt",
      tone = "gold",
      blocks,
      extraClass = "",
      filterTerm = "",
      defaultOpenCount = 99,
      jumpCollector = [],
      collapsibleWhole = false,
    } = opts;

    if (!blocks || !blocks.length) return "";
    const inner = renderAccordionGroups(blocks, filterTerm, defaultOpenCount, jumpCollector);
    if (!inner.trim()) {
      return filterTerm
        ? `<div class="sec-block"><div class="callout note">在「關鍵示唆」中找不到符合「${esc(filterTerm)}」的項目。</div></div>`
        : "";
    }

    if (collapsibleWhole) {
      return `
        <details class="sec-acc ${extraClass}">
          <summary class="sec-acc-summary">
            <span class="sec-acc-head">${ico(iconName, "ico-sm", tone)}<span>${esc(title)}</span></span>
            <span class="acc-right">
              <span class="acc-pill">點擊展開</span>
              <span class="acc-chev">${ico("chevron", "ico-sm", "gold")}</span>
            </span>
          </summary>
          <div>${inner}</div>
        </details>
      `;
    }

    const cardId = `sec-card-${jumpCollector.length}`;
    if (!blocks.some((b) => b.type === "h3")) {
      jumpCollector.push({ id: cardId, label: shortJumpLabel(title) });
    }
    return `
      <section class="sec-block ${extraClass}" id="${cardId}">
        <div class="sec-title">${ico(iconName, "ico-lg", tone)}<span>${esc(title)}</span></div>
        ${inner}
      </section>
    `;
  }

  function bindInteractiveEnhancements() {
    // 1. 表格捲動至底偵測（控制右緣漸層提示淡出）
    tabContent.querySelectorAll(".tbl-wrap").forEach((wrap) => {
      const outer = wrap.closest(".tbl-wrap-outer");
      if (!outer) return;
      const syncFade = () => {
        const atEnd = wrap.scrollWidth <= wrap.clientWidth + 3 || wrap.scrollLeft + wrap.clientWidth >= wrap.scrollWidth - 4;
        outer.classList.toggle("is-end", atEnd);
      };
      syncFade();
      wrap.addEventListener("scroll", syncFade, { passive: true });
    });

    // 2. 輕量卡片進場淡入
    if (revealObserver) revealObserver.disconnect();
    const targets = Array.from(tabContent.querySelectorAll(".sec-block, .flow-card, .visual-breather"));
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.remove("reveal-ready"));
      return;
    }
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            revealObserver.unobserve(en.target);
          }
        });
      },
      { threshold: 0.04 }
    );
    targets.forEach((el) => {
      el.classList.add("reveal-ready");
      revealObserver.observe(el);
    });
  }

  function renderJumpPills(jumps) {
    if (!jumpPills) return;
    if (!jumps || jumps.length < 2 || activeTab === "flow") {
      jumpPills.classList.add("hidden");
      jumpPills.innerHTML = "";
      return;
    }
    jumpPills.classList.remove("hidden");
    jumpPills.innerHTML = jumps
      .map((j, idx) => `<button class="jump-pill${idx === 0 ? " active" : ""}" data-target="${esc(j.id)}">${esc(j.label)}</button>`)
      .join("");

    jumpPills.querySelectorAll(".jump-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        jumpPills.querySelectorAll(".jump-pill").forEach((b) => b.classList.toggle("active", b === btn));
        const target = document.getElementById(btn.dataset.target);
        if (!target) return;
        if (target.tagName === "DETAILS") target.open = true;
        target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      });
    });
  }

  function renderTab() {
    if (!activeGuide) return;
    const g = activeGuide;
    const s = g.sections || {};
    const isCueTab = activeTab === "cues";
    cueFilterBar.classList.toggle("hidden", !isCueTab);
    tabBtns.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === activeTab));

    const jumps = [];
    let html = "";

    if (activeTab === "overview") {
      html += renderSectionCard({
        title: "速查與玩法總覽",
        iconName: "bolt",
        tone: "gold",
        blocks: s.overview?.blocks,
        extraClass: "rainbow-frame",
        defaultOpenCount: 99,
        jumpCollector: jumps,
      });
      html += renderVisualBreather(
        "assets/accent-victory.jpg",
        "VIP STRATEGY BRIEF",
        "實戰重點與完走勝利脈絡",
        "先掌握純增、天井區間與不可棄台條件再上座",
        "trophy"
      );
      if (s.traps?.blocks?.length) {
        html += renderGlowDivider();
        html += renderSectionCard({
          title: "新手常見陷阱（進場前必看）",
          iconName: "alert",
          tone: "danger",
          blocks: s.traps.blocks,
          extraClass: "danger-zone",
          defaultOpenCount: 99,
          jumpCollector: jumps,
        });
      }
      if (s.sources?.blocks?.length) {
        html += renderSectionCard({
          title: "資料來源與更新紀錄",
          iconName: "book",
          tone: "info",
          blocks: s.sources.blocks,
          defaultOpenCount: 99,
          jumpCollector: [],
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
              <span class="flow-hint">點擊可放大縮放</span>
            </div>
            <img class="flow-img" src="./${esc(imgs[k].path)}" alt="${esc(imgs[k].alt)}" data-title="${esc(label)}">
          </div>`
        )
        .join("");
    } else if (activeTab === "ceiling") {
      html += renderVisualBreather(
        "assets/accent-blaze.svg",
        "CEILING & RESET TARGETING",
        "天井狙擊・棄台與朝一重置判別",
        "已區分日本等價基準與台灣實戰保守進場時機",
        "target"
      );
      html += renderSectionCard({
        title: "天井・進場・棄台・朝一重置",
        iconName: "target",
        tone: "gold",
        blocks: s.ceiling?.blocks,
        defaultOpenCount: 99,
        jumpCollector: jumps,
      });
    } else if (activeTab === "cues") {
      const term = cueSearch.value.trim();
      clearCueSearch.classList.toggle("hidden", !term);
      if (!term) {
        html += renderVisualBreather(
          "assets/accent-blaze.svg",
          "HOT SIGNALS & MODE TELLS",
          "關鍵示唆演出總整理",
          "前兩區預設展開，其餘子分類可點擊展開或用上方搜尋快篩",
          "flame"
        );
      }
      html += renderSectionCard({
        title: "特殊示唆演出總整理（決定追不追）",
        iconName: "trophy",
        tone: "gold",
        blocks: s.cues?.blocks,
        filterTerm: term,
        defaultOpenCount: 2,
        jumpCollector: jumps,
      });
    } else if (activeTab === "specs") {
      html += renderVisualBreather(
        "assets/accent-reel.jpg",
        "REEL PLAY & SETTING SPEC",
        "轉輪打法・小役確率・設定判別",
        "包含基本瞄押、小役機率表與高設定核心特徵（可點擊展開各表）",
        "gauge"
      );
      html += renderSectionCard({
        title: "轉輪打法、小役確率與機制",
        iconName: "seven",
        tone: "gold",
        blocks: s.play?.blocks,
        defaultOpenCount: 2,
        jumpCollector: jumps,
      });
      if (s.specs?.blocks?.length) {
        html += renderGlowDivider();
        html += renderSectionCard({
          title: "完整規格與設定判別",
          iconName: "gauge",
          tone: "info",
          blocks: s.specs.blocks,
          defaultOpenCount: 2,
          jumpCollector: jumps,
        });
      }
    }

    tabContent.innerHTML = html || `<div class="sec-block">此分頁暫無資料</div>`;
    renderJumpPills(jumps);
    bindInteractiveEnhancements();

    tabContent.querySelectorAll(".flow-img").forEach((img) => {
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
      <div class="data-counter cols-4">
        <div class="dc-cell"><span class="dc-label">純增效率</span><span class="dc-val dc-gold">${esc(c.coin || "詳見內文")}</span></div>
        <div class="dc-cell"><span class="dc-label">機械割</span><span class="dc-val dc-ok">${esc(c.payout || "詳見設定表")}</span></div>
        <div class="dc-cell"><span class="dc-label">代幣單價</span><span class="dc-val dc-cyan">${esc(c.coinPrice || "一般貸")}</span></div>
        <div class="dc-cell"><span class="dc-label">波動定位</span><span class="dc-val ${volTone}">${esc(c.volatility || "平衡")}</span></div>
      </div>
    `;

    detailHero.innerHTML = `
      <div class="detail-hero-bg" aria-hidden="true"></div>
      <div class="detail-hero-inner">
        <div class="dh-title">${esc(found.title)}</div>
        ${found.jpTitle ? `<div class="dh-jp">${esc(found.jpTitle)}</div>` : ""}
        ${heroMeta.length ? `<div class="dh-meta">${heroMeta.join("")}</div>` : ""}
        ${counterHtml}
      </div>
    `;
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

  // 註冊離線 Service Worker（僅於 http/https 網站模式啟用）
  if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  // 支援 Hash 深連結（例：#id=罪惡王冠2&tab=cues）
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

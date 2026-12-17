(function () {
  const DATA = window.SLOT_GUIDES || { guides: [] };
  const guides = DATA.guides || [];

  const homeView = document.getElementById("homeView");
  const detailView = document.getElementById("detailView");
  const backBtn = document.getElementById("backBtn");
  const themeBtn = document.getElementById("themeBtn");
  const topbarTitle = document.getElementById("topbarTitle");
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

  function formatInline(raw, highlightTerm) {
    let s = esc(raw);
    // 還原表格與條列內的 <br> 換行標籤
    s = s.replace(/&lt;br\s*\/?&gt;/gi, "<br>");
    // 連結 [text](url)
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
      if (url.startsWith("http://") || url.startsWith("https://")) {
        return `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
      }
      return label;
    });
    // 行內 code、粗體與斜體備註
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*(?!\s)([^*\n]+?)(?<!\s)\*/g, '<em class="inline-note">$1</em>');
    // 實戰關鍵詞自動上色
    s = s.replace(/(設定\s*6\s*濃厚|設定\s*6\s*確定|天國濃厚|天國模式濃厚|絕不棄台|不可離席|必進本前兆|100%\s*保底)/g, '<span class="hl-ok">$1</span>');
    s = s.replace(/(❌|不可棄台|絕對不要走|切勿|違規)/g, '<span class="hl-danger">$1</span>');
    if (highlightTerm) {
      const safeTerm = highlightTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      s = s.replace(new RegExp(`(${safeTerm})`, "gi"), '<mark class="hl-search">$1</mark>');
    }
    return s;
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
      machineGrid.innerHTML = `<div class="sec-block">找不到符合「${esc(q)}」的攻略，試試看切換上方篩選或改搜機台簡稱（如 哥吉拉、惡魔獵人、錢形）。</div>`;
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
  }

  function renderBlock(b, filterTerm) {
    if (b.type === "h3") {
      return `<h3 class="h3-title">${formatInline(b.text, filterTerm)}</h3>`;
    }
    if (b.type === "callout") {
      return `<div class="callout ${esc(b.kind)}">${formatInline(b.text, filterTerm)}</div>`;
    }
    if (b.type === "p") {
      return `<p class="body-p">${formatInline(b.text, filterTerm)}</p>`;
    }
    if (b.type === "list") {
      const items = b.items
        .filter((it) => {
          if (!filterTerm) return true;
          const all = it.text + " " + (it.sub || []).join(" ");
          return all.toLowerCase().includes(filterTerm.toLowerCase());
        })
        .map((it, idx) => {
          const prefix = b.ordered ? `<strong>${idx + 1}.</strong> ` : "";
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
      // 2 欄表格轉為手機好讀的鍵值卡片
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
      // 3 欄以上保留橫向可滑動表格（5 欄以上凍結左欄並提示滑動）
      const wide = b.headers.length >= 5;
      const hintHtml = wide ? `<div class="tbl-hint">↔ 左右滑動查看完整表格（首欄固定）</div>` : "";
      const stickyCls = wide ? " sticky-first" : "";
      return `
        <div class="tbl-shell">
          ${hintHtml}
          <div class="tbl-wrap">
            <table class="data-tbl${stickyCls}">
              <thead><tr>${b.headers.map((h) => `<th>${formatInline(h, filterTerm)}</th>`).join("")}</tr></thead>
              <tbody>${rows
                .map((r) => `<tr>${r.map((c) => `<td>${formatInline(c, filterTerm)}</td>`).join("")}</tr>`)
                .join("")}</tbody>
            </table>
          </div>
        </div>`;
    }
    return "";
  }

  function renderBlocksWithCueFilter(blocks, term) {
    if (!term) {
      return blocks.map((b) => renderBlock(b, "")).join("");
    }
    // 分群並只保留有命中關鍵字的區段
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
    return html || `<div class="callout note">在「關鍵示唆」中找不到符合「${esc(term)}」的項目。</div>`;
  }

  function renderSectionCard(title, blocks, extraClass = "", filterTerm = "") {
    if (!blocks || !blocks.length) return "";
    const inner = filterTerm
      ? renderBlocksWithCueFilter(blocks, filterTerm)
      : blocks.map((b) => renderBlock(b, "")).join("");
    return `<div class="sec-block ${extraClass}"><div class="sec-title">${esc(title)}</div>${inner}</div>`;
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
      html += renderSectionCard("⚡ 速查與玩法總覽", s.overview?.blocks);
      html += renderSectionCard("⚠️ 新手常見陷阱（進場前必看）", s.traps?.blocks, "danger-zone");
      html += renderSectionCard("📚 資料來源與更新紀錄", s.sources?.blocks);
    } else if (activeTab === "flow") {
      const imgs = g.images || {};
      const order = [
        ["real_zh", "📱 實機畫面流程圖（繁體中文翻譯版）"],
        ["real_zh_at", "📱 AT 實機畫面流程圖（繁體中文翻譯版）"],
        ["custom", "🗺️ 重點玩法遊戲流程圖（繁中整理版）"],
        ["real_jp", "🇯🇵 日文原版實機流程圖（對照用）"],
        ["real_jp_at", "🇯🇵 日文原版 AT 流程圖（對照用）"],
      ];
      html = order
        .filter(([k]) => imgs[k])
        .map(
          ([k, label]) => `
          <div class="flow-card">
            <div class="flow-head">
              <span class="flow-title">${label}</span>
              <span class="flow-hint">點擊可放大檢視</span>
            </div>
            <img class="flow-img" src="./${esc(imgs[k].path)}" alt="${esc(imgs[k].alt)}" data-title="${esc(label)}">
          </div>`
        )
        .join("");
    } else if (activeTab === "ceiling") {
      html += renderSectionCard("🎯 天井・進場・棄台・朝一重置", s.ceiling?.blocks);
    } else if (activeTab === "cues") {
      const term = cueSearch.value.trim();
      clearCueSearch.classList.toggle("hidden", !term);
      html += renderSectionCard("🔍 特殊示唆演出總整理（決定追不追）", s.cues?.blocks, "", term);
    } else if (activeTab === "specs") {
      html += renderSectionCard("🎰 轉輪打法、小役確率與機制", s.play?.blocks);
      html += renderSectionCard("📊 完整規格與設定判別", s.specs?.blocks);
    }

    tabContent.innerHTML = html || `<div class="sec-block">此分頁暫無資料</div>`;
    tabContent.querySelectorAll(".flow-img").forEach((img) => {
      img.addEventListener("click", () => openLightbox(img.src, img.dataset.title));
    });
  }

  function openGuide(id, initialSearch = "") {
    const found = guides.find((x) => x.id === id);
    if (!found) return;
    activeGuide = found;
    activeTab = "overview";
    cueSearch.value = "";

    // 若使用者從首頁搜到示唆詞，直接跳到關鍵示唆或保持速查提示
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
    topbarTitle.textContent = found.title;

    const heroMeta = [];
    if (found.meta?.maker) heroMeta.push(`<span>🏭 ${esc(found.meta.maker)}</span>`);
    if (found.meta?.intro) heroMeta.push(`<span>📅 ${esc(found.meta.intro)}</span>`);
    if (found.meta?.alias) heroMeta.push(`<span>💬 ${esc(found.meta.alias)}</span>`);
    if (found.meta?.updated) heroMeta.push(`<span>🔄 更新 ${esc(found.meta.updated)}</span>`);

    detailHero.innerHTML = `
      <div class="dh-title">${esc(found.title)}</div>
      ${found.jpTitle ? `<div class="dh-jp">${esc(found.jpTitle)}</div>` : ""}
      ${heroMeta.length ? `<div class="dh-meta">${heroMeta.join("")}</div>` : ""}
    `;
    renderTab();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function goHome() {
    activeGuide = null;
    detailView.classList.add("hidden");
    homeView.classList.remove("hidden");
    backBtn.classList.add("hidden");
    topbarTitle.textContent = "🎰 斯洛對策手冊";
    window.scrollTo({ top: 0, behavior: "instant" });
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
  window.addEventListener("scroll", () => {
    scrollTopBtn.classList.toggle("hidden", window.scrollY < 320);
  }, { passive: true });
  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab;
      renderTab();
      window.scrollTo({ top: 0, behavior: "instant" });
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

  // 支援 Hash 深連結（例：#id=東京復仇者&tab=cues）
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

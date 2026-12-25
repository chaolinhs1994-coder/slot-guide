(function () {
  // 統一線條風格（1.75px 圓角筆觸）與金屬金／赤紅／電光藍／翡翠綠漸層向量圖示工廠
  const SHAPES = {
    crown:
      '<path d="M3.5 18.5h17M4.5 15.5l-1.5-8 5 3.5L12 4.5l4 6.5 5-3.5-1.5 8z"/><circle cx="12" cy="3.5" r="0.8" fill="url(#slotGoldGrad)" stroke="none"/>',
    seven:
      '<rect x="3" y="4" width="18" height="16" rx="3.2"/><path d="M6.8 8.8h2.6l-1.6 6.4M10.8 8.8h2.6l-1.6 6.4M14.8 8.8h2.6l-1.6 6.4"/>',
    bolt:
      '<path d="M13 2.8L5.5 13.2h5.8L10.4 21.2 18.5 10.6h-5.8z"/>',
    map:
      '<path d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2zM9 4.5v13M15 6.5v13"/>',
    target:
      '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 2.2v2.4M12 19.4v2.4M2.2 12h2.4M19.4 12h2.4"/>',
    trophy:
      '<path d="M7 4.5h10v4.8a5 5 0 0 1-10 0z"/><path d="M7 6.5H4.2a1.8 1.8 0 0 0-1.7 2c.3 2.1 1.8 3.6 4.5 4M17 6.5h2.8a1.8 1.8 0 0 1 1.7 2c-.3 2.1-1.8 3.6-4.5 4"/><path d="M12 14.3v4.2M8.5 19.5h7"/>',
    flame:
      '<path d="M12.4 2.8c.4 3.4-2.6 5.2-2.6 8.1 0 1.4 1 2.4 2.2 2.4 1.6 0 2.5-1.4 2.3-3.1 2.4 1.7 3.7 4 3.7 6.2a6 6 0 1 1-12 0c0-3.8 2.8-6.4 6.4-13.6z"/>',
    alert:
      '<path d="M12 3.4L2.8 19.5h18.4z"/><path d="M12 9.5v4.8"/><circle cx="12" cy="16.8" r="0.85" fill="url(#slotCrimsonGrad)" stroke="none"/>',
    gauge:
      '<path d="M4.2 17.5a8.5 8.5 0 1 1 15.6 0"/><path d="M12 13l4-4"/><circle cx="12" cy="13.5" r="1.4"/><path d="M7.2 17.5h9.6"/>',
    coin:
      '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.8" stroke-dasharray="2.5 2"/><path d="M12 9.3v5.4M10.4 10.6h3.2"/>',
    book:
      '<path d="M4.5 5.2A2.5 2.5 0 0 1 7 3.5h12.5v15H7a2.5 2.5 0 0 0-2.5 2z"/><path d="M4.5 5.2v14.3a2 2 0 0 0 2 2h13M9 7.8h6.8M9 11.4h5"/>',
    chevron:
      '<path d="M6.5 9.5l5.5 5.2 5.5-5.2"/>',
    star:
      '<path d="M12 3.2l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.4l-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z"/>',
    starSolid:
      '<path fill="url(#slotGoldGrad)" d="M12 3.2l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.4l-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z"/>',
    spark:
      '<path d="M12 3l1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9z"/>',
    sunrise:
      '<path d="M12 3v3M5.2 7.5l2 2M18.8 7.5l-2 2M3.5 16h17M7.5 16a4.5 4.5 0 0 1 9 0M5 19.5h14"/>',
    scale:
      '<path d="M12 3.5v17M7 20.5h10M4.5 8h15M6.5 8l-2.5 5.5a2.6 2.6 0 0 0 5 0zM17.5 8l-2.5 5.5a2.6 2.6 0 0 0 5 0z"/>',
    zap:
      '<path d="M4 13h5l-1 8 11-11h-5l1-7z"/>',
    sliders:
      '<path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="17" r="2"/>',
    fx:
      '<path d="M12 2.8l1.6 4.7 4.7 1.6-4.7 1.6L12 15.4l-1.6-4.7-4.7-1.6 4.7-1.6zM18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    stop:
      '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 8.5l7 7"/>',
    gamepad:
      '<rect x="2.5" y="6.5" width="19" height="11" rx="4.5"/><path d="M6.8 12h4M8.8 10v4"/><circle cx="15.2" cy="11" r="0.9" fill="url(#slotCrimsonGrad)" stroke="none"/><circle cx="17.8" cy="13" r="0.9" fill="url(#slotGoldGrad)" stroke="none"/>',
    bell:
      '<path d="M6.5 9.5a5.5 5.5 0 0 1 11 0v4.2l1.8 2.8H4.7l1.8-2.8z"/><path d="M10 19a2 2 0 0 0 4 0"/>'
  };

  function icon(name, cls = "", tone = "gold") {
    const body = SHAPES[name] || SHAPES.spark;
    const strokeRef =
      tone === "danger"
        ? "url(#slotCrimsonGrad)"
        : tone === "info"
        ? "url(#slotCyanGrad)"
        : tone === "ok"
        ? "url(#slotEmeraldGrad)"
        : "url(#slotGoldGrad)";
    const extraCls = cls ? " " + cls : "";
    return `<svg class="svg-ico ico-${name}${extraCls}" viewBox="0 0 24 24" fill="none" stroke="${strokeRef}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  window.SLOT_ICONS = { icon };
})();

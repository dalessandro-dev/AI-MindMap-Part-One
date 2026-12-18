(function () {
  'use strict';

  const LANG_STORAGE_KEY = 'mindmap-lang';

  function loadInitialLang() {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && I18N[saved]) return saved;
    } catch (_) {
    }
    return 'en';
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch (_) {
    }
  }

  const viewport = document.getElementById('viewport');
  const world = document.getElementById('world');
  const connectorsSvg = document.getElementById('connectors');
  const nodesLayer = document.getElementById('nodes-layer');
  const zoomLevelEl = document.getElementById('zoom-level');
  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');
  const btnExpandAll = document.getElementById('btn-expand-all');
  const btnCollapseAll = document.getElementById('btn-collapse-all');
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomOut = document.getElementById('btn-zoom-out');
  const btnFit = document.getElementById('btn-fit');
  const btnLang = document.getElementById('btn-lang');
  const headerTitleEl = document.querySelector('.header-title span:last-child');
  const headerSubtitleEl = document.querySelector('.header-subtitle');
  const footerHintEl = document.querySelector('.footer-hint');
  const detailToast = document.getElementById('detail-toast');
  const toastBranch = document.getElementById('toast-branch');
  const toastText = document.getElementById('toast-text');
  const toastClose = document.getElementById('toast-close');

  const state = {
    lang: loadInitialLang(),
    scale: 1,
    tx: 0,
    ty: 0,
    collapsed: new Set(),
    searchQuery: '',
    isDragging: false,
    dragMoved: false,
    lastX: 0,
    lastY: 0,
    pinchDist: null,
    pinchScale: 1
  };

  const nodeEls = new Map();
  const edgeEls = [];
  let bounds = { minX: -700, maxX: 700, minY: -400, maxY: 400 };
  let toastTimer = null;

  const BRANCH_X_OFFSET = 300;
  const LEAF_X_OFFSET = 315;
  const LEAF_GAP_Y = 12;
  const BRANCH_GAP_Y = 40;
  const COLLAPSED_BRANCH_HEIGHT = 68;

  function getLocale() {
    return I18N[state.lang] || I18N.en;
  }

  function applyUILanguage() {
    const t = getLocale();
    document.documentElement.lang = state.lang;
    document.title = t.pageTitle;
    if (headerTitleEl) headerTitleEl.textContent = t.headerTitle;
    if (headerSubtitleEl) headerSubtitleEl.textContent = t.headerSubtitle;
    searchInput.placeholder = t.searchPlaceholder;
    searchClear.title = t.searchClearTitle;
    searchClear.setAttribute('aria-label', t.searchClearTitle);
    btnExpandAll.textContent = t.expandAll;
    btnExpandAll.title = t.expandAllTitle;
    btnCollapseAll.textContent = t.collapseAll;
    btnCollapseAll.title = t.collapseAllTitle;
    btnZoomOut.title = t.zoomOutTitle;
    btnZoomOut.setAttribute('aria-label', t.zoomOutTitle);
    btnZoomIn.title = t.zoomInTitle;
    btnZoomIn.setAttribute('aria-label', t.zoomInTitle);
    btnFit.textContent = t.fitView;
    btnFit.title = t.fitViewTitle;
    btnLang.textContent = t.langButton;
    btnLang.title = t.langButtonTitle;
    if (footerHintEl) footerHintEl.textContent = t.footerHint;
  }

  function buildDOM() {
    const t = getLocale();
    const mindMap = t.mindMap;

    nodesLayer.innerHTML = '';
    connectorsSvg.innerHTML = '';
    nodeEls.clear();
    edgeEls.length = 0;

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    mindMap.branches.forEach(branch => {
      const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
      filter.setAttribute('id', `glow-${branch.id}`);
      filter.setAttribute('x', '-30%');
      filter.setAttribute('y', '-30%');
      filter.setAttribute('width', '160%');
      filter.setAttribute('height', '160%');

      const blur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
      blur.setAttribute('stdDeviation', '3');
      blur.setAttribute('result', 'coloredBlur');

      const merge = document.createElementNS('http://www.w3.org/2000/svg', 'feMerge');
      const m1 = document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode');
      m1.setAttribute('in', 'coloredBlur');
      const m2 = document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode');
      m2.setAttribute('in', 'SourceGraphic');
      merge.appendChild(m1);
      merge.appendChild(m2);

      filter.appendChild(blur);
      filter.appendChild(merge);
      defs.appendChild(filter);
    });
    connectorsSvg.appendChild(defs);

    const rootEl = document.createElement('div');
    rootEl.className = 'node node-root';
    rootEl.dataset.id = 'root';
    rootEl.innerHTML = `
      <div class="root-eyebrow">${mindMap.eyebrow}</div>
      <div class="root-title">${mindMap.title}</div>
    `;
    rootEl.addEventListener('click', (e) => {
      if (state.dragMoved) return;
      e.stopPropagation();
      pulseNode(rootEl);
      const locale = getLocale();
      showToast(locale.rootToastLabel, locale.rootToastBody, '#22d3ee');
    });
    nodesLayer.appendChild(rootEl);
    nodeEls.set('root', { el: rootEl, type: 'root', text: mindMap.title, branchId: 'root' });

    mindMap.branches.forEach(branch => {
      const branchEl = document.createElement('div');
      branchEl.className = 'node node-branch';
      branchEl.style.setProperty('--node-color', branch.color);
      branchEl.dataset.id = branch.id;
      branchEl.innerHTML = `
        <span class="branch-label">
          <span class="branch-dot"></span>
          <span>${branch.title}</span>
        </span>
        <span class="branch-toggle" aria-label="Toggle branch">&minus;</span>
      `;
      branchEl.addEventListener('click', (e) => {
        if (state.dragMoved) return;
        e.stopPropagation();
        toggleBranch(branch.id);
        pulseNode(branchEl);
        const locale = getLocale();
        const isCollapsed = state.collapsed.has(branch.id);
        showToast(branch.title, locale.branchToast(branch.title, isCollapsed, branch.children.length), branch.color);
      });
      nodesLayer.appendChild(branchEl);
      nodeEls.set(branch.id, { el: branchEl, type: 'branch', text: branch.title, branchId: branch.id, color: branch.color });

      const rootEdge = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      rootEdge.setAttribute('class', 'edge-path');
      rootEdge.setAttribute('stroke', branch.color);
      rootEdge.setAttribute('stroke-width', '2.4');
      rootEdge.setAttribute('stroke-opacity', '0.78');
      rootEdge.setAttribute('filter', `url(#glow-${branch.id})`);
      connectorsSvg.appendChild(rootEdge);
      edgeEls.push({ path: rootEdge, from: 'root', to: branch.id, branchId: branch.id, side: branch.side, isRootEdge: true });

      branch.children.forEach((childText, idx) => {
        const leafId = `${branch.id}-leaf-${idx}`;
        const isAnalogy = t.analogyPrefix.test(childText);
        const leafEl = document.createElement('div');
        leafEl.className = 'node node-leaf' + (isAnalogy ? ' is-analogy' : '');
        leafEl.style.setProperty('--node-color', branch.color);
        leafEl.dataset.id = leafId;

        if (isAnalogy) {
          const rest = childText.replace(t.analogyPrefix, '');
          leafEl.innerHTML = `<span class="analogy-tag">${t.analogyTag}</span>${rest}`;
        } else {
          leafEl.textContent = childText;
        }

        leafEl.addEventListener('click', (e) => {
          if (state.dragMoved) return;
          e.stopPropagation();
          pulseNode(leafEl);
          showToast(branch.title, childText, branch.color);
        });

        nodesLayer.appendChild(leafEl);
        nodeEls.set(leafId, { el: leafEl, type: 'leaf', text: childText, branchId: branch.id, color: branch.color });

        const leafEdge = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        leafEdge.setAttribute('class', 'edge-path');
        leafEdge.setAttribute('stroke', branch.color);
        leafEdge.setAttribute('stroke-width', '1.6');
        leafEdge.setAttribute('stroke-opacity', '0.52');
        connectorsSvg.appendChild(leafEdge);
        edgeEls.push({ path: leafEdge, from: branch.id, to: leafId, branchId: branch.id, side: branch.side, isRootEdge: false });
      });
    });
  }

  function layout() {
    const mindMap = getLocale().mindMap;
    const positions = new Map();
    const rootEntry = nodeEls.get('root');
    const rootW = rootEntry.el.offsetWidth || 260;
    const rootH = rootEntry.el.offsetHeight || 72;

    positions.set('root', { x: 0, y: 0, w: rootW, h: rootH });

    const layoutSide = (side) => {
      const branches = mindMap.branches.filter(b => b.side === side);
      const dir = side === 'right' ? 1 : -1;

      const blockHeights = branches.map(branch => {
        const isCollapsed = state.collapsed.has(branch.id);
        if (isCollapsed) return COLLAPSED_BRANCH_HEIGHT;

        let totalLeafH = 0;
        branch.children.forEach((_, idx) => {
          const leafEntry = nodeEls.get(`${branch.id}-leaf-${idx}`);
          totalLeafH += (leafEntry.el.offsetHeight || 42);
          if (idx < branch.children.length - 1) totalLeafH += LEAF_GAP_Y;
        });
        return Math.max(COLLAPSED_BRANCH_HEIGHT, totalLeafH);
      });

      const totalSideH = blockHeights.reduce((sum, h) => sum + h, 0) + BRANCH_GAP_Y * Math.max(0, branches.length - 1);
      let cursorY = -totalSideH / 2;

      branches.forEach((branch, bIdx) => {
        const isCollapsed = state.collapsed.has(branch.id);
        const blockH = blockHeights[bIdx];
        const branchY = cursorY + blockH / 2;
        const branchX = dir * BRANCH_X_OFFSET;

        const branchEntry = nodeEls.get(branch.id);
        const bw = branchEntry.el.offsetWidth || 230;
        const bh = branchEntry.el.offsetHeight || 48;

        branchEntry.el.style.left = `${branchX}px`;
        branchEntry.el.style.top = `${branchY}px`;
        const toggleEl = branchEntry.el.querySelector('.branch-toggle');
        if (toggleEl) {
          toggleEl.textContent = isCollapsed ? `+${branch.children.length}` : '−';
          toggleEl.style.width = isCollapsed ? 'auto' : '22px';
          toggleEl.style.padding = isCollapsed ? '0 6px' : '0';
          toggleEl.style.fontSize = isCollapsed ? '11px' : '13px';
        }

        positions.set(branch.id, { x: branchX, y: branchY, w: bw, h: bh });

        let leafCursorY = branchY - blockH / 2;
        branch.children.forEach((_, idx) => {
          const leafId = `${branch.id}-leaf-${idx}`;
          const leafEntry = nodeEls.get(leafId);
          const lw = leafEntry.el.offsetWidth || 258;
          const lh = leafEntry.el.offsetHeight || 42;

          if (isCollapsed) {
            leafEntry.el.classList.add('collapsed-leaf');
            leafEntry.el.style.left = `${branchX}px`;
            leafEntry.el.style.top = `${branchY}px`;
            positions.set(leafId, { x: branchX, y: branchY, w: 0, h: 0, hidden: true });
          } else {
            leafEntry.el.classList.remove('collapsed-leaf');
            const leafX = dir * (BRANCH_X_OFFSET + LEAF_X_OFFSET);
            const leafY = leafCursorY + lh / 2;
            leafEntry.el.style.left = `${leafX}px`;
            leafEntry.el.style.top = `${leafY}px`;
            positions.set(leafId, { x: leafX, y: leafY, w: lw, h: lh });
            leafCursorY += lh + LEAF_GAP_Y;
          }
        });

        cursorY += blockH + BRANCH_GAP_Y;
      });
    };

    rootEntry.el.style.left = '0px';
    rootEntry.el.style.top = '0px';

    layoutSide('right');
    layoutSide('left');

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    positions.forEach(p => {
      if (p.hidden) return;
      minX = Math.min(minX, p.x - p.w / 2);
      maxX = Math.max(maxX, p.x + p.w / 2);
      minY = Math.min(minY, p.y - p.h / 2);
      maxY = Math.max(maxY, p.y + p.h / 2);
    });
    bounds = { minX, maxX, minY, maxY };

    edgeEls.forEach(edge => {
      const fromP = positions.get(edge.from);
      const toP = positions.get(edge.to);
      if (!fromP || !toP || toP.hidden) {
        edge.path.style.opacity = '0';
        edge.path.setAttribute('d', '');
        return;
      }

      edge.path.style.opacity = '';
      const dir = edge.side === 'right' ? 1 : -1;
      const x1 = fromP.x + dir * (fromP.w / 2);
      const y1 = fromP.y;
      const x2 = toP.x - dir * (toP.w / 2);
      const y2 = toP.y;
      const cpOffset = Math.max(48, Math.abs(x2 - x1) * 0.5);

      const d = `M ${x1} ${y1} C ${x1 + dir * cpOffset} ${y1}, ${x2 - dir * cpOffset} ${y2}, ${x2} ${y2}`;
      edge.path.setAttribute('d', d);
    });

    applySearchFilter();
  }

  function toggleBranch(branchId) {
    if (state.collapsed.has(branchId)) {
      state.collapsed.delete(branchId);
    } else {
      state.collapsed.add(branchId);
    }
    layout();
  }

  function toggleLanguage() {
    state.lang = state.lang === 'en' ? 'pt-BR' : 'en';
    saveLang(state.lang);
    detailToast.classList.remove('visible');
    applyUILanguage();
    buildDOM();
    requestAnimationFrame(() => {
      layout();
      fitView();
    });
  }

  function applySearchFilter() {
    const q = state.searchQuery.trim().toLowerCase();
    searchClear.style.display = q ? 'block' : 'none';

    if (!q) {
      nodeEls.forEach(({ el }) => el.classList.remove('dimmed', 'matched'));
      edgeEls.forEach(({ path }) => path.classList.remove('dimmed', 'highlighted'));
      return;
    }

    const matchedBranches = new Set();
    const matchedNodes = new Set();

    nodeEls.forEach((entry, id) => {
      const isMatch = entry.text.toLowerCase().includes(q);
      if (isMatch) {
        matchedNodes.add(id);
        if (entry.branchId && entry.branchId !== 'root') {
          matchedBranches.add(entry.branchId);
        }
      }
    });

    nodeEls.forEach((entry, id) => {
      if (matchedNodes.has(id)) {
        entry.el.classList.add('matched');
        entry.el.classList.remove('dimmed');
      } else if (id === 'root' && matchedBranches.size > 0) {
        entry.el.classList.remove('dimmed', 'matched');
      } else if (entry.type === 'branch' && matchedBranches.has(id)) {
        entry.el.classList.remove('dimmed', 'matched');
      } else {
        entry.el.classList.add('dimmed');
        entry.el.classList.remove('matched');
      }
    });

    edgeEls.forEach(edge => {
      const isActive =
        matchedNodes.has(edge.to) ||
        (edge.isRootEdge && matchedBranches.has(edge.branchId));

      if (isActive) {
        edge.path.classList.add('highlighted');
        edge.path.classList.remove('dimmed');
      } else {
        edge.path.classList.add('dimmed');
        edge.path.classList.remove('highlighted');
      }
    });
  }

  function applyTransform() {
    world.style.transform = `translate(${state.tx}px, ${state.ty}px) scale(${state.scale})`;
    zoomLevelEl.textContent = `${Math.round(state.scale * 100)}%`;
  }

  function fitView() {
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    const topPad = vw < 768 ? 130 : 96;
    const bottomPad = 60;
    const sidePad = 48;

    const contentW = Math.max(100, bounds.maxX - bounds.minX);
    const contentH = Math.max(100, bounds.maxY - bounds.minY);
    const availW = Math.max(100, vw - sidePad * 2);
    const availH = Math.max(100, vh - topPad - bottomPad);

    state.scale = Math.max(0.32, Math.min(1.08, Math.min(availW / contentW, availH / contentH)));
    const cx = (bounds.minX + bounds.maxX) / 2;
    const cy = (bounds.minY + bounds.maxY) / 2;

    state.tx = vw / 2 - cx * state.scale;
    state.ty = topPad + availH / 2 - cy * state.scale;
    applyTransform();
  }

  function zoomAt(factor, clientX, clientY) {
    const rect = viewport.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;

    const nextScale = Math.max(0.28, Math.min(2.4, state.scale * factor));
    const ratio = nextScale / state.scale;
    state.tx = px - (px - state.tx) * ratio;
    state.ty = py - (py - state.ty) * ratio;
    state.scale = nextScale;
    applyTransform();
  }

  function pulseNode(el) {
    el.classList.remove('pulse');
    void el.offsetWidth;
    el.classList.add('pulse');
  }

  function showToast(branchTitle, text, color) {
    toastBranch.textContent = branchTitle;
    toastText.textContent = text;
    detailToast.style.setProperty('--toast-color', color);
    detailToast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      detailToast.classList.remove('visible');
    }, 6500);
  }

  viewport.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    state.isDragging = true;
    state.dragMoved = false;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    viewport.classList.add('grabbing');
  });

  window.addEventListener('mousemove', (e) => {
    if (!state.isDragging) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) state.dragMoved = true;
    state.tx += dx;
    state.ty += dy;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    applyTransform();
  });

  window.addEventListener('mouseup', () => {
    state.isDragging = false;
    viewport.classList.remove('grabbing');
    setTimeout(() => { state.dragMoved = false; }, 20);
  });

  viewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.91;
    zoomAt(factor, e.clientX, e.clientY);
  }, { passive: false });

  viewport.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      state.isDragging = true;
      state.dragMoved = false;
      state.lastX = e.touches[0].clientX;
      state.lastY = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
      state.isDragging = false;
      state.pinchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      state.pinchScale = state.scale;
    }
  }, { passive: true });

  viewport.addEventListener('touchmove', (e) => {
    if (e.touches.length === 1 && state.isDragging) {
      e.preventDefault();
      const dx = e.touches[0].clientX - state.lastX;
      const dy = e.touches[0].clientY - state.lastY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) state.dragMoved = true;
      state.tx += dx;
      state.ty += dy;
      state.lastX = e.touches[0].clientX;
      state.lastY = e.touches[0].clientY;
      applyTransform();
    } else if (e.touches.length === 2 && state.pinchDist) {
      e.preventDefault();
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      const targetScale = state.pinchScale * (dist / state.pinchDist);
      zoomAt(targetScale / state.scale, midX, midY);
    }
  }, { passive: false });

  viewport.addEventListener('touchend', () => {
    state.isDragging = false;
    state.pinchDist = null;
    setTimeout(() => { state.dragMoved = false; }, 30);
  });

  viewport.addEventListener('click', () => {
    if (!state.dragMoved) detailToast.classList.remove('visible');
  });

  btnZoomIn.addEventListener('click', () => {
    zoomAt(1.18, viewport.clientWidth / 2, viewport.clientHeight / 2);
  });

  btnZoomOut.addEventListener('click', () => {
    zoomAt(0.84, viewport.clientWidth / 2, viewport.clientHeight / 2);
  });

  btnFit.addEventListener('click', fitView);

  btnLang.addEventListener('click', toggleLanguage);

  btnExpandAll.addEventListener('click', () => {
    state.collapsed.clear();
    layout();
    setTimeout(fitView, 60);
  });

  btnCollapseAll.addEventListener('click', () => {
    getLocale().mindMap.branches.forEach(b => state.collapsed.add(b.id));
    layout();
    setTimeout(fitView, 60);
  });

  searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    const q = state.searchQuery.trim().toLowerCase();
    if (q) {
      let expandedAny = false;
      getLocale().mindMap.branches.forEach(branch => {
        const hasChildMatch = branch.children.some(c => c.toLowerCase().includes(q));
        if (hasChildMatch && state.collapsed.has(branch.id)) {
          state.collapsed.delete(branch.id);
          expandedAny = true;
        }
      });
      if (expandedAny) {
        layout();
        return;
      }
    }
    applySearchFilter();
  });

  searchClear.addEventListener('click', () => {
    searchInput.value = '';
    state.searchQuery = '';
    applySearchFilter();
    searchInput.focus();
  });

  toastClose.addEventListener('click', () => {
    detailToast.classList.remove('visible');
  });

  window.addEventListener('resize', () => {
    layout();
    fitView();
  });

  applyUILanguage();
  buildDOM();
  requestAnimationFrame(() => {
    layout();
    fitView();
  });
})();

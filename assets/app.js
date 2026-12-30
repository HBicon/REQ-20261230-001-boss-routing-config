(() => {
  'use strict';

  const configurations = [
    {
      id: 'cfg-001',
      platform: '闪回买家',
      model: 'iPhone 15 Pro',
      memory: '256GB',
      clerkLevel: 'A级',
      enabled: true,
      updatedAt: '2026-12-30 10:24'
    },
    {
      id: 'cfg-002',
      platform: '闪回买家',
      model: 'iPhone 14 Pro',
      memory: '128GB',
      clerkLevel: 'A级',
      enabled: true,
      updatedAt: '2026-12-30 09:52'
    },
    {
      id: 'cfg-003',
      platform: '闪回买家',
      model: '华为 Mate 60 Pro',
      memory: '512GB',
      clerkLevel: 'B级',
      enabled: true,
      updatedAt: '2026-12-29 18:16'
    },
    {
      id: 'cfg-004',
      platform: '独立回收商',
      model: '华为 Mate 60 Pro',
      memory: '256GB',
      clerkLevel: 'A级',
      enabled: true,
      updatedAt: '2026-12-29 16:40'
    },
    {
      id: 'cfg-005',
      platform: '独立回收商',
      model: '荣耀 Magic6 Pro',
      memory: '512GB',
      clerkLevel: 'B级',
      enabled: false,
      updatedAt: '2026-12-29 14:08'
    },
    {
      id: 'cfg-006',
      platform: '荣耀竞价平台',
      model: '荣耀 Magic6',
      memory: '256GB',
      clerkLevel: 'A级',
      enabled: true,
      updatedAt: '2026-12-28 17:35'
    },
    {
      id: 'cfg-007',
      platform: '荣耀竞价平台',
      model: '小米 14 Ultra',
      memory: '512GB',
      clerkLevel: 'B级',
      enabled: true,
      updatedAt: '2026-12-28 11:20'
    },
    {
      id: 'cfg-008',
      platform: '独立回收商',
      model: 'OPPO Find X7 Ultra',
      memory: '256GB',
      clerkLevel: 'C级',
      enabled: false,
      updatedAt: '2026-12-27 19:02'
    }
  ];

  const demoImportRows = [
    { model: 'iPhone 15', memory: '128GB', clerkLevel: 'A级' },
    { model: 'iPhone 15 Pro', memory: '256GB', clerkLevel: 'A级' },
    { model: '华为 Mate 60 Pro', memory: '256GB', clerkLevel: 'A级' },
    { model: '荣耀 Magic6', memory: '256GB', clerkLevel: 'A级' },
    { model: '三星 Galaxy S24 Ultra', memory: '512GB', clerkLevel: 'A级' }
  ];

  const state = {
    filters: {
      platform: '',
      status: '',
      keyword: ''
    },
    modal: null,
    lastFocus: null,
    sequence: 9
  };

  const elements = {
    summaryGrid: document.getElementById('summary-grid'),
    filterForm: document.getElementById('routing-filter'),
    platformSelect: document.getElementById('filter-platform'),
    statusSelect: document.getElementById('filter-status'),
    keywordInput: document.getElementById('filter-keyword'),
    resultSummary: document.getElementById('result-summary'),
    tableBody: document.getElementById('config-tbody'),
    tableCount: document.getElementById('table-count'),
    overlayRoot: document.getElementById('overlay-root'),
    toastRegion: document.getElementById('toast-region')
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function normalize(value) {
    return String(value || '').trim().toLowerCase();
  }

  function configurationKey(platform, row) {
    return [platform, row.model, row.memory, row.clerkLevel].map(normalize).join('|');
  }

  function platformBadgeClass(platform) {
    if (platform === '独立回收商') return 'platform-badge platform-badge--independent';
    if (platform === '荣耀竞价平台') return 'platform-badge platform-badge--honor';
    return 'platform-badge';
  }

  function iconSvg(name) {
    const icons = {
      list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 6h13M7 12h13M7 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>',
      check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.6 2.6L16 9"/></svg>',
      pause: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9v6M14.5 9v6"/></svg>',
      layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z"/><path d="m4 12 8 4.5 8-4.5M4 16.5 12 21l8-4.5"/></svg>',
      search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>',
      success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.6 2.6L16 9"/></svg>',
      error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/></svg>',
      upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V5M8 9l4-4 4 4M5 19h14"/></svg>',
      file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l4 4v14H7V3Z"/><path d="M14 3v5h4M9.5 13h5M9.5 16.5h5"/></svg>'
    };
    return icons[name] || '';
  }

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast${type === 'error' ? ' is-error' : ''}`;
    toast.innerHTML = `<span class="toast-icon" aria-hidden="true">${iconSvg(type === 'error' ? 'error' : 'success')}</span><span>${escapeHtml(message)}</span>`;
    elements.toastRegion.appendChild(toast);
    window.setTimeout(() => {
      toast.classList.add('is-leaving');
      window.setTimeout(() => toast.remove(), 180);
    }, 2800);
  }

  function renderSummary() {
    const total = configurations.length;
    const enabled = configurations.filter((item) => item.enabled).length;
    const disabled = total - enabled;
    const platforms = new Set(configurations.map((item) => item.platform)).size;
    const cards = [
      {
        className: '',
        label: '配置总数',
        value: total,
        unit: '条',
        foot: '机型、内存与店员等级组合',
        icon: iconSvg('list')
      },
      {
        className: ' is-enabled',
        label: '已启用',
        value: enabled,
        unit: '条',
        foot: '当前参与订单分流',
        icon: iconSvg('check')
      },
      {
        className: ' is-disabled',
        label: '未启用',
        value: disabled,
        unit: '条',
        foot: '保留配置但不生效',
        icon: iconSvg('pause')
      },
      {
        className: ' is-platforms',
        label: '覆盖平台',
        value: platforms,
        unit: '类',
        foot: '回收平台类型数量',
        icon: iconSvg('layers')
      }
    ];

    elements.summaryGrid.innerHTML = cards.map((card) => `
      <article class="summary-card${card.className}">
        <div class="summary-card-top">
          <span>${escapeHtml(card.label)}</span>
          <span class="summary-icon" aria-hidden="true">${card.icon}</span>
        </div>
        <div class="summary-value"><strong>${card.value}</strong><span>${escapeHtml(card.unit)}</span></div>
        <div class="summary-foot">${escapeHtml(card.foot)}</div>
      </article>
    `).join('');
  }

  function getFilteredConfigurations() {
    const platform = normalize(state.filters.platform);
    const status = state.filters.status;
    const keyword = normalize(state.filters.keyword);

    return configurations.filter((item) => {
      if (platform && normalize(item.platform) !== platform) return false;
      if (status === 'enabled' && !item.enabled) return false;
      if (status === 'disabled' && item.enabled) return false;
      if (keyword) {
        const haystack = normalize(`${item.model} ${item.memory} ${item.clerkLevel}`);
        if (!haystack.includes(keyword)) return false;
      }
      return true;
    });
  }

  function hasActiveFilters() {
    return Boolean(state.filters.platform || state.filters.status || state.filters.keyword);
  }

  function buildEmptyRow() {
    return `
      <tr>
        <td class="empty-cell" colspan="6">
          <div class="empty-state">
            <span class="empty-state-icon" aria-hidden="true">${iconSvg('search')}</span>
            <strong>没有匹配的分流配置</strong>
            <span>调整筛选条件，或导入新的机型、内存与店员等级组合。</span>
            <button class="button button-primary routing-primary-button" type="button" data-action="open-import">导入数据</button>
          </div>
        </td>
      </tr>
    `;
  }

  function renderTable() {
    const rows = getFilteredConfigurations();
    const filteredSuffix = hasActiveFilters() ? `（全部 ${configurations.length} 条）` : '';
    elements.resultSummary.textContent = `共 ${rows.length} 条配置${filteredSuffix}`;
    elements.tableCount.textContent = `共 ${rows.length} 条`;

    if (rows.length === 0) {
      elements.tableBody.innerHTML = buildEmptyRow();
      return;
    }

    elements.tableBody.innerHTML = rows.map((item) => {
      const rowLabel = `${item.platform} ${item.model} ${item.memory} ${item.clerkLevel}`;
      return `
        <tr data-config-id="${escapeHtml(item.id)}">
          <td>
            <span class="${platformBadgeClass(item.platform)}"><i aria-hidden="true"></i>${escapeHtml(item.platform)}</span>
          </td>
          <td><span class="model-name">${escapeHtml(item.model)}</span></td>
          <td><span class="memory-chip">${escapeHtml(item.memory)}</span></td>
          <td><span class="level-badge">${escapeHtml(item.clerkLevel)}</span></td>
          <td>
            <div class="status-cell">
              <button
                class="routing-switch${item.enabled ? ' is-on' : ''}"
                type="button"
                role="switch"
                aria-checked="${item.enabled ? 'true' : 'false'}"
                aria-label="${escapeHtml(rowLabel)}分流配置${item.enabled ? '已启用，点击停用' : '未启用，点击启用'}"
                data-action="toggle-config"
                data-id="${escapeHtml(item.id)}"
              ></button>
              <span class="status-copy${item.enabled ? ' is-on' : ''}">${item.enabled ? '已启用' : '未启用'}</span>
            </div>
          </td>
          <td>
            <span class="update-time">${escapeHtml(item.updatedAt)}</span>
            ${item.updatedAt === '刚刚' ? '<span class="update-time-note">本次演示操作</span>' : ''}
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderAll() {
    renderSummary();
    renderTable();
  }

  function syncFilterForm() {
    elements.platformSelect.value = state.filters.platform;
    elements.statusSelect.value = state.filters.status;
    elements.keywordInput.value = state.filters.keyword;
  }

  function readFiltersFromForm() {
    state.filters.platform = elements.platformSelect.value;
    state.filters.status = elements.statusSelect.value;
    state.filters.keyword = elements.keywordInput.value.trim();
  }

  function resetFilters() {
    state.filters = { platform: '', status: '', keyword: '' };
    syncFilterForm();
    renderTable();
  }

  function openImportModal() {
    state.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    state.modal = {
      platform: state.filters.platform || '',
      fileName: '',
      fileSize: 0,
      rawRows: [],
      loaded: false,
      platformError: ''
    };
    renderImportModal();
    document.body.classList.add('modal-open');
    window.requestAnimationFrame(() => {
      const platformField = document.getElementById('import-platform');
      if (platformField) platformField.focus();
    });
  }

  function closeImportModal(options = {}) {
    const { restoreFocus = true } = options;
    elements.overlayRoot.innerHTML = '';
    document.body.classList.remove('modal-open');
    state.modal = null;
    if (restoreFocus && state.lastFocus && state.lastFocus.isConnected) {
      state.lastFocus.focus();
    }
    state.lastFocus = null;
  }

  function analyzeImportRows(rawRows, platform) {
    const existingKeys = new Set(
      configurations
        .filter((item) => item.platform === platform)
        .map((item) => configurationKey(platform, item))
    );

    return rawRows.map((row, index) => {
      const model = String(row.model || '').trim();
      const memory = String(row.memory || '').trim();
      const clerkLevel = String(row.clerkLevel || '').trim();
      const normalizedRow = { model, memory, clerkLevel };
      let errors = [];
      if (!model) errors.push('缺少机型');
      if (!memory) errors.push('缺少内存');
      if (!clerkLevel) errors.push('缺少店员等级');

      if (!platform) {
        return {
          index: index + 1,
          ...normalizedRow,
          status: 'error',
          resultText: '待选择平台',
          errors
        };
      }

      if (errors.length > 0) {
        return {
          index: index + 1,
          ...normalizedRow,
          status: 'error',
          resultText: errors.join('、'),
          errors
        };
      }

      const key = configurationKey(platform, normalizedRow);
      if (existingKeys.has(key)) {
        return {
          index: index + 1,
          ...normalizedRow,
          status: 'warn',
          resultText: '组合已存在，将跳过',
          errors: []
        };
      }

      existingKeys.add(key);
      return {
        index: index + 1,
        ...normalizedRow,
        status: 'ok',
        resultText: '校验通过',
        errors: []
      };
    });
  }

  function importAnalysis() {
    if (!state.modal) return [];
    return analyzeImportRows(state.modal.rawRows, state.modal.platform);
  }

  function buildPreviewMarkup() {
    if (!state.modal || !state.modal.loaded) return '';
    const analysis = importAnalysis();
    const validCount = analysis.filter((row) => row.status === 'ok').length;
    const duplicateCount = analysis.filter((row) => row.status === 'warn').length;
    const invalidCount = analysis.filter((row) => row.status === 'error').length;
    const resultLabel = state.modal.platform ? '导入预览' : '导入预览（待选择平台）';

    const rowsMarkup = analysis.map((row) => {
      const cssClass = row.status === 'ok' ? 'is-ok' : row.status === 'warn' ? 'is-warn' : 'is-error';
      return `
        <tr>
          <td>${row.index}</td>
          <td>${escapeHtml(row.model || '—')}</td>
          <td>${escapeHtml(row.memory || '—')}</td>
          <td>${escapeHtml(row.clerkLevel || '—')}</td>
          <td><span class="row-result ${cssClass}">${escapeHtml(row.resultText)}</span></td>
        </tr>
      `;
    }).join('');

    return `
      <div class="preview-panel">
        <div class="preview-head">
          <strong>${resultLabel}</strong>
          <div class="preview-stats">
            <span class="preview-stat is-ok">可导入 ${validCount}</span>
            <span class="preview-stat is-warn">重复跳过 ${duplicateCount}</span>
            <span class="preview-stat${invalidCount ? ' is-error' : ''}">异常 ${invalidCount}</span>
          </div>
        </div>
        <div class="preview-table-wrap">
          <table class="preview-table">
            <thead>
              <tr><th>行号</th><th>机型</th><th>内存</th><th>店员等级</th><th>校验结果</th></tr>
            </thead>
            <tbody>${rowsMarkup}</tbody>
          </table>
        </div>
      </div>
      <p class="demo-disclaimer">当前为静态评审原型，文件内容以合成脱敏示例数据展示。</p>
    `;
  }

  function updateModalPreview() {
    if (!state.modal) return;
    const previewSlot = document.getElementById('import-preview-slot');
    const confirmButton = document.getElementById('confirm-import');
    if (previewSlot) previewSlot.innerHTML = buildPreviewMarkup();
    if (confirmButton) {
      const validCount = importAnalysis().filter((row) => row.status === 'ok').length;
      confirmButton.disabled = !state.modal.platform || validCount === 0;
      confirmButton.textContent = validCount > 0 ? `确认导入 ${validCount} 条` : '确认导入';
    }
  }

  function renderImportModal() {
    if (!state.modal) return;
    const modal = state.modal;
    const analysis = modal.loaded ? importAnalysis() : [];
    const validCount = analysis.filter((row) => row.status === 'ok').length;
    const stepUploadDone = modal.loaded;
    const stepPreviewDone = modal.loaded && Boolean(modal.platform);
    const fileSizeLabel = modal.fileSize > 0
      ? `${Math.max(1, Math.round(modal.fileSize / 1024))} KB`
      : '演示预览数据';

    elements.overlayRoot.innerHTML = `
      <div class="modal-backdrop" data-action="modal-backdrop">
        <section class="modal import-modal" role="dialog" aria-modal="true" aria-labelledby="import-modal-title">
          <header class="modal-head">
            <div>
              <h2 id="import-modal-title">导入分流配置</h2>
              <p>选择回收平台类型，再导入包含机型、内存与店员等级的配置数据。</p>
            </div>
            <button class="modal-close" type="button" aria-label="关闭导入弹窗" data-action="close-modal">×</button>
          </header>

          <div class="modal-body">
            <div class="import-stepper" aria-label="导入步骤">
              <div class="import-step is-active"><i>1</i><span>选择回收平台类型</span></div>
              <div class="import-step${stepUploadDone ? ' is-done' : ''}"><i>2</i><span>上传分流数据文件</span></div>
              <div class="import-step${stepPreviewDone ? ' is-done' : ''}"><i>3</i><span>校验并确认导入</span></div>
            </div>

            <div class="import-section">
              <div class="modal-field">
                <label for="import-platform">回收平台类型 <span class="required-mark">*</span></label>
                <div class="select-wrap">
                  <select id="import-platform" aria-describedby="import-platform-help">
                    <option value="">请选择回收平台类型</option>
                    <option value="闪回买家"${modal.platform === '闪回买家' ? ' selected' : ''}>闪回买家</option>
                    <option value="独立回收商"${modal.platform === '独立回收商' ? ' selected' : ''}>独立回收商</option>
                    <option value="荣耀竞价平台"${modal.platform === '荣耀竞价平台' ? ' selected' : ''}>荣耀竞价平台</option>
                  </select>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m7 9 5 5 5-5" /></svg>
                </div>
                <p class="field-help" id="import-platform-help">本次导入的配置统一归入所选回收平台类型。</p>
                <p class="field-error${modal.platformError ? ' is-visible' : ''}" id="import-platform-error">${escapeHtml(modal.platformError)}</p>
              </div>
            </div>

            <div class="import-section">
              <div class="modal-section-label">导入文件</div>
              <div class="template-panel">
                <div class="template-meta">
                  <strong>分流配置导入模板</strong>
                  <span>每行对应一条分流配置，三列均为必填。</span>
                  <div class="column-chips">
                    <span class="column-chip">机型</span>
                    <span class="column-chip">内存</span>
                    <span class="column-chip">店员等级</span>
                  </div>
                </div>
                <button class="button template-download" type="button" data-action="download-template">
                  ${iconSvg('upload')}
                  下载模板
                </button>
              </div>

              ${modal.loaded ? `
                <div class="file-card">
                  <span class="file-card-icon" aria-hidden="true">${iconSvg('file')}</span>
                  <div class="file-card-meta">
                    <strong>${escapeHtml(modal.fileName)}</strong>
                    <span>${escapeHtml(fileSizeLabel)} · 已生成校验预览</span>
                  </div>
                  <button class="file-remove" type="button" aria-label="移除已选文件" data-action="remove-file">×</button>
                </div>
              ` : `
                <div class="dropzone" role="button" tabindex="0" data-action="pick-file" aria-label="选择要导入的分流配置文件">
                  <span class="dropzone-icon" aria-hidden="true">${iconSvg('upload')}</span>
                  <strong>点击选择文件，或将文件拖拽到此区域</strong>
                  <span>支持 .xlsx、.xls、.csv，单次演示最多预览 5 条配置</span>
                  <button class="dropzone-demo" type="button" data-action="use-demo-file">没有文件？使用示例文件</button>
                </div>
              `}
              <input id="import-file" type="file" accept=".xlsx,.xls,.csv" hidden />
            </div>

            <div class="import-section" id="import-preview-slot">
              ${buildPreviewMarkup()}
            </div>
          </div>

          <footer class="modal-foot">
            <span class="modal-foot-note">重复的「机型 + 内存 + 店员等级」组合将跳过，不覆盖原配置。</span>
            <div class="modal-foot-actions">
              <button class="button routing-secondary-button" type="button" data-action="close-modal">取消</button>
              <button
                class="button routing-primary-button"
                id="confirm-import"
                type="button"
                data-action="confirm-import"
                ${!modal.platform || validCount === 0 ? 'disabled' : ''}
              >${validCount > 0 ? `确认导入 ${validCount} 条` : '确认导入'}</button>
            </div>
          </footer>
        </section>
      </div>
    `;
  }

  function chooseImportFile() {
    const fileInput = document.getElementById('import-file');
    if (fileInput) fileInput.click();
  }

  function loadDemoPreview(fileName = '分流配置示例_20261230.xlsx', fileSize = 18432) {
    if (!state.modal) return;
    state.modal.fileName = fileName;
    state.modal.fileSize = fileSize;
    state.modal.rawRows = demoImportRows.map((row) => ({ ...row }));
    state.modal.loaded = true;
    renderImportModal();
    window.requestAnimationFrame(() => {
      const preview = document.getElementById('import-preview-slot');
      if (preview) preview.scrollIntoView({ block: 'nearest' });
    });
  }

  function handleFileSelection(file) {
    if (!file || !state.modal) return;
    loadDemoPreview(file.name, file.size);
  }

  function removeImportFile() {
    if (!state.modal) return;
    state.modal.fileName = '';
    state.modal.fileSize = 0;
    state.modal.rawRows = [];
    state.modal.loaded = false;
    renderImportModal();
  }

  function updatePlatformError(message, focusField = false) {
    if (!state.modal) return;
    state.modal.platformError = message;
    const error = document.getElementById('import-platform-error');
    const field = document.getElementById('import-platform');
    if (error) {
      error.textContent = message;
      error.classList.toggle('is-visible', Boolean(message));
    }
    if (focusField && field) field.focus();
  }

  function confirmImport() {
    if (!state.modal) return;
    const platform = state.modal.platform;
    if (!platform) {
      updatePlatformError('请先选择回收平台类型。', true);
      return;
    }

    const analysis = importAnalysis();
    const validRows = analysis.filter((row) => row.status === 'ok');
    const skippedCount = analysis.length - validRows.length;
    if (validRows.length === 0) {
      updatePlatformError(analysis.length > 0 ? '当前文件没有可导入的新配置。' : '请先上传配置文件。', false);
      return;
    }

    validRows.forEach((row) => {
      state.sequence += 1;
      configurations.unshift({
        id: `cfg-${String(state.sequence).padStart(3, '0')}`,
        platform,
        model: row.model,
        memory: row.memory,
        clerkLevel: row.clerkLevel,
        enabled: true,
        updatedAt: '刚刚'
      });
    });

    state.filters = { platform, status: '', keyword: '' };
    syncFilterForm();
    closeImportModal();
    renderAll();
    const skippedText = skippedCount > 0 ? `，跳过 ${skippedCount} 条重复或异常数据` : '';
    showToast(`已导入 ${validRows.length} 条配置${skippedText}`);
  }

  function toggleConfiguration(id) {
    const item = configurations.find((entry) => entry.id === id);
    if (!item) return;
    item.enabled = !item.enabled;
    item.updatedAt = '刚刚';
    renderSummary();
    renderTable();
    showToast(`${item.model} ${item.memory} ${item.clerkLevel} 已${item.enabled ? '启用' : '停用'}`);
  }

  function downloadTemplate() {
    const lines = [
      '机型,内存,店员等级',
      'iPhone 15,128GB,A级',
      '华为 Mate 60 Pro,256GB,A级',
      '荣耀 Magic6,256GB,A级'
    ];
    const blob = new Blob([`\ufeff${lines.join('\r\n')}\r\n`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '分流配置导入模板.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 500);
    showToast('分流配置导入模板已开始下载');
  }

  function trapModalFocus(event) {
    if (!state.modal || event.key !== 'Tab') return;
    const modal = elements.overlayRoot.querySelector('.modal');
    if (!modal) return;
    const focusable = Array.from(
      modal.querySelectorAll('button:not([disabled]), select, input:not([type="hidden"]), [tabindex="0"]')
    ).filter((element) => element.getClientRects().length > 0);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  elements.filterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    readFiltersFromForm();
    renderTable();
  });

  elements.platformSelect.addEventListener('change', () => {
    state.filters.platform = elements.platformSelect.value;
    renderTable();
  });

  elements.statusSelect.addEventListener('change', () => {
    state.filters.status = elements.statusSelect.value;
    renderTable();
  });

  document.addEventListener('click', (event) => {
    const actionElement = event.target.closest('[data-action]');
    if (!actionElement) return;
    const action = actionElement.dataset.action;

    if (action === 'open-import') {
      openImportModal();
      return;
    }
    if (action === 'reset-filters') {
      resetFilters();
      return;
    }
    if (action === 'toggle-config') {
      toggleConfiguration(actionElement.dataset.id);
      return;
    }
    if (action === 'download-template') {
      event.preventDefault();
      downloadTemplate();
      return;
    }
    if (action === 'close-modal') {
      closeImportModal();
      return;
    }
    if (action === 'modal-backdrop' && event.target === actionElement) {
      closeImportModal();
      return;
    }
    if (action === 'use-demo-file') {
      event.preventDefault();
      event.stopPropagation();
      loadDemoPreview();
      return;
    }
    if (action === 'pick-file') {
      chooseImportFile();
      return;
    }
    if (action === 'remove-file') {
      removeImportFile();
      return;
    }
    if (action === 'confirm-import') {
      confirmImport();
    }
  });

  document.addEventListener('change', (event) => {
    if (event.target.id === 'import-platform' && state.modal) {
      state.modal.platform = event.target.value;
      if (state.modal.platform) updatePlatformError('');
      updateModalPreview();
      return;
    }
    if (event.target.id === 'import-file') {
      const file = event.target.files && event.target.files[0];
      handleFileSelection(file);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!state.modal) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeImportModal();
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-action="pick-file"]')) {
      event.preventDefault();
      chooseImportFile();
      return;
    }
    trapModalFocus(event);
  });

  elements.overlayRoot.addEventListener('dragover', (event) => {
    const dropzone = event.target.closest('[data-action="pick-file"]');
    if (!dropzone) return;
    event.preventDefault();
    dropzone.classList.add('is-dragging');
  });

  elements.overlayRoot.addEventListener('dragleave', (event) => {
    const dropzone = event.target.closest('[data-action="pick-file"]');
    if (!dropzone) return;
    dropzone.classList.remove('is-dragging');
  });

  elements.overlayRoot.addEventListener('drop', (event) => {
    const dropzone = event.target.closest('[data-action="pick-file"]');
    if (!dropzone) return;
    event.preventDefault();
    dropzone.classList.remove('is-dragging');
    const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
    handleFileSelection(file);
  });

  renderAll();
})();

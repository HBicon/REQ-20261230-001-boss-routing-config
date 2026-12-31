(() => {
  'use strict';

  const PLATFORM_PARAM_CODE = 'THIRD_RECYCLE_PLATFORM';
  // 静态原型模拟读取系统参数 THIRD_RECYCLE_PLATFORM 返回的脱敏平台值。
  const platformOptions = ['闪回买家', '独立回收商', '荣耀竞价平台'];
  const clerkLevelOptions = ['A级', 'B级', 'C级'];
  const bidRuleOptions = [
    { value: 'one_price', label: '一口价', description: '继续配置一口价配置组ID' },
    { value: 'review_price', label: '审单价', description: '不关联一口价配置组ID' }
  ];
  const priceChannelConfigOptions = [
    { id: '5', name: '小米零售通保价（普通机型）', type: '三方', acquisitionForm: '下单时自动执行', priority: '1', enabled: true },
    { id: '35', name: '闪回直营保价配置', type: '闪回', acquisitionForm: '下单时自动执行', priority: '1', enabled: false },
    { id: '26', name: '闪回月度一口价配置', type: '闪回', acquisitionForm: '下单时自动执行', priority: '1', enabled: true },
    { id: '32', name: '闪回日常一口价配置', type: '闪回', acquisitionForm: '下单时自动执行', priority: '1', enabled: true },
    { id: '34', name: '荣耀一口价前置配置', type: '荣耀', acquisitionForm: '下单时自动执行', priority: '1', enabled: false },
    { id: '33', name: '闪回测试保价配置', type: '闪回', acquisitionForm: '下单时自动执行', priority: '1', enabled: false },
    { id: '31', name: '荣耀新品一口价配置', type: '荣耀', acquisitionForm: '截标后展示获取入口', priority: '20000', enabled: true },
    { id: '30', name: '荣耀直营测试配置', type: '荣耀', acquisitionForm: '截标后展示获取入口', priority: '1', enabled: false },
    { id: '29', name: '华为直营一口价配置', type: '闪回', acquisitionForm: '截标后展示获取入口', priority: '1', enabled: false },
    { id: '24', name: '荣耀首销兜底回收配置', type: '荣耀', acquisitionForm: '截标后展示获取入口', priority: '20000', enabled: false }
  ];

  const platformConfigs = [
    {
      id: 'config-001',
      bidRule: 'one_price',
      groupId: '5',
      platforms: ['闪回买家', '独立回收商'],
      enabled: true,
      startAt: '2026-12-30T00:00',
      endAt: '2027-01-31T23:59',
      operator: '陈敏',
      updatedAt: '2026-12-30 10:24',
      items: [
        { id: 'item-001', model: 'iPhone 15 Pro', memory: '256GB', clerkLevels: ['A级', 'B级'] },
        { id: 'item-002', model: 'iPhone 14 Pro', memory: '128GB', clerkLevels: ['A级'] },
        { id: 'item-003', model: '华为 Mate 60 Pro', memory: '512GB', clerkLevels: ['B级'] }
      ]
    },
    {
      id: 'config-002',
      bidRule: 'one_price',
      groupId: '26',
      platforms: ['荣耀竞价平台'],
      enabled: true,
      startAt: '2026-12-29T00:00',
      endAt: '',
      operator: '林浩',
      updatedAt: '2026-12-29 16:40',
      items: [
        { id: 'item-004', model: '华为 Mate 60 Pro', memory: '256GB', clerkLevels: ['A级'] },
        { id: 'item-005', model: '荣耀 Magic6 Pro', memory: '512GB', clerkLevels: ['B级', 'C级'] },
        { id: 'item-006', model: 'OPPO Find X7 Ultra', memory: '256GB', clerkLevels: ['C级'] }
      ]
    },
    {
      id: 'config-003',
      bidRule: 'one_price',
      groupId: '31',
      platforms: ['荣耀竞价平台'],
      enabled: false,
      startAt: '2026-12-28T09:00',
      endAt: '2026-12-31T23:59',
      operator: '周宁',
      updatedAt: '2026-12-28 17:35',
      items: [
        { id: 'item-007', model: '荣耀 Magic6', memory: '256GB', clerkLevels: ['A级'] },
        { id: 'item-008', model: '小米 14 Ultra', memory: '512GB', clerkLevels: ['B级'] }
      ]
    }
  ];

  const demoImportRows = [
    { model: 'iPhone 15', memory: '128GB', clerkLevel: 'A级' },
    { model: 'iPhone 15 Pro', memory: '256GB', clerkLevel: 'A级/B级' },
    { model: '华为 Mate 60 Pro', memory: '256GB', clerkLevel: 'A级、C级' },
    { model: '荣耀 Magic6 Pro', memory: '512GB', clerkLevel: 'B级/C级' },
    { model: '三星 Galaxy S24 Ultra', memory: '512GB', clerkLevel: 'C级' }
  ];

  const state = {
    filters: {
      platform: '',
      status: '',
      keyword: ''
    },
    importModal: null,
    editModal: null,
    lastFocus: null,
    configSequence: 3,
    itemSequence: 8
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

  function parseClerkLevels(value) {
    const rawValues = Array.isArray(value)
      ? value
      : String(value || '').split(/[、,，/／;；\s]+/);
    const seen = new Set();
    return rawValues
      .map((level) => String(level || '').trim())
      .filter((level) => {
        const key = normalize(level);
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  }

  function normalizeClerkLevels(value) {
    const selected = new Set(parseClerkLevels(value).map(normalize));
    return clerkLevelOptions.filter((level) => selected.has(normalize(level)));
  }

  function getClerkLevels(item) {
    if (!item) return [];
    return normalizeClerkLevels(item.clerkLevels ?? item.clerkLevel);
  }

  function itemCombinationKey(item, level) {
    return [item.model, item.memory, level].map(normalize).join('|');
  }

  function itemCombinationKeys(item) {
    return getClerkLevels(item).map((level) => itemCombinationKey(item, level));
  }

  function renderLevelBadges(levels) {
    const normalized = normalizeClerkLevels(levels);
    if (normalized.length === 0) {
      return '<span class="level-badge level-badge--empty">未选择</span>';
    }
    return `
      <div class="level-badge-list" aria-label="店员等级：${escapeHtml(normalized.join('、'))}">
        ${normalized.map((level) => `<span class="level-badge">${escapeHtml(level)}</span>`).join('')}
      </div>
    `;
  }

  function platformBadgeClass(platform) {
    if (platform === '独立回收商') return 'platform-badge platform-badge--independent';
    if (platform === '荣耀竞价平台') return 'platform-badge platform-badge--honor';
    return 'platform-badge';
  }

  function normalizePlatformSelection(platforms) {
    const selected = new Set((Array.isArray(platforms) ? platforms : [platforms]).map(normalize));
    return platformOptions.filter((platform) => selected.has(normalize(platform)));
  }

  function platformSetKey(platforms) {
    return normalizePlatformSelection(platforms).map(normalize).sort().join('|');
  }

  function conflictingEnabledPlatforms(platforms, excludeConfigId = '') {
    const selected = new Set(normalizePlatformSelection(platforms).map(normalize));
    const conflicts = new Set();
    platformConfigs.forEach((config) => {
      if (!config.enabled || config.id === excludeConfigId) return;
      normalizePlatformSelection(config.platforms).forEach((platform) => {
        if (selected.has(normalize(platform))) conflicts.add(platform);
      });
    });
    return platformOptions.filter((platform) => conflicts.has(normalize(platform)));
  }

  function renderPlatformTags(platforms) {
    const selected = normalizePlatformSelection(platforms);
    return `
      <div class="platform-tag-list" aria-label="关联回收平台：${escapeHtml(selected.join('、'))}">
        ${selected.map((platform) => `
          <span class="${platformBadgeClass(platform)}"><i aria-hidden="true"></i>${escapeHtml(platform)}</span>
        `).join('')}
      </div>
    `;
  }

  function buildPlatformOptions(selectedPlatforms, inputName, disabled = false) {
    const selected = new Set(normalizePlatformSelection(selectedPlatforms).map(normalize));
    if (platformOptions.length === 0) {
      return `<p class="platform-param-empty">系统参数 ${escapeHtml(PLATFORM_PARAM_CODE)} 暂无平台值</p>`;
    }
    return platformOptions.map((platform) => {
      const checked = selected.has(normalize(platform));
      return `
        <label class="platform-check-option${checked ? ' is-selected' : ''}${disabled ? ' is-disabled' : ''}">
          <input
            type="checkbox"
            name="${escapeHtml(inputName)}"
            value="${escapeHtml(platform)}"
            ${checked ? 'checked' : ''}
            ${disabled ? 'disabled' : ''}
          />
          <span>${escapeHtml(platform)}</span>
        </label>
      `;
    }).join('');
  }

  function findPriceChannelConfig(id) {
    return priceChannelConfigOptions.find((config) => config.id === String(id || '')) || null;
  }

  function isValidBidRule(value) {
    return value === 'one_price' || value === 'review_price';
  }

  function normalizeBidRule(value) {
    return isValidBidRule(value) ? value : '';
  }

  function bidRuleLabel(value) {
    const normalized = normalizeBidRule(value);
    if (normalized === 'review_price') return '审单价';
    if (normalized === 'one_price') return '一口价';
    return '未选择';
  }

  function buildPriceChannelConfigOptions(selectedId) {
    return priceChannelConfigOptions.map((config) => {
      const suffix = [config.type, config.acquisitionForm, config.enabled ? '启用' : '停用'].join(' · ');
      return `<option value="${escapeHtml(config.id)}"${config.id === String(selectedId || '') ? ' selected' : ''}>${escapeHtml(config.id)} · ${escapeHtml(config.name)}（${escapeHtml(suffix)}）</option>`;
    }).join('');
  }

  function priceChannelSourceText(id) {
    const source = findPriceChannelConfig(id);
    if (!source) return '选填；留空后列表显示「未配置」。选项取自「竞价平台保价渠道配置」菜单的配置ID，当前为脱敏示例数据。';
    return `选填。来源：竞价平台保价渠道配置 · ${source.name} · 优先级 ${source.priority} · ${source.enabled ? '启用' : '停用'}`;
  }

  function buildBidRuleOptions(selectedRule) {
    return bidRuleOptions.map((option) => {
      const selected = option.value === selectedRule;
      return `
        <label class="bid-rule-option${selected ? ' is-selected' : ''}">
          <input
            type="radio"
            name="bid-rule"
            value="${escapeHtml(option.value)}"
            ${selected ? 'checked' : ''}
            required
          />
          <span>
            <strong>${escapeHtml(option.label)}</strong>
            <small>${escapeHtml(option.description)}</small>
          </span>
        </label>
      `;
    }).join('');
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

  function distinctModelCount(items) {
    return new Set(items.map((item) => normalize(item.model)).filter(Boolean)).size;
  }

  function formatDateTimeValue(value) {
    return String(value || '').replace('T', ' ');
  }

  function executionWindowText(startAt, endAt) {
    if (!startAt) return '待配置开始时间';
    const startText = formatDateTimeValue(startAt);
    return endAt
      ? `${startText} 至 ${formatDateTimeValue(endAt)}`
      : `${startText} 起 · 长期执行`;
  }

  function renderExecutionWindow(config) {
    const startAt = String(config.startAt || '').trim();
    const endAt = String(config.endAt || '').trim();
    if (!startAt) {
      return `
        <span class="execution-window is-pending">
          <span class="execution-start">待配置开始时间</span>
        </span>
      `;
    }
    if (!endAt) {
      return `
        <span class="execution-window is-long-term">
          <span class="execution-start">${escapeHtml(formatDateTimeValue(startAt))} 起</span>
          <span class="execution-end">长期执行</span>
        </span>
      `;
    }
    return `
      <span class="execution-window">
        <span class="execution-start">${escapeHtml(formatDateTimeValue(startAt))} 起</span>
        <span class="execution-end">至 ${escapeHtml(formatDateTimeValue(endAt))}</span>
      </span>
    `;
  }

  function findPlatformConfig(id) {
    return platformConfigs.find((config) => config.id === id);
  }

  function findPlatformConfigByPlatformSet(platforms) {
    const key = platformSetKey(platforms);
    if (!key) return null;
    return platformConfigs.find((config) => platformSetKey(config.platforms) === key);
  }

  function renderSummary() {
    const enabled = platformConfigs.filter((config) => config.enabled).length;
    const totalItems = platformConfigs.reduce((total, config) => total + config.items.length, 0);
    const uniqueModels = new Set(
      platformConfigs.flatMap((config) => config.items.map((item) => normalize(item.model)))
    ).size;
    const coveredPlatforms = new Set(
      platformConfigs.flatMap((config) => config.platforms.map((platform) => normalize(platform)))
    ).size;
    const cards = [
      {
        className: '',
        label: '配置组',
        value: platformConfigs.length,
        unit: '组',
        foot: `共覆盖 ${coveredPlatforms} 个回收平台`,
        icon: iconSvg('list')
      },
      {
        className: ' is-enabled',
        label: '已启用',
        value: enabled,
        unit: '组',
        foot: '当前参与订单分流',
        icon: iconSvg('check')
      },
      {
        className: ' is-disabled',
        label: '未启用',
        value: platformConfigs.length - enabled,
        unit: '组',
        foot: '保留配置但不生效',
        icon: iconSvg('pause')
      },
      {
        className: ' is-platforms',
        label: '分流机型',
        value: uniqueModels,
        unit: '款',
        foot: `共 ${totalItems} 项机型容量等级配置`,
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

    return platformConfigs.filter((config) => {
      if (platform && !config.platforms.some((item) => normalize(item) === platform)) return false;
      if (status === 'enabled' && !config.enabled) return false;
      if (status === 'disabled' && config.enabled) return false;
      if (keyword) {
        const bidRule = normalizeBidRule(config.bidRule);
        const bidRuleText = bidRule === 'review_price'
          ? '审单价'
          : bidRule === 'one_price'
            ? `一口价 ${config.groupId || '未配置'}`
            : '出价规则未选择';
        const itemText = config.items
          .map((item) => `${item.model} ${item.memory} ${getClerkLevels(item).join(' ')}`)
          .join(' ');
        if (!normalize(`${config.platforms.join(' ')} ${bidRuleText} ${itemText}`).includes(keyword)) return false;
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
        <td class="empty-cell" colspan="8">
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
    const filteredSuffix = hasActiveFilters() ? `（全部 ${platformConfigs.length} 条）` : '';
    elements.resultSummary.textContent = `共 ${rows.length} 条配置${filteredSuffix}`;
    elements.tableCount.textContent = `共 ${rows.length} 条`;

    if (rows.length === 0) {
      elements.tableBody.innerHTML = buildEmptyRow();
      return;
    }

    elements.tableBody.innerHTML = rows.map((config) => {
      const modelCount = distinctModelCount(config.items);
      const bidRule = normalizeBidRule(config.bidRule);
      const isOnePrice = bidRule === 'one_price';
      const isReviewPrice = bidRule === 'review_price';
      const priceConfig = isOnePrice ? findPriceChannelConfig(config.groupId) : null;
      const ruleCell = isOnePrice
        ? `
          <span class="bid-rule-cell" title="${escapeHtml(priceConfig
            ? `出价规则：一口价；一口价配置组ID：${priceConfig.id} · ${priceConfig.name}`
            : '出价规则：一口价；一口价配置组ID未配置')}">
            <span class="bid-rule-tag bid-rule-tag--one-price">一口价</span>
            <span class="group-id-tag${priceConfig ? '' : ' is-muted'}">${escapeHtml(priceConfig ? priceConfig.id : '未配置')}</span>
          </span>
        `
        : isReviewPrice
          ? `
            <span class="bid-rule-cell" data-bid-rule="review_price" title="出价规则配置：审单价">
              <span class="bid-rule-tag bid-rule-tag--review-price">审单价</span>
            </span>
          `
          : `
            <span class="bid-rule-cell" title="出价规则未选择">
              <span class="bid-rule-tag is-muted">未选择</span>
            </span>
          `;
      const editAriaLabel = isOnePrice
        ? `编辑配置组 一口价 ${priceConfig ? priceConfig.id : '未配置'}`
        : (isReviewPrice ? '编辑配置组 审单价' : '编辑配置组 未选择出价规则');
      return `
        <tr data-config-id="${escapeHtml(config.id)}">
          <td>${ruleCell}</td>
          <td>
            ${renderPlatformTags(config.platforms)}
          </td>
          <td>
            <span class="status-pill${config.enabled ? ' is-on' : ''}"><i aria-hidden="true"></i>${config.enabled ? '已启用' : '未启用'}</span>
          </td>
          <td>${renderExecutionWindow(config)}</td>
          <td><span class="operator-name">${escapeHtml(config.operator)}</span></td>
          <td>
            <span class="update-time">${escapeHtml(config.updatedAt)}</span>
            ${config.updatedAt === '刚刚' ? '<span class="update-time-note">本次演示操作</span>' : ''}
          </td>
          <td>
            <span class="model-count-cell"><strong>${modelCount}</strong><span>款</span><small>共 ${config.items.length} 项配置</small></span>
          </td>
          <td>
            <button
              class="row-action"
              type="button"
              data-action="edit-config"
              data-id="${escapeHtml(config.id)}"
              aria-label="${escapeHtml(editAriaLabel)}"
            >编辑</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderPlatformFilterOptions() {
    if (!elements.platformSelect) return;
    elements.platformSelect.innerHTML = [
      '<option value="">全部平台</option>',
      ...platformOptions.map((platform) => (
        `<option value="${escapeHtml(platform)}">${escapeHtml(platform)}</option>`
      ))
    ].join('');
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

  function rememberFocus() {
    if (!state.importModal && !state.editModal) {
      state.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
  }

  function restoreFocus() {
    if (state.importModal || state.editModal) return;
    document.body.classList.remove('modal-open');
    if (state.lastFocus && state.lastFocus.isConnected) state.lastFocus.focus();
    state.lastFocus = null;
  }

  function focusFirstModalControl(selector) {
    const target = selector ? document.querySelector(selector) : elements.overlayRoot.querySelector('.modal-close');
    if (target) target.focus();
  }

  function renderOverlay() {
    if (state.importModal) {
      elements.overlayRoot.innerHTML = buildImportModalMarkup();
      document.body.classList.add('modal-open');
      return;
    }
    if (state.editModal) {
      elements.overlayRoot.innerHTML = buildEditModalMarkup();
      document.body.classList.add('modal-open');
      return;
    }
    elements.overlayRoot.innerHTML = '';
    restoreFocus();
  }

  function openEditModal(configId) {
    const config = findPlatformConfig(configId);
    if (!config) return;
    rememberFocus();
    state.editModal = {
      configId: config.id,
      isNew: false,
      bidRule: normalizeBidRule(config.bidRule),
      groupId: findPriceChannelConfig(config.groupId) ? String(config.groupId) : '',
      platforms: normalizePlatformSelection(config.platforms),
      enabled: config.enabled,
      startAt: config.startAt || '',
      endAt: config.endAt || '',
      items: config.items.map((item) => ({
        id: item.id,
        model: item.model,
        memory: item.memory,
        clerkLevels: getClerkLevels(item)
      })),
      itemEditor: null,
      validationError: ''
    };
    state.importModal = null;
    renderOverlay();
    focusFirstModalControl('.edit-modal .modal-close');
  }

  function openCreateModal() {
    rememberFocus();
    state.editModal = {
      configId: '',
      isNew: true,
      bidRule: '',
      groupId: '',
      platforms: [],
      enabled: false,
      startAt: '',
      endAt: '',
      items: [],
      itemEditor: null,
      validationError: ''
    };
    state.importModal = null;
    renderOverlay();
    focusFirstModalControl('.edit-modal input[name="edit-platform"]');
  }

  function closeEditModal(options = {}) {
    const { restore = true } = options;
    state.editModal = null;
    if (state.importModal) {
      renderOverlay();
      return;
    }
    renderOverlay();
    if (!restore) state.lastFocus = null;
  }

  function openImportModal(presetPlatforms = [], options = {}) {
    const { fromEdit = false } = options;
    rememberFocus();
    state.importModal = {
      platforms: normalizePlatformSelection(presetPlatforms),
      fileName: '',
      fileSize: 0,
      rawRows: [],
      loaded: false,
      platformError: '',
      fromEdit
    };
    renderOverlay();
    focusFirstModalControl(state.importModal.fromEdit ? '.import-modal .modal-close' : 'input[name="import-platform"]');
  }

  function closeImportModal() {
    state.importModal = null;
    renderOverlay();
  }

  function validateEditDraft() {
    if (!state.editModal) return '';
    if (!isValidBidRule(state.editModal.bidRule)) {
      return '请选择出价规则。';
    }
    if (state.editModal.platforms.length === 0) {
      return '请至少选择 1 个回收平台。';
    }
    if (state.editModal.enabled) {
      const conflicts = conflictingEnabledPlatforms(
        state.editModal.platforms,
        state.editModal.isNew ? '' : state.editModal.configId
      );
      if (conflicts.length > 0) {
        return `回收平台「${conflicts.join('、')}」已存在于其他已启用配置，请先停用原配置或取消选择该平台。`;
      }
    }
    if (!state.editModal.startAt) {
      return '请配置开始时间。';
    }
    if (state.editModal.endAt && state.editModal.endAt <= state.editModal.startAt) {
      return '结束时间必须晚于开始时间。';
    }
    if (state.editModal.enabled && state.editModal.items.length === 0) {
      return '启用分流配置前，请至少添加 1 条「机型 + 内存 + 店员等级」配置项。';
    }
    const keys = new Set();
    for (const item of state.editModal.items) {
      const levels = getClerkLevels(item);
      if (levels.length === 0) {
        return `配置项「${item.model} / ${item.memory}」至少选择 1 个店员等级。`;
      }
      for (const level of levels) {
        const key = itemCombinationKey(item, level);
        if (keys.has(key)) return `配置项「${item.model} / ${item.memory} / ${level}」重复。`;
        keys.add(key);
      }
    }
    return '';
  }

  function startItemEditor(itemId = '') {
    if (!state.editModal) return;
    const existing = itemId ? state.editModal.items.find((item) => item.id === itemId) : null;
    state.editModal.itemEditor = {
      itemId: existing ? existing.id : '',
      model: existing ? existing.model : '',
      memory: existing ? existing.memory : '',
      clerkLevels: existing ? getClerkLevels(existing) : [clerkLevelOptions[0]],
      error: ''
    };
    state.editModal.validationError = '';
    renderOverlay();
    focusFirstModalControl('#item-model');
  }

  function cancelItemEditor() {
    if (!state.editModal) return;
    state.editModal.itemEditor = null;
    renderOverlay();
  }

  function saveItemEditor() {
    if (!state.editModal || !state.editModal.itemEditor) return;
    const editor = state.editModal.itemEditor;
    const model = editor.model.trim();
    const memory = editor.memory.trim();
    const clerkLevels = normalizeClerkLevels(editor.clerkLevels);
    if (!model || !memory || clerkLevels.length === 0) {
      editor.error = !model
        ? '请填写机型。'
        : !memory
          ? '请填写内存。'
          : '请至少选择 1 个店员等级。';
      renderOverlay();
      focusFirstModalControl(!model ? '#item-model' : !memory ? '#item-memory' : 'input[name="item-clerk-level"]');
      return;
    }

    const nextItem = { model, memory, clerkLevels };
    const occupiedKeys = new Set(
      state.editModal.items
        .filter((item) => item.id !== editor.itemId)
        .flatMap((item) => itemCombinationKeys(item))
    );
    const conflictLevel = clerkLevels.find((level) => (
      occupiedKeys.has(itemCombinationKey(nextItem, level))
    ));
    if (conflictLevel) {
      editor.error = `该「${model} / ${memory} / ${conflictLevel}」组合已存在，请调整店员等级。`;
      renderOverlay();
      focusFirstModalControl('input[name="item-clerk-level"]');
      return;
    }

    if (editor.itemId) {
      const target = state.editModal.items.find((item) => item.id === editor.itemId);
      if (target) {
        target.model = model;
        target.memory = memory;
        target.clerkLevels = clerkLevels;
        delete target.clerkLevel;
      }
    } else {
      state.itemSequence += 1;
      state.editModal.items.push({
        id: `item-${String(state.itemSequence).padStart(3, '0')}`,
        ...nextItem
      });
    }
    state.editModal.itemEditor = null;
    state.editModal.validationError = '';
    renderOverlay();
  }

  function removeDraftItem(itemId) {
    if (!state.editModal) return;
    state.editModal.items = state.editModal.items.filter((item) => item.id !== itemId);
    if (state.editModal.itemEditor && state.editModal.itemEditor.itemId === itemId) {
      state.editModal.itemEditor = null;
    }
    state.editModal.validationError = '';
    renderOverlay();
    showToast('配置项已从当前编辑内容移除，保存配置后生效');
  }

  function saveEditModal() {
    if (!state.editModal) return;
    if (!isValidBidRule(state.editModal.bidRule)) {
      state.editModal.validationError = '请选择出价规则。';
      renderOverlay();
      return;
    }
    const bidRule = state.editModal.bidRule;
    const groupId = bidRule === 'one_price'
      ? String(state.editModal.groupId || '').trim()
      : '';
    if (bidRule === 'one_price' && groupId && !findPriceChannelConfig(groupId)) {
      state.editModal.validationError = '所选一口价配置组ID无效，请重新选择。';
      renderOverlay();
      focusFirstModalControl('#edit-group-id');
      return;
    }
    const error = validateEditDraft();
    if (error) {
      state.editModal.validationError = error;
      renderOverlay();
      return;
    }
    const isNew = Boolean(state.editModal.isNew);
    let config = isNew ? null : findPlatformConfig(state.editModal.configId);
    if (isNew) {
      state.configSequence += 1;
      config = {
        id: `config-${String(state.configSequence).padStart(3, '0')}`,
        bidRule: '',
        groupId: '',
        platforms: [],
        enabled: false,
        startAt: '',
        endAt: '',
        operator: '运营管理员',
        updatedAt: '刚刚',
        items: []
      };
      platformConfigs.unshift(config);
    }
    if (!config) return;
    config.bidRule = bidRule;
    config.groupId = groupId;
    config.platforms = normalizePlatformSelection(state.editModal.platforms);
    config.enabled = state.editModal.enabled;
    config.startAt = state.editModal.startAt;
    config.endAt = state.editModal.endAt;
    config.items = state.editModal.items.map((item) => ({
      id: item.id,
      model: item.model,
      memory: item.memory,
      clerkLevels: getClerkLevels(item)
    }));
    config.operator = '运营管理员';
    config.updatedAt = '刚刚';
    const platformCount = config.platforms.length;
    const stateText = config.enabled ? '已启用' : '未启用';
    const executionText = config.endAt
      ? `执行时间为 ${executionWindowText(config.startAt, config.endAt)}`
      : '未配置结束时间，长期执行';
    closeEditModal();
    if (isNew) {
      state.filters = { platform: '', status: '', keyword: '' };
      syncFilterForm();
    }
    renderAll();
    showToast(`配置组已${isNew ? '新增' : '保存'}，出价规则为${bidRuleLabel(bidRule)}，${executionText}，关联 ${platformCount} 个平台，当前${stateText}`);
  }

  function updateEditPlatformSummary() {
    if (!state.editModal) return;
    const platforms = normalizePlatformSelection(state.editModal.platforms);
    const count = document.getElementById('edit-platform-count');
    const summaryValue = document.getElementById('edit-summary-platforms');
    const summaryNames = document.getElementById('edit-summary-platform-names');
    if (count) count.textContent = `已选 ${platforms.length} 个`;
    if (summaryValue) summaryValue.textContent = `${platforms.length} 个平台`;
    if (summaryNames) summaryNames.textContent = platforms.length > 0 ? platforms.join('、') : '未选择平台';
  }

  function updateEditGroupSource() {
    if (!state.editModal) return;
    const source = findPriceChannelConfig(state.editModal.groupId);
    const help = document.getElementById('edit-group-id-source');
    if (help) help.textContent = priceChannelSourceText(state.editModal.groupId);
    if (state.editModal.bidRule === 'one_price') {
      const summaryDesc = document.getElementById('edit-summary-bid-desc');
      if (summaryDesc) {
        summaryDesc.textContent = source
          ? `一口价配置组ID：${source.id} · ${source.name}`
          : '一口价配置组ID：未配置';
      }
    }
  }

  function updateEditExecutionSummary() {
    if (!state.editModal) return;
    const summary = document.getElementById('edit-execution-summary');
    const endInput = document.getElementById('edit-end-time');
    if (endInput) endInput.min = state.editModal.startAt || '';
    if (!summary) return;
    summary.textContent = executionWindowText(state.editModal.startAt, state.editModal.endAt);
    summary.classList.toggle('is-long-term', Boolean(state.editModal.startAt && !state.editModal.endAt));
  }

  function updateEditTimeDraft(target) {
    if (!state.editModal) return;
    if (target.id === 'edit-start-time') state.editModal.startAt = target.value;
    if (target.id === 'edit-end-time') state.editModal.endAt = target.value;
    state.editModal.validationError = '';
    const validation = document.getElementById('edit-validation');
    if (validation) {
      validation.textContent = '';
      validation.classList.remove('is-visible');
    }
    updateEditExecutionSummary();
  }

  function updateEditBidRuleSection() {
    if (!state.editModal) return;
    const bidRule = normalizeBidRule(state.editModal.bidRule);
    const isOnePrice = bidRule === 'one_price';
    const isReviewPrice = bidRule === 'review_price';
    const summaryRule = document.getElementById('edit-summary-bid-rule');
    const summaryDesc = document.getElementById('edit-summary-bid-desc');
    const onePriceConfig = document.getElementById('edit-one-price-config');
    if (summaryRule) summaryRule.textContent = bidRuleLabel(bidRule);
    if (summaryDesc) {
      if (isReviewPrice) {
        summaryDesc.textContent = '不关联一口价配置组ID';
      } else if (isOnePrice) {
        const source = findPriceChannelConfig(state.editModal.groupId);
        summaryDesc.textContent = source
          ? `一口价配置组ID：${source.id} · ${source.name}`
          : '一口价配置组ID：未配置';
      } else {
        summaryDesc.textContent = '请选择一口价或审单价';
      }
    }
    if (onePriceConfig) onePriceConfig.hidden = !isOnePrice;
    document.querySelectorAll('.edit-bid-rule-card .bid-rule-option').forEach((option) => {
      const input = option.querySelector('input[name="bid-rule"]');
      option.classList.toggle('is-selected', Boolean(input && input.checked));
    });
  }

  function buildEditItemsMarkup() {
    if (!state.editModal) return '';
    const items = state.editModal.items;
    const rows = items.length > 0
      ? items.map((item) => `
          <tr data-item-id="${escapeHtml(item.id)}">
            <td><span class="model-name">${escapeHtml(item.model)}</span></td>
            <td><span class="memory-chip">${escapeHtml(item.memory)}</span></td>
            <td>${renderLevelBadges(getClerkLevels(item))}</td>
            <td>
              <div class="item-row-actions">
                <button class="item-action" type="button" data-action="edit-item" data-id="${escapeHtml(item.id)}">编辑</button>
                <button class="item-action item-action--danger" type="button" data-action="remove-item" data-id="${escapeHtml(item.id)}">移除</button>
              </div>
            </td>
          </tr>
        `).join('')
      : `
          <tr>
            <td class="edit-empty-cell" colspan="4">
              <strong>暂无配置项</strong>
              <span>可通过「新增配置项」手工添加，或通过「导入配置项」批量导入。</span>
            </td>
          </tr>
        `;

    return `
      <div class="edit-items-table-wrap">
        <table class="edit-items-table">
          <thead>
            <tr><th>机型</th><th>内存</th><th>店员等级</th><th>操作</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function buildItemEditorMarkup() {
    if (!state.editModal || !state.editModal.itemEditor) return '';
    const editor = state.editModal.itemEditor;
    const title = editor.itemId ? '编辑配置项' : '新增配置项';
    return `
      <form class="item-editor" id="item-editor-form">
        <div class="item-editor-head">
          <strong>${title}</strong>
          <span>同一配置组内，机型、内存与任一店员等级组合不可重复。</span>
        </div>
        <div class="item-editor-grid">
          <div class="edit-field">
            <label for="item-model">机型 <span class="required-mark">*</span></label>
            <input id="item-model" name="model" type="text" value="${escapeHtml(editor.model)}" placeholder="例如：iPhone 15 Pro" autocomplete="off" />
          </div>
          <div class="edit-field">
            <label for="item-memory">内存 <span class="required-mark">*</span></label>
            <input id="item-memory" name="memory" type="text" value="${escapeHtml(editor.memory)}" placeholder="例如：256GB" autocomplete="off" />
          </div>
          <div class="edit-field edit-field--full">
            <div class="platform-selection-head">
              <label id="item-clerk-level-label">店员等级 <span class="required-mark">*</span></label>
              <span class="platform-selection-count" id="item-level-count">已选 ${editor.clerkLevels.length} 个</span>
            </div>
            <div class="level-check-grid" role="group" aria-labelledby="item-clerk-level-label">
              ${clerkLevelOptions.map((level) => {
                const checked = editor.clerkLevels.includes(level);
                return `
                  <label class="platform-check-option level-check-option${checked ? ' is-selected' : ''}">
                    <input
                      type="checkbox"
                      name="item-clerk-level"
                      value="${escapeHtml(level)}"
                      ${checked ? 'checked' : ''}
                    />
                    <span>${escapeHtml(level)}</span>
                  </label>
                `;
              }).join('')}
            </div>
            <p class="field-help">可同时选择多个等级；保存时按「机型 + 内存 + 单个等级」逐一校验是否重复。</p>
          </div>
        </div>
        <p class="field-error${editor.error ? ' is-visible' : ''}" id="item-editor-error">${escapeHtml(editor.error)}</p>
        <div class="item-editor-actions">
          <button class="button routing-secondary-button" type="button" data-action="cancel-item-editor">取消</button>
          <button class="button routing-primary-button" type="submit">${editor.itemId ? '保存配置项' : '添加配置项'}</button>
        </div>
      </form>
    `;
  }

  function buildEditModalMarkup() {
    if (!state.editModal) return '';
    const isNew = Boolean(state.editModal.isNew);
    const modelCount = distinctModelCount(state.editModal.items);
    const platforms = normalizePlatformSelection(state.editModal.platforms);
    const bidRule = normalizeBidRule(state.editModal.bidRule);
    const isOnePrice = bidRule === 'one_price';
    const isReviewPrice = bidRule === 'review_price';
    const priceConfig = findPriceChannelConfig(state.editModal.groupId);
    const bidRuleSummary = isOnePrice
      ? (priceConfig ? `一口价配置组ID：${priceConfig.id} · ${priceConfig.name}` : '一口价配置组ID：未配置')
      : (isReviewPrice ? '不关联一口价配置组ID' : '请选择一口价或审单价');
    return `
      <div class="modal-backdrop" data-action="modal-backdrop">
        <section class="modal edit-modal" role="dialog" aria-modal="true" aria-labelledby="edit-modal-title">
          <header class="modal-head">
            <div>
              <h2 id="edit-modal-title">${isNew ? '新增分流配置' : '编辑分流配置'}</h2>
              <p>${isNew ? '选择回收平台与必选出价规则，配置执行时间，并按需添加或导入配置项后保存。' : '一条配置可关联多个回收平台，设置出价规则，并共用同一组「机型 + 内存 + 店员等级（可多选）」配置项。'}</p>
            </div>
            <button class="modal-close" type="button" aria-label="${isNew ? '关闭新增弹窗' : '关闭编辑弹窗'}" data-action="close-edit-modal">×</button>
          </header>

          <div class="modal-body">
            <div class="edit-platform-summary">
              <div>
                <span class="edit-summary-label">回收平台</span>
                <strong id="edit-summary-platforms">${platforms.length} 个平台</strong>
                <small id="edit-summary-platform-names">${escapeHtml(platforms.length > 0 ? platforms.join('、') : '未选择平台')}</small>
              </div>
              <div>
                <span class="edit-summary-label">出价规则</span>
                <strong id="edit-summary-bid-rule">${escapeHtml(bidRuleLabel(bidRule))}</strong>
                <small id="edit-summary-bid-desc">${escapeHtml(bidRuleSummary)}</small>
              </div>
              <div>
                <span class="edit-summary-label">分流机型数量</span>
                <strong>${modelCount} 款</strong>
              </div>
            </div>

            <div class="edit-identity-card">
              <div class="edit-form-grid">
                <div class="edit-field edit-field--full">
                  <div class="platform-selection-head">
                    <label>回收平台 <span class="required-mark">*</span></label>
                    <span class="platform-selection-count" id="edit-platform-count">已选 ${platforms.length} 个</span>
                  </div>
                  <div
                    class="platform-check-grid"
                    role="group"
                    aria-label="选择回收平台"
                    aria-describedby="edit-platform-help"
                    data-platform-source="${escapeHtml(PLATFORM_PARAM_CODE)}"
                  >
                    ${buildPlatformOptions(platforms, 'edit-platform')}
                  </div>
                  <p class="field-help" id="edit-platform-help">可同时选择多个回收平台；选项统一读取系统参数 <code>${escapeHtml(PLATFORM_PARAM_CODE)}</code>，本页不手工新增平台。同一回收平台同一时间仅可存在于一条已启用配置。</p>
                </div>
              </div>
            </div>

            <div class="edit-bid-rule-card">
              <div class="edit-card-head">
                <div>
                  <h3 class="edit-card-title" id="edit-bid-rule-label">出价规则 <span class="required-mark">*</span></h3>
                  <p class="edit-card-desc">必选项；选择一口价时继续维护一口价配置组ID，选择审单价时不关联一口价配置组ID。</p>
                </div>
              </div>
              <div class="bid-rule-grid" role="radiogroup" aria-labelledby="edit-bid-rule-label">
                ${buildBidRuleOptions(bidRule)}
              </div>
              <div class="edit-one-price-config" id="edit-one-price-config"${isOnePrice ? '' : ' hidden'}>
                <div class="edit-field edit-field--full">
                  <label for="edit-group-id">一口价配置组ID（选填）</label>
                  <div class="select-wrap">
                    <select id="edit-group-id" name="groupId" aria-describedby="edit-group-id-source">
                      <option value="">不配置一口价配置组ID（选填）</option>
                      ${buildPriceChannelConfigOptions(state.editModal.groupId)}
                    </select>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m7 9 5 5 5-5" /></svg>
                  </div>
                  <p class="field-help" id="edit-group-id-source">${escapeHtml(priceChannelSourceText(state.editModal.groupId))}</p>
                </div>
              </div>
            </div>

            <div class="edit-execution-time-card">
              <div class="edit-card-head">
                <div>
                  <h3 class="edit-card-title">执行时间</h3>
                  <p class="edit-card-desc">开始时间必填；未配置结束时间则长期执行。</p>
                </div>
                <span class="execution-window-preview${state.editModal.startAt && !state.editModal.endAt ? ' is-long-term' : ''}" id="edit-execution-summary">${escapeHtml(executionWindowText(state.editModal.startAt, state.editModal.endAt))}</span>
              </div>
              <div class="edit-form-grid">
                <div class="edit-field">
                  <label for="edit-start-time">开始时间 <span class="required-mark">*</span></label>
                  <input id="edit-start-time" name="startAt" type="datetime-local" value="${escapeHtml(state.editModal.startAt)}" />
                </div>
                <div class="edit-field">
                  <label for="edit-end-time">结束时间（选填）</label>
                  <input id="edit-end-time" name="endAt" type="datetime-local" value="${escapeHtml(state.editModal.endAt)}" min="${escapeHtml(state.editModal.startAt)}" />
                  <p class="field-help">未配置结束时间则长期执行。</p>
                </div>
              </div>
            </div>

            <div class="config-toggle-card">
              <div class="config-toggle-copy">
                <strong>启用状态</strong>
                <span>开启后该配置组下的回收平台参与订单分流；关闭后保留配置但不生效。</span>
              </div>
              <div class="edit-status-control">
                <button
                  class="routing-switch${state.editModal.enabled ? ' is-on' : ''}"
                  type="button"
                  role="switch"
                  aria-checked="${state.editModal.enabled ? 'true' : 'false'}"
                  aria-label="配置组分流启用状态"
                  data-action="toggle-edit-status"
                ></button>
                <span class="status-copy${state.editModal.enabled ? ' is-on' : ''}">${state.editModal.enabled ? '已启用' : '未启用'}</span>
              </div>
            </div>

            <div class="edit-config-section">
              <div class="edit-items-head">
                <div>
                  <h3 class="edit-section-title">配置项</h3>
                  <p class="edit-section-desc">按「机型 + 内存 + 店员等级（可多选）」维护当前配置组的分流范围。</p>
                </div>
                <div class="edit-items-actions">
                  <button class="button routing-secondary-button" type="button" data-action="add-item">新增配置项</button>
                  <button class="button routing-secondary-button" type="button" data-action="import-edit-items">导入配置项</button>
                </div>
              </div>
              ${buildEditItemsMarkup()}
              ${buildItemEditorMarkup()}
            </div>
            <p class="edit-validation${state.editModal.validationError ? ' is-visible' : ''}" id="edit-validation">${escapeHtml(state.editModal.validationError)}</p>
          </div>

          <footer class="modal-foot">
            <span class="modal-foot-note">${isNew ? '保存后新增一条分流配置，并更新操作人与操作时间；平台、出价规则、执行时间、状态与配置项一起生效。' : '保存后更新操作人为「运营管理员」及操作时间；平台、出价规则、执行时间、状态与配置项一起生效。'}</span>
            <div class="modal-foot-actions">
              <button class="button routing-secondary-button" type="button" data-action="close-edit-modal">取消</button>
              <button class="button routing-primary-button" type="button" data-action="save-edit-config">保存配置</button>
            </div>
          </footer>
        </section>
      </div>
    `;
  }

  function analyzeImportRows(rawRows, platforms, fromEdit = false) {
    const selectedPlatforms = normalizePlatformSelection(platforms);
    const existingItems = fromEdit && state.editModal
      ? state.editModal.items
      : (findPlatformConfigByPlatformSet(selectedPlatforms)?.items || []);
    const existingKeys = new Set(existingItems.flatMap((item) => itemCombinationKeys(item)));

    return rawRows.map((row, index) => {
      const model = String(row.model || '').trim();
      const memory = String(row.memory || '').trim();
      const parsedLevels = parseClerkLevels(row.clerkLevels ?? row.clerkLevel);
      const clerkLevels = normalizeClerkLevels(parsedLevels);
      const unknownLevels = parsedLevels.filter((level) => (
        !clerkLevelOptions.some((option) => normalize(option) === normalize(level))
      ));
      const normalizedRow = {
        model,
        memory,
        clerkLevels,
        importLevels: [],
        previewLevels: parsedLevels
      };
      const errors = [];
      if (!model) errors.push('缺少机型');
      if (!memory) errors.push('缺少内存');
      if (parsedLevels.length === 0) {
        errors.push('缺少店员等级');
      } else if (unknownLevels.length > 0) {
        errors.push(`不支持店员等级：${unknownLevels.join('、')}`);
      }

      if (!fromEdit && selectedPlatforms.length === 0) {
        return {
          index: index + 1,
          ...normalizedRow,
          status: 'error',
          resultText: '待选择回收平台',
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

      const duplicateLevels = clerkLevels.filter((level) => (
        existingKeys.has(itemCombinationKey(normalizedRow, level))
      ));
      const importLevels = clerkLevels.filter((level) => (
        !existingKeys.has(itemCombinationKey(normalizedRow, level))
      ));

      if (importLevels.length === 0) {
        return {
          index: index + 1,
          ...normalizedRow,
          status: 'warn',
          resultText: '组合已存在，将跳过',
          errors: []
        };
      }

      importLevels.forEach((level) => {
        existingKeys.add(itemCombinationKey(normalizedRow, level));
      });

      if (duplicateLevels.length > 0) {
        return {
          index: index + 1,
          ...normalizedRow,
          importLevels,
          status: 'partial',
          resultText: `部分等级已存在，将导入 ${importLevels.join('、')}`,
          errors: []
        };
      }

      return {
        index: index + 1,
        ...normalizedRow,
        importLevels,
        status: 'ok',
        resultText: '校验通过',
        errors: []
      };
    });
  }

  function importAnalysis() {
    if (!state.importModal) return [];
    return analyzeImportRows(
      state.importModal.rawRows,
      state.importModal.platforms,
      state.importModal.fromEdit
    );
  }

  function buildPreviewMarkup() {
    if (!state.importModal || !state.importModal.loaded) return '';
    const analysis = importAnalysis();
    const importableCount = analysis.filter((row) => row.status === 'ok' || row.status === 'partial').length;
    const partialCount = analysis.filter((row) => row.status === 'partial').length;
    const duplicateCount = analysis.filter((row) => row.status === 'warn').length;
    const invalidCount = analysis.filter((row) => row.status === 'error').length;
    const platformReady = state.importModal.fromEdit || state.importModal.platforms.length > 0;
    const resultLabel = !platformReady
      ? '导入预览（待选择平台）'
      : state.importModal.fromEdit
        ? '导入预览（追加到当前配置组）'
        : `导入预览（关联 ${state.importModal.platforms.length} 个平台）`;

    const rowsMarkup = analysis.map((row) => {
      const cssClass = row.status === 'ok'
        ? 'is-ok'
        : row.status === 'warn' || row.status === 'partial'
          ? 'is-warn'
          : 'is-error';
      const previewLevels = row.previewLevels && row.previewLevels.length > 0
        ? row.previewLevels.join('、')
        : '—';
      return `
        <tr>
          <td>${row.index}</td>
          <td>${escapeHtml(row.model || '—')}</td>
          <td>${escapeHtml(row.memory || '—')}</td>
          <td>${escapeHtml(previewLevels)}</td>
          <td><span class="row-result ${cssClass}">${escapeHtml(row.resultText)}</span></td>
        </tr>
      `;
    }).join('');

    return `
      <div class="preview-panel">
        <div class="preview-head">
          <strong>${resultLabel}</strong>
          <div class="preview-stats">
            <span class="preview-stat is-ok">可导入 ${importableCount}</span>
            ${partialCount > 0 ? `<span class="preview-stat is-warn">部分导入 ${partialCount}</span>` : ''}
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

  function updateImportPreview() {
    if (!state.importModal) return;
    const previewSlot = document.getElementById('import-preview-slot');
    const confirmButton = document.getElementById('confirm-import');
    if (previewSlot) previewSlot.innerHTML = buildPreviewMarkup();
    if (confirmButton) {
      const importableCount = importAnalysis().filter((row) => (
        row.status === 'ok' || row.status === 'partial'
      )).length;
      const platformReady = state.importModal.fromEdit || state.importModal.platforms.length > 0;
      confirmButton.disabled = !platformReady || importableCount === 0;
      confirmButton.textContent = importableCount > 0 ? `确认导入 ${importableCount} 条` : '确认导入';
    }
  }

  function buildImportModalMarkup() {
    if (!state.importModal) return '';
    const modal = state.importModal;
    const analysis = modal.loaded ? importAnalysis() : [];
    const importableCount = analysis.filter((row) => row.status === 'ok' || row.status === 'partial').length;
    const stepUploadDone = modal.loaded;
    const platformReady = modal.fromEdit || modal.platforms.length > 0;
    const stepPreviewDone = modal.loaded && platformReady;
    const fileSizeLabel = modal.fileSize > 0
      ? `${Math.max(1, Math.round(modal.fileSize / 1024))} KB`
      : '演示预览数据';

    return `
      <div class="modal-backdrop" data-action="modal-backdrop">
        <section class="modal import-modal" role="dialog" aria-modal="true" aria-labelledby="import-modal-title">
          <header class="modal-head">
            <div>
              <h2 id="import-modal-title">${modal.fromEdit ? '导入配置项' : '导入分流配置'}</h2>
              <p>${modal.fromEdit ? '向当前配置组追加「机型 + 内存 + 店员等级（可多选）」配置项，保存配置后生效。' : '可选择多个回收平台，再导入包含机型、内存与店员等级（可多选）的配置数据。'}</p>
            </div>
            <button class="modal-close" type="button" aria-label="关闭导入弹窗" data-action="close-import-modal">×</button>
          </header>

          <div class="modal-body">
            <div class="import-stepper" aria-label="导入步骤">
              <div class="import-step is-active"><i>1</i><span>${modal.fromEdit ? '确认当前配置组' : '选择回收平台（可多选）'}</span></div>
              <div class="import-step${stepUploadDone ? ' is-done' : ''}"><i>2</i><span>上传分流数据文件</span></div>
              <div class="import-step${stepPreviewDone ? ' is-done' : ''}"><i>3</i><span>校验并确认导入</span></div>
            </div>

            <div class="import-section">
              <div class="modal-field">
                <div class="platform-selection-head">
                  <label>${modal.fromEdit ? '当前配置组关联平台' : '回收平台类型'} ${modal.fromEdit ? '' : '<span class="required-mark">*</span>'}</label>
                  <span class="platform-selection-count" id="import-platform-count">已选 ${modal.platforms.length} 个</span>
                </div>
                <div
                  class="platform-check-grid"
                  role="group"
                  aria-label="选择回收平台"
                  aria-describedby="import-platform-help"
                  data-platform-source="${escapeHtml(PLATFORM_PARAM_CODE)}"
                >
                  ${buildPlatformOptions(modal.platforms, 'import-platform', modal.fromEdit)}
                </div>
                <p class="field-help" id="import-platform-help">选项统一读取系统参数 <code>${escapeHtml(PLATFORM_PARAM_CODE)}</code>，本页不手工新增平台。${modal.fromEdit ? '导入的配置项只会追加到当前编辑草稿，点击「保存配置」后生效。' : '相同平台组合已有配置时追加到该配置组；未匹配时新建配置组。'}</p>
                <p class="field-error${modal.platformError ? ' is-visible' : ''}" id="import-platform-error">${escapeHtml(modal.platformError)}</p>
              </div>
            </div>

            <div class="import-section">
              <div class="modal-section-label">导入文件</div>
              <div class="template-panel">
                <div class="template-meta">
                  <strong>分流配置导入模板</strong>
                  <span>每行对应一条配置项；店员等级可填多个，使用 / 、 或逗号分隔。</span>
                  <div class="column-chips">
                    <span class="column-chip">机型</span>
                    <span class="column-chip">内存</span>
                    <span class="column-chip">店员等级（可多选）</span>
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
            <span class="modal-foot-note">${modal.fromEdit ? '重复的单个等级组合将跳过；多等级数据仅导入未重复等级，保存配置后生效。' : '重复的单个等级组合将跳过；多等级数据仅导入未重复等级，其余按所选平台组合归入配置组。'}</span>
            <div class="modal-foot-actions">
              <button class="button routing-secondary-button" type="button" data-action="close-import-modal">取消</button>
              <button
                class="button routing-primary-button"
                id="confirm-import"
                type="button"
                data-action="confirm-import"
                ${!platformReady || importableCount === 0 ? 'disabled' : ''}
              >${importableCount > 0 ? `确认导入 ${importableCount} 条` : '确认导入'}</button>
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
    if (!state.importModal) return;
    state.importModal.fileName = fileName;
    state.importModal.fileSize = fileSize;
    state.importModal.rawRows = demoImportRows.map((row) => ({ ...row }));
    state.importModal.loaded = true;
    renderOverlay();
    window.requestAnimationFrame(() => {
      const preview = document.getElementById('import-preview-slot');
      if (preview) preview.scrollIntoView({ block: 'nearest' });
    });
  }

  function handleFileSelection(file) {
    if (!file || !state.importModal) return;
    loadDemoPreview(file.name, file.size);
  }

  function removeImportFile() {
    if (!state.importModal) return;
    state.importModal.fileName = '';
    state.importModal.fileSize = 0;
    state.importModal.rawRows = [];
    state.importModal.loaded = false;
    renderOverlay();
  }

  function updatePlatformError(message, focusField = false) {
    if (!state.importModal) return;
    state.importModal.platformError = message;
    const error = document.getElementById('import-platform-error');
    const field = document.querySelector('input[name="import-platform"]');
    if (error) {
      error.textContent = message;
      error.classList.toggle('is-visible', Boolean(message));
    }
    if (focusField && field) field.focus();
  }

  function confirmImport() {
    if (!state.importModal) return;
    const modal = state.importModal;
    const platforms = normalizePlatformSelection(modal.platforms);
    if (!modal.fromEdit && platforms.length === 0) {
      updatePlatformError('请至少选择 1 个回收平台。', true);
      return;
    }

    const analysis = importAnalysis();
    const validRows = analysis.filter((row) => row.status === 'ok' || row.status === 'partial');
    const partialCount = validRows.filter((row) => row.status === 'partial').length;
    const skippedCount = analysis.length - validRows.length;
    if (validRows.length === 0) {
      updatePlatformError(analysis.length > 0 ? '当前文件没有可导入的新配置项。' : '请先上传配置文件。', false);
      return;
    }

    const importedCount = validRows.length;
    const importNotes = [];
    if (partialCount > 0) importNotes.push(`${partialCount} 条仅导入未重复等级`);
    if (skippedCount > 0) importNotes.push(`跳过 ${skippedCount} 条重复或异常数据`);
    const skippedText = importNotes.length > 0 ? `，${importNotes.join('，')}` : '';

    if (modal.fromEdit && state.editModal) {
      validRows.forEach((row) => {
        state.itemSequence += 1;
        state.editModal.items.push({
          id: `item-${String(state.itemSequence).padStart(3, '0')}`,
          model: row.model,
          memory: row.memory,
          clerkLevels: row.importLevels
        });
      });
      state.editModal.validationError = '';
      state.importModal = null;
      renderOverlay();
      showToast(`已向当前配置组导入 ${importedCount} 条配置项${skippedText}`);
      return;
    }

    let config = findPlatformConfigByPlatformSet(platforms);
    if (!config) {
      state.configSequence += 1;
      config = {
        id: `config-${String(state.configSequence).padStart(3, '0')}`,
        bidRule: '',
        groupId: '',
        platforms,
        enabled: false,
        startAt: '',
        endAt: '',
        operator: '运营管理员',
        updatedAt: '刚刚',
        items: []
      };
      platformConfigs.unshift(config);
    }

    validRows.forEach((row) => {
      state.itemSequence += 1;
      config.items.push({
        id: `item-${String(state.itemSequence).padStart(3, '0')}`,
        model: row.model,
        memory: row.memory,
        clerkLevels: row.importLevels
      });
    });
    config.operator = '运营管理员';
    config.updatedAt = '刚刚';

    state.importModal = null;
    state.filters = { platform: '', status: '', keyword: '' };
    syncFilterForm();
    renderAll();
    renderOverlay();
    showToast(`已向 ${platforms.join('、')} 导入 ${importedCount} 条配置项${skippedText}`);
  }

  function downloadTemplate() {
    const lines = [
      '机型,内存,店员等级',
      'iPhone 15,128GB,A级',
      '华为 Mate 60 Pro,256GB,A级、B级',
      '荣耀 Magic6,256GB,B级/C级'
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
    if ((!state.importModal && !state.editModal) || event.key !== 'Tab') return;
    const modal = elements.overlayRoot.querySelector('.modal');
    if (!modal) return;
    const focusable = Array.from(
      modal.querySelectorAll('button:not([disabled]), select:not([disabled]), input:not([type="hidden"]):not([disabled]), [tabindex="0"]')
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
    if (action === 'open-create-config') {
      openCreateModal();
      return;
    }
    if (action === 'edit-config') {
      openEditModal(actionElement.dataset.id);
      return;
    }
    if (action === 'close-edit-modal') {
      closeEditModal();
      return;
    }
    if (action === 'toggle-edit-status' && state.editModal) {
      state.editModal.enabled = !state.editModal.enabled;
      state.editModal.validationError = '';
      renderOverlay();
      return;
    }
    if (action === 'add-item') {
      startItemEditor();
      return;
    }
    if (action === 'edit-item') {
      startItemEditor(actionElement.dataset.id);
      return;
    }
    if (action === 'cancel-item-editor') {
      cancelItemEditor();
      return;
    }
    if (action === 'remove-item') {
      removeDraftItem(actionElement.dataset.id);
      return;
    }
    if (action === 'import-edit-items' && state.editModal) {
      openImportModal(state.editModal.platforms, { fromEdit: true });
      return;
    }
    if (action === 'save-edit-config') {
      saveEditModal();
      return;
    }
    if (action === 'close-import-modal') {
      closeImportModal();
      return;
    }
    if (action === 'download-template') {
      event.preventDefault();
      downloadTemplate();
      return;
    }
    if (action === 'modal-backdrop' && event.target === actionElement) {
      if (state.importModal) closeImportModal();
      else if (state.editModal) closeEditModal();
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

  document.addEventListener('submit', (event) => {
    if (event.target.id === 'item-editor-form') {
      event.preventDefault();
      saveItemEditor();
    }
  });

  document.addEventListener('input', (event) => {
    if (state.editModal && (event.target.id === 'edit-start-time' || event.target.id === 'edit-end-time')) {
      updateEditTimeDraft(event.target);
      return;
    }
    if (!state.editModal || !state.editModal.itemEditor) return;
    if (event.target.id === 'item-model') state.editModal.itemEditor.model = event.target.value;
    if (event.target.id === 'item-memory') state.editModal.itemEditor.memory = event.target.value;
  });

  document.addEventListener('change', (event) => {
    if (state.editModal && (event.target.id === 'edit-start-time' || event.target.id === 'edit-end-time')) {
      updateEditTimeDraft(event.target);
      return;
    }
    if (event.target.name === 'bid-rule' && state.editModal) {
      state.editModal.bidRule = event.target.value;
      state.editModal.validationError = '';
      const validation = document.getElementById('edit-validation');
      if (validation) {
        validation.textContent = '';
        validation.classList.remove('is-visible');
      }
      updateEditBidRuleSection();
      updateEditGroupSource();
      return;
    }
    if (event.target.id === 'edit-group-id' && state.editModal) {
      state.editModal.groupId = event.target.value;
      state.editModal.validationError = '';
      const validation = document.getElementById('edit-validation');
      if (validation) {
        validation.textContent = '';
        validation.classList.remove('is-visible');
      }
      updateEditGroupSource();
      return;
    }
    if (event.target.name === 'edit-platform' && state.editModal) {
      const option = event.target.closest('.platform-check-option');
      if (option) option.classList.toggle('is-selected', event.target.checked);
      state.editModal.platforms = normalizePlatformSelection(
        Array.from(document.querySelectorAll('input[name="edit-platform"]:checked')).map((input) => input.value)
      );
      state.editModal.validationError = '';
      const validation = document.getElementById('edit-validation');
      if (validation) {
        validation.textContent = '';
        validation.classList.remove('is-visible');
      }
      updateEditPlatformSummary();
      return;
    }
    if (event.target.name === 'import-platform' && state.importModal) {
      const option = event.target.closest('.platform-check-option');
      if (option) option.classList.toggle('is-selected', event.target.checked);
      state.importModal.platforms = normalizePlatformSelection(
        Array.from(document.querySelectorAll('input[name="import-platform"]:checked')).map((input) => input.value)
      );
      const count = document.getElementById('import-platform-count');
      if (count) count.textContent = `已选 ${state.importModal.platforms.length} 个`;
      if (state.importModal.platforms.length > 0) updatePlatformError('');
      updateImportPreview();
      return;
    }
    if (event.target.name === 'item-clerk-level' && state.editModal && state.editModal.itemEditor) {
      const option = event.target.closest('.level-check-option');
      if (option) option.classList.toggle('is-selected', event.target.checked);
      state.editModal.itemEditor.clerkLevels = normalizeClerkLevels(
        Array.from(document.querySelectorAll('input[name="item-clerk-level"]:checked')).map((input) => input.value)
      );
      const count = document.getElementById('item-level-count');
      if (count) count.textContent = `已选 ${state.editModal.itemEditor.clerkLevels.length} 个`;
      state.editModal.itemEditor.error = '';
      const error = document.getElementById('item-editor-error');
      if (error) {
        error.textContent = '';
        error.classList.remove('is-visible');
      }
      return;
    }
    if (event.target.id === 'import-file') {
      const file = event.target.files && event.target.files[0];
      handleFileSelection(file);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!state.importModal && !state.editModal) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (state.importModal) {
        closeImportModal();
      } else if (state.editModal && state.editModal.itemEditor) {
        cancelItemEditor();
      } else {
        closeEditModal();
      }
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

  renderPlatformFilterOptions();
  syncFilterForm();
  renderAll();
})();

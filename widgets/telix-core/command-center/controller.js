self.onInit = function () {
  const ctx = self.ctx;
  const container = ctx.$container && ctx.$container[0];
  if (!container) return;

  const root = container.querySelector('#tcc-root');
  if (!root) return;

  const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
  const FIFTEEN_DAYS_MS = 15 * 24 * 60 * 60 * 1000;

  // Configurações do Widget (Fase 4 / Fase 7 / Fase 9 — Settings Schema)
  const rawSettings = ctx.settings || {};
  const hiddenProfilesSet = new Set(
    String(rawSettings.hiddenAssetProfiles || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );

  // Compila padrões com curinga '*' em RegExp segura (case-insensitive)
  function compileWildcardRegexes(csv) {
    return String(csv || '')
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean)
      .map((pattern) => {
        const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
        return new RegExp(`^${escaped}$`, 'i');
      });
  }

  const hiddenAssetRegexes = compileWildcardRegexes(rawSettings.hiddenAssets);
  const hiddenDeviceRegexes = compileWildcardRegexes(rawSettings.hiddenDevices);

  // Mapa de apelidos de grupos (SIGLA=Nome Bonito)
  const groupAliasesMap = new Map();
  String(rawSettings.groupAliases || '')
    .split(',')
    .map((pair) => pair.trim())
    .filter(Boolean)
    .forEach((pair) => {
      const eqIdx = pair.indexOf('=');
      if (eqIdx <= 0) return;
      const key = pair.slice(0, eqIdx).trim().toLowerCase();
      const label = pair.slice(eqIdx + 1).trim();
      if (key && label) groupAliasesMap.set(key, label);
    });

  const validGroupingModes = ['profile', 'prefix', 'attribute'];
  const groupingMode = validGroupingModes.includes(rawSettings.groupingMode)
    ? rawSettings.groupingMode
    : 'profile';
  const prefixSeparator = String(rawSettings.prefixSeparator || '-');
  const groupAttributeKey = String(rawSettings.groupAttributeKey || 'estrutura').trim();

  const telemetryRulesByProfile = new Map();
  const configuredTelemetryKeys = new Set();
  if (Array.isArray(rawSettings.profileTelemetryRules)) {
    rawSettings.profileTelemetryRules.forEach((rule) => {
      if (!rule || !rule.profileName || !rule.keys) return;
      const profileKey = String(rule.profileName).trim().toLowerCase();
      const keys = String(rule.keys)
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);
      if (!profileKey || !keys.length) return;
      const labels = String(rule.labels || '')
        .split(',')
        .map((l) => l.trim());
      const unit = String(rule.unit || '').trim();
      const decNum = Number(rule.decimals);
      const decimals = Number.isFinite(decNum) ? Math.min(4, Math.max(0, Math.round(decNum))) : 2;
      telemetryRulesByProfile.set(profileKey, { keys, labels, unit, decimals });
      keys.forEach((k) => configuredTelemetryKeys.add(k));
    });
  }

  const settings = {
    showDataloggersTab: rawSettings.showDataloggersTab !== false,
    autoRefreshSeconds:
      typeof rawSettings.autoRefreshSeconds === 'number' && rawSettings.autoRefreshSeconds >= 0
        ? rawSettings.autoRefreshSeconds
        : 60,
    groupingMode,
    prefixSeparator,
    groupAttributeKey,
    groupAliasesMap,
    hiddenProfilesSet,
    hiddenAssetRegexes,
    hiddenDeviceRegexes,
    includeSystemAlarms: rawSettings.includeSystemAlarms === true,
    telemetryRulesByProfile,
    configuredTelemetryKeys
  };
  let autoRefreshTimer = null;

  const isStructureMode = settings.groupingMode !== 'profile';

  function isAssetHiddenByName(name) {
    if (!settings.hiddenAssetRegexes.length) return false;
    const clean = String(name || '').trim();
    return settings.hiddenAssetRegexes.some((rx) => rx.test(clean));
  }

  function isDeviceHiddenByName(name) {
    if (!settings.hiddenDeviceRegexes.length) return false;
    const clean = String(name || '').trim();
    return settings.hiddenDeviceRegexes.some((rx) => rx.test(clean));
  }

  function resolveAssetGroup(name, profile, sa, attr) {
    let groupKey = profile;
    if (settings.groupingMode === 'prefix') {
      const sep = settings.prefixSeparator || '-';
      const cleanName = String(name || '').trim();
      const sepIdx = cleanName.indexOf(sep);
      if (sepIdx > 0) {
        const prefix = cleanName.slice(0, sepIdx).trim();
        groupKey = prefix || 'Outros';
      } else {
        groupKey = 'Outros';
      }
    } else if (settings.groupingMode === 'attribute') {
      const attrKey = settings.groupAttributeKey;
      const rawVal =
        (attrKey && sa && sa[attrKey] && sa[attrKey].value) ||
        (attrKey && attr && attr[attrKey] && attr[attrKey].value) ||
        '';
      const cleanVal = String(rawVal || '').trim();
      groupKey = cleanVal || 'Outros';
    }
    const alias = settings.groupAliasesMap.get(String(groupKey).trim().toLowerCase());
    return {
      groupKey,
      groupLabel: alias || groupKey
    };
  }

  // Estado global do Command Center
  const state = {
    isDestroyed: false,
    isLoading: false,
    lastUpdated: null,
    assets: [],
    assetsByProfile: {}, // { [profileName]: Asset[] }
    assetsByGroup: {},   // { [groupLabel]: Asset[] }
    devices: [],
    alarms: [],
    kpis: {
      totalAssets: 0,
      assetProfileCount: 0,
      geoAssets: 0,
      totalAlarms: 0,
      criticalAlarms: 0,
      warningAlarms: 0,
      totalDevices: 0,
      onlineDevices: 0,
      offlineDevices: 0,
      lowBatteryDevices: 0,
      active24hAssets: 0
    }
  };

  // Referências DOM
  const els = {
    statusDot: root.querySelector('#tcc-status-dot'),
    lastUpdated: root.querySelector('#tcc-last-updated'),
    btnRefresh: root.querySelector('#tcc-btn-refresh'),
    errorBanner: root.querySelector('#tcc-error-banner'),
    errorMessage: root.querySelector('#tcc-error-message'),
    btnRetry: root.querySelector('#tcc-btn-retry'),

    valAssets: root.querySelector('#tcc-val-assets'),
    pillAssetTypes: root.querySelector('#tcc-pill-asset-types'),
    footAssets: root.querySelector('#tcc-foot-assets'),

    valAlarms: root.querySelector('#tcc-val-alarms'),
    pillsAlarms: root.querySelector('#tcc-pills-alarms'),
    footAlarms: root.querySelector('#tcc-foot-alarms'),

    valDevices: root.querySelector('#tcc-val-devices'),
    pillDevices: root.querySelector('#tcc-pill-devices'),
    footDevices: root.querySelector('#tcc-foot-devices'),

    valActivity: root.querySelector('#tcc-val-activity'),
    pillActivity: root.querySelector('#tcc-pill-activity'),
    footActivity: root.querySelector('#tcc-foot-activity'),

    mapGeoPill: root.querySelector('#tcc-map-geo-pill'),
    popover: root.querySelector('#tcc-popover'),
    kpiCards: root.querySelectorAll('.tcc-kpi-card[data-kpi]'),

    // Fase 2: Mapa Geotécnico
    mapCanvas: root.querySelector('#tcc-map-canvas'),
    mapFilters: root.querySelector('#tcc-map-filters'),
    mapSearch: root.querySelector('#tcc-map-search'),
    searchResults: root.querySelector('#tcc-search-results'),
    btnFitBounds: root.querySelector('#tcc-btn-fit-bounds'),
    mapEmpty: root.querySelector('#tcc-map-empty'),

    // Fase 3: Central Operacional em Abas
    tabButtons: root.querySelectorAll('.tcc-tab-btn[data-tab]'),
    tabCountAlarms: root.querySelector('#tcc-tab-count-alarms'),
    tabCountProfiles: root.querySelector('#tcc-tab-count-profiles'),
    tabCountDevices: root.querySelector('#tcc-tab-count-devices'),
    paneAlarms: root.querySelector('#tcc-pane-alarms'),
    paneProfiles: root.querySelector('#tcc-pane-profiles'),
    paneDevices: root.querySelector('#tcc-pane-devices')
  };

  // --- FASE 10: CLASSIFICAÇÃO OFICIAL DE ALARMES TELIX ---
  const GEO_ALARM_TYPES = new Map([
    ['emergência', 0],
    ['emergencia', 0],
    ['alerta', 1],
    ['atenção', 2],
    ['atencao', 2]
  ]);
  const OP_ASSET_ALARM_TYPES = new Set([
    'inatividade',
    'pacote sem dados',
    'anomalia no valor de temperatura'
  ]);
  const OP_DEVICE_ALARM_TYPES = new Set([
    'inatividade',
    'bateria baixa'
  ]);

  function classifyAlarm(alarm) {
    const rawType = String((alarm && alarm.type) || '').trim().toLowerCase();
    const entityType = (alarm && alarm.originator && alarm.originator.entityType) || '';

    if (entityType === 'ASSET') {
      if (GEO_ALARM_TYPES.has(rawType)) {
        return {
          category: 'geotechnical',
          catOrder: 0,
          geoRank: GEO_ALARM_TYPES.get(rawType),
          isEmergency: GEO_ALARM_TYPES.get(rawType) === 0
        };
      }
      if (OP_ASSET_ALARM_TYPES.has(rawType)) {
        return { category: 'operational', catOrder: 1, geoRank: 9, isEmergency: false };
      }
    } else if (entityType === 'DEVICE') {
      if (OP_DEVICE_ALARM_TYPES.has(rawType)) {
        return { category: 'operational', catOrder: 1, geoRank: 9, isEmergency: false };
      }
    }

    return { category: 'system', catOrder: 2, geoRank: 9, isEmergency: false };
  }

  function pickSmartDefaultReading(profile, tsScope) {
    const pLower = String(profile || '').trim().toLowerCase();
    let priorityList;

    if (pLower === 'vw') {
      priorityList = [
        { key: 'cota_comp', label: 'Cota Comp.', unit: 'm' },
        { key: 'cota', label: 'Cota N.A.', unit: 'm' },
        { key: 'nivel', label: 'Nível', unit: 'm' }
      ];
    } else if (pLower === 'ina_manual') {
      priorityList = [
        { key: 'cota', label: 'Cota N.A.', unit: 'm' },
        { key: 'nivel', label: 'Nível', unit: 'm' }
      ];
    } else if (/tilt[ií]metro/i.test(pLower)) {
      priorityList = [
        { key: 'degrees', label: 'Inclinação', unit: '°' }
      ];
    } else if (/crackmeter/i.test(pLower)) {
      priorityList = [
        { key: 'mm', label: 'Abertura', unit: 'mm' }
      ];
    } else {
      priorityList = [
        { key: 'cota_comp', label: 'Cota Comp.', unit: 'm' },
        { key: 'cota', label: 'Cota N.A.', unit: 'm' },
        { key: 'degrees', label: 'Inclinação', unit: '°' },
        { key: 'mm', label: 'Abertura', unit: 'mm' },
        { key: 'nivel', label: 'Nível', unit: 'm' },
        { key: 'pressao', label: 'Pressão', unit: '' },
        { key: 'leitura', label: 'Leitura', unit: '' },
        { key: 'temperatura', label: 'Temperatura', unit: '°C' }
      ];
    }

    for (let i = 0; i < priorityList.length; i++) {
      const spec = priorityList[i];
      const entry = tsScope[spec.key];
      if (!entry || entry.value === undefined || entry.value === null || entry.value === '') continue;
      const num = toNumber(entry.value);
      if (num === null) continue;
      const valStr = num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const valueWithUnit = spec.unit ? `${valStr} ${spec.unit}` : valStr;
      return {
        key: spec.key,
        label: spec.label,
        unit: spec.unit,
        value: num,
        ts: toNumber(entry.ts) || 0,
        valueWithUnit,
        formatted: `${spec.label}: ${valueWithUnit}`
      };
    }
    return null;
  }

  function extractWellMeta(profile, sa, attr, tsScope) {
    const bocaInfo = pickFirstNumber([sa, attr, tsScope], ['cota_boca_poco']);
    const fundoInfo = pickFirstNumber([sa, attr, tsScope], ['cota_fundo']);
    const sensorInfo = pickFirstNumber([sa, attr, tsScope], ['cota_sensor']);

    const readFlag = (key) => {
      const raw = (sa && sa[key] && sa[key].value !== undefined)
        ? sa[key].value
        : (attr && attr[key] && attr[key].value !== undefined ? attr[key].value : null);
      return toBool(raw);
    };
    const readLimit = (flagKey, valKey) => {
      if (!readFlag(flagKey)) return null;
      const info = pickFirstNumber([sa, attr], [valKey]);
      return info ? info.value : null;
    };

    const cotaEntry = pickFirstNumber([tsScope], ['cota_comp', 'cota']);
    const boca = bocaInfo ? bocaInfo.value : null;
    const fundo = fundoInfo ? fundoInfo.value : null;
    const sensor = sensorInfo ? sensorInfo.value : null;
    const cotaVal = cotaEntry ? cotaEntry.value : null;
    const isVW = String(profile || '').trim().toLowerCase() === 'vw';

    return {
      boca,
      fundo,
      sensor: isVW ? sensor : null,
      cotaVal,
      valid: cotaVal !== null && fundo !== null && boca !== null && boca > fundo,
      limits: {
        atencao: readLimit('a_limite_atencao_flag', 'a_limite_atencao'),
        alerta: readLimit('a_limite_alerta_flag', 'a_limite_alerta'),
        emergencia: readLimit('a_limite_emergencia_flag', 'a_limite_emergencia')
      }
    };
  }

  // Estado da Central Operacional (Fase 3 / Fase 6 / Fase 9.5 / Fase 10)
  const centerState = {
    activeTab: 'alarms',
    alarmFilter: 'all',  // 'all' | 'geotechnical' | 'operational' | 'unack' | 'system'
    deviceFilter: 'all', // 'all' | 'online' | 'offline' | 'lowbat'
    expandedDeviceId: null,
    deviceRelationsCache: new Map() // deviceId -> Array<{ name, type }>
  };

  const SEVERITY_ORDER = {
    CRITICAL: 0,
    MAJOR: 1,
    MINOR: 2,
    WARNING: 3,
    INDETERMINATE: 4
  };

  const SEVERITY_META = {
    CRITICAL: { label: 'Crítico', pillClass: 'tcc-pill-red' },
    MAJOR: { label: 'Atenção', pillClass: 'tcc-pill-amber' },
    MINOR: { label: 'Atenção', pillClass: 'tcc-pill-amber' },
    WARNING: { label: 'Aviso', pillClass: 'tcc-pill-amber' },
    INDETERMINATE: { label: 'Aviso', pillClass: 'tcc-pill-neutral' }
  };

  // Estado do Mapa (Fase 2 / Fase 8 — Satélite fixo)
  const mapState = {
    map: null,
    markersLayer: null,
    markersById: new Map(),
    selectedProfile: 'ALL',
    hasFittedOnce: false
  };

  const STATUS_META = {
    normal: { label: 'Normal', color: '#059669', pillClass: 'tcc-pill-green' },
    attention: { label: 'Atenção', color: '#D97706', pillClass: 'tcc-pill-amber' },
    critical: { label: 'Crítico', color: '#DC2626', pillClass: 'tcc-pill-red' },
    inactive: { label: 'Inativo', color: '#64748B', pillClass: 'tcc-pill-neutral' }
  };

  // Controle de subscriptions e listeners para limpeza no onDestroy
  const activeSubscriptions = new Set();

  function trackSub(obs) {
    return new Promise((resolve, reject) => {
      if (state.isDestroyed) {
        reject(new Error('Widget destroyed'));
        return;
      }
      const sub = obs.subscribe({
        next: (res) => {
          activeSubscriptions.delete(sub);
          resolve(res);
        },
        error: (err) => {
          activeSubscriptions.delete(sub);
          reject(err);
        }
      });
      activeSubscriptions.add(sub);
    });
  }

  function httpGet(url) {
    return trackSub(ctx.http.get(url));
  }

  function httpPost(url, body) {
    return trackSub(ctx.http.post(url, body));
  }

  // Helpers de parsing
  function toNumber(val) {
    if (val === null || val === undefined || val === '') return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  }

  function toBool(val) {
    return val === true || val === 'true' || val === 1 || val === '1';
  }

  function pickFirstNumber(sources, keys) {
    for (let s = 0; s < sources.length; s++) {
      const obj = sources[s];
      if (!obj) continue;
      for (let k = 0; k < keys.length; k++) {
        const entry = obj[keys[k]];
        if (entry && entry.value !== undefined && entry.value !== null && entry.value !== '') {
          const num = toNumber(entry.value);
          if (num !== null) return { value: num, key: keys[k], ts: toNumber(entry.ts) };
        }
      }
    }
    return null;
  }

  function getLatestTimestamp(latestObj) {
    let maxTs = 0;
    if (!latestObj) return 0;

    // 1. Verificar campos explícitos de timestamp (ex: at_ts, lastActivityTime)
    const sa = latestObj.SERVER_ATTRIBUTE || {};
    const explicitKeys = ['lastActivityTime', 'at_ts'];
    explicitKeys.forEach((k) => {
      if (sa[k] && sa[k].value) {
        const v = toNumber(sa[k].value);
        if (v && v > maxTs) maxTs = v;
      }
    });

    // 2. Verificar timestamps das chaves de TIME_SERIES retornadas
    const tsScope = latestObj.TIME_SERIES || {};
    Object.keys(tsScope).forEach((k) => {
      const entry = tsScope[k];
      if (entry) {
        const entryTs = toNumber(entry.ts);
        if (entryTs && entryTs > maxTs) maxTs = entryTs;
      }
    });

    return maxTs;
  }

  function evaluateBattery(battInfo, lbatRaw) {
    const externalPower = Boolean(battInfo && battInfo.value <= 0);
    if (externalPower) {
      return { externalPower: true, lowBattery: false };
    }
    if (lbatRaw !== null && lbatRaw !== undefined && lbatRaw !== '') {
      return { externalPower: false, lowBattery: toBool(lbatRaw) };
    }
    if (battInfo && battInfo.value !== null) {
      const val = battInfo.value;
      return { externalPower: false, lowBattery: val > 0 && val < 3.2 };
    }
    return { externalPower: false, lowBattery: false };
  }

  function formatTime(date) {
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  function formatDateTime(ts) {
    if (!ts) return 'Sem registro';
    const d = new Date(Number(ts));
    if (isNaN(d.getTime())) return 'Sem registro';
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatRelativeTime(ts) {
    if (!ts) return '--';
    const diffMs = Math.max(0, Date.now() - Number(ts));
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'agora';
    if (mins < 60) return `há ${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `há ${hours}h`;
    const days = Math.floor(hours / 24);
    return `há ${days}d`;
  }

  function formatBattery(device) {
    if (device.externalPower) return 'Fonte Ext.';
    if (device.battery === null || device.battery === undefined) return '--';
    const key = (device.batteryKey || '').toLowerCase();
    if (key.includes('vbat') || key.includes('tensao') || key.includes('volt')) {
      return `${device.battery.toFixed(2)} V`;
    }
    return `${Math.round(device.battery)}%`;
  }

  // --- AUTO-DESCOBERTA DE DADOS VIA API INTERNA ---
  async function fetchAllEntitiesQuery(baseQuery) {
    const results = [];
    let page = 0;
    const pageSize = 500;
    let hasNext = true;

    while (hasNext && !state.isDestroyed) {
      const query = Object.assign({}, baseQuery, {
        pageLink: Object.assign({}, baseQuery.pageLink, { page, pageSize })
      });
      const res = await httpPost('/api/entitiesQuery/find', query);
      const data = (res && res.data) || [];
      for (let i = 0; i < data.length; i++) {
        results.push(data[i]);
      }
      hasNext = Boolean(res && res.hasNext) && page < 20;
      page += 1;
    }
    return results;
  }

  async function discoverAssets() {
    const defaultTsKeys = [
      'at_ts', 'cota_comp', 'cota', 'nivel', 'degrees', 'mm',
      'pressao', 'temperatura', 'leitura',
      'cota_boca_poco', 'cota_fundo', 'cota_sensor'
    ];
    const allTsKeysSet = new Set(defaultTsKeys);
    settings.configuredTelemetryKeys.forEach((k) => allTsKeysSet.add(k));

    const latestValues = [
      { type: 'SERVER_ATTRIBUTE', key: 'latitude' },
      { type: 'SERVER_ATTRIBUTE', key: 'longitude' },
      { type: 'SERVER_ATTRIBUTE', key: 'lat' },
      { type: 'SERVER_ATTRIBUTE', key: 'lng' },
      { type: 'SERVER_ATTRIBUTE', key: 'lon' },
      { type: 'SERVER_ATTRIBUTE', key: 'lastActivityTime' },
      { type: 'SERVER_ATTRIBUTE', key: 'at_ts' },
      { type: 'SERVER_ATTRIBUTE', key: 'cota_boca_poco' },
      { type: 'SERVER_ATTRIBUTE', key: 'cota_fundo' },
      { type: 'SERVER_ATTRIBUTE', key: 'cota_sensor' },
      { type: 'SERVER_ATTRIBUTE', key: 'a_limite_atencao_flag' },
      { type: 'SERVER_ATTRIBUTE', key: 'a_limite_alerta_flag' },
      { type: 'SERVER_ATTRIBUTE', key: 'a_limite_emergencia_flag' },
      { type: 'SERVER_ATTRIBUTE', key: 'a_limite_atencao' },
      { type: 'SERVER_ATTRIBUTE', key: 'a_limite_alerta' },
      { type: 'SERVER_ATTRIBUTE', key: 'a_limite_emergencia' },
      { type: 'ATTRIBUTE', key: 'latitude' },
      { type: 'ATTRIBUTE', key: 'longitude' },
      { type: 'ATTRIBUTE', key: 'lat' },
      { type: 'ATTRIBUTE', key: 'lng' },
      { type: 'ATTRIBUTE', key: 'cota_boca_poco' },
      { type: 'ATTRIBUTE', key: 'cota_fundo' },
      { type: 'ATTRIBUTE', key: 'cota_sensor' },
      { type: 'ATTRIBUTE', key: 'a_limite_atencao_flag' },
      { type: 'ATTRIBUTE', key: 'a_limite_alerta_flag' },
      { type: 'ATTRIBUTE', key: 'a_limite_emergencia_flag' },
      { type: 'ATTRIBUTE', key: 'a_limite_atencao' },
      { type: 'ATTRIBUTE', key: 'a_limite_alerta' },
      { type: 'ATTRIBUTE', key: 'a_limite_emergencia' }
    ];
    if (settings.groupingMode === 'attribute' && settings.groupAttributeKey) {
      latestValues.push({ type: 'SERVER_ATTRIBUTE', key: settings.groupAttributeKey });
      latestValues.push({ type: 'ATTRIBUTE', key: settings.groupAttributeKey });
    }
    allTsKeysSet.forEach((k) => {
      latestValues.push({ type: 'TIME_SERIES', key: k });
    });

    const raw = await fetchAllEntitiesQuery({
      entityFilter: { type: 'entityType', entityType: 'ASSET' },
      entityFields: [
        { type: 'ENTITY_FIELD', key: 'name' },
        { type: 'ENTITY_FIELD', key: 'type' },
        { type: 'ENTITY_FIELD', key: 'label' }
      ],
      latestValues,
      pageLink: {
        sortOrder: { key: { type: 'ENTITY_FIELD', key: 'name' }, direction: 'ASC' }
      }
    });

    const now = Date.now();
    const byProfile = {};
    const byGroup = {};
    const hiddenAssetIds = new Set();
    const assets = [];

    raw.forEach((item) => {
      const ef = (item.latest && item.latest.ENTITY_FIELD) || {};
      const sa = (item.latest && item.latest.SERVER_ATTRIBUTE) || {};
      const attr = (item.latest && item.latest.ATTRIBUTE) || {};
      const tsScope = (item.latest && item.latest.TIME_SERIES) || {};

      const id = item.entityId && item.entityId.id;
      const name = (ef.name && ef.name.value) || 'Sem nome';
      const profile = (ef.type && ef.type.value) || 'Sem Perfil';
      const profileLower = profile.trim().toLowerCase();

      // Ignorar perfis ocultos ou ativos que casam com hiddenAssets (curinga *)
      if (settings.hiddenProfilesSet.has(profileLower) || isAssetHiddenByName(name)) {
        if (id) hiddenAssetIds.add(id);
        return;
      }

      const groupInfo = resolveAssetGroup(name, profile, sa, attr);

      const isManual = /manual/i.test(profile);
      const latInfo = pickFirstNumber([sa, attr], ['latitude', 'lat']);
      const lngInfo = pickFirstNumber([sa, attr], ['longitude', 'lng', 'lon']);
      const lastTs = getLatestTimestamp(item.latest);
      const active24h = lastTs > 0 && (now - lastTs) <= TWENTY_FOUR_HOURS_MS;
      const active15d = lastTs > 0 && (now - lastTs) <= FIFTEEN_DAYS_MS;

      // Regras configuradas por perfil (Fase 7) ou fallback padrão
      const rule = settings.telemetryRulesByProfile.get(profileLower) || null;
      const hasTelemetryRule = Boolean(rule);
      const configuredReadings = [];
      let lastReading = null;

      if (rule) {
        rule.keys.forEach((rk, idx) => {
          const entry = tsScope[rk];
          if (!entry || entry.value === undefined || entry.value === null || entry.value === '') return;
          const label = (rule.labels[idx] && rule.labels[idx].trim()) || rk;
          const num = toNumber(entry.value);
          let valStr;
          if (num !== null) {
            valStr = num.toLocaleString('pt-BR', {
              minimumFractionDigits: rule.decimals,
              maximumFractionDigits: rule.decimals
            });
          } else {
            valStr = String(entry.value);
          }
          const formatted = rule.unit ? `${valStr} ${rule.unit}` : valStr;
          configuredReadings.push({ key: rk, label, formatted });
        });
      } else {
        lastReading = pickSmartDefaultReading(profile, tsScope);
      }

      const wellMeta = extractWellMeta(profile, sa, attr, tsScope);

      const asset = {
        id,
        name,
        label: (ef.label && ef.label.value) || '',
        profile,
        groupKey: groupInfo.groupKey,
        groupLabel: groupInfo.groupLabel,
        isManual,
        latitude: latInfo ? latInfo.value : null,
        longitude: lngInfo ? lngInfo.value : null,
        hasCoords: Boolean(latInfo && lngInfo),
        lastActivityTs: lastTs || null,
        active24h,
        active15d,
        hasTelemetryRule,
        configuredReadings,
        lastReading,
        wellMeta
      };

      if (!byProfile[profile]) byProfile[profile] = [];
      byProfile[profile].push(asset);
      if (!byGroup[groupInfo.groupLabel]) byGroup[groupInfo.groupLabel] = [];
      byGroup[groupInfo.groupLabel].push(asset);
      assets.push(asset);
    });

    return { assets, byProfile, byGroup, hiddenAssetIds };
  }

  async function discoverDevices() {
    const raw = await fetchAllEntitiesQuery({
      entityFilter: { type: 'entityType', entityType: 'DEVICE' },
      entityFields: [
        { type: 'ENTITY_FIELD', key: 'name' },
        { type: 'ENTITY_FIELD', key: 'type' },
        { type: 'ENTITY_FIELD', key: 'label' }
      ],
      latestValues: [
        { type: 'SERVER_ATTRIBUTE', key: 'active' },
        { type: 'SERVER_ATTRIBUTE', key: 'lastActivityTime' },
        { type: 'TIME_SERIES', key: 'battery' },
        { type: 'TIME_SERIES', key: 'bateria' },
        { type: 'TIME_SERIES', key: 'batteryLevel' },
        { type: 'TIME_SERIES', key: 'vbat' },
        { type: 'TIME_SERIES', key: 'VBat' },
        { type: 'TIME_SERIES', key: 'tensao_bateria' },
        { type: 'TIME_SERIES', key: 'lbat' },
        { type: 'ATTRIBUTE', key: 'battery' },
        { type: 'ATTRIBUTE', key: 'bateria' },
        { type: 'ATTRIBUTE', key: 'vbat' },
        { type: 'ATTRIBUTE', key: 'lbat' }
      ],
      pageLink: {
        sortOrder: { key: { type: 'ENTITY_FIELD', key: 'name' }, direction: 'ASC' }
      }
    });

    const devices = [];
    const hiddenDeviceIds = new Set();

    raw.forEach((item) => {
      const ef = (item.latest && item.latest.ENTITY_FIELD) || {};
      const sa = (item.latest && item.latest.SERVER_ATTRIBUTE) || {};
      const ts = (item.latest && item.latest.TIME_SERIES) || {};
      const attr = (item.latest && item.latest.ATTRIBUTE) || {};

      const id = item.entityId && item.entityId.id;
      const name = (ef.name && ef.name.value) || 'Sem nome';

      if (isDeviceHiddenByName(name)) {
        if (id) hiddenDeviceIds.add(id);
        return;
      }

      const active = sa.active ? toBool(sa.active.value) : false;
      const lastActivityTime = sa.lastActivityTime ? toNumber(sa.lastActivityTime.value) : null;
      const battInfo = pickFirstNumber([ts, attr], ['battery', 'bateria', 'batteryLevel', 'vbat', 'VBat', 'tensao_bateria']);
      const lbatEntry = (ts.lbat && ts.lbat.value !== undefined) ? ts.lbat : attr.lbat;
      const lbatRaw = lbatEntry ? lbatEntry.value : null;
      const battEval = evaluateBattery(battInfo, lbatRaw);

      devices.push({
        id,
        name,
        label: (ef.label && ef.label.value) || '',
        profile: (ef.type && ef.type.value) || 'Datalogger',
        active,
        lastActivityTime,
        battery: battInfo ? battInfo.value : null,
        batteryKey: battInfo ? battInfo.key : null,
        externalPower: battEval.externalPower,
        lowBattery: battEval.lowBattery
      });
    });

    return { devices, hiddenDeviceIds };
  }

  async function discoverActiveAlarms() {
    const results = [];
    let page = 0;
    const pageSize = 500;
    let hasNext = true;

    while (hasNext && !state.isDestroyed) {
      const url = `/api/v2/alarms?pageSize=${pageSize}&page=${page}&statusList=ACTIVE&sortProperty=createdTime&sortOrder=DESC`;
      const res = await httpGet(url);
      const data = (res && res.data) || [];
      for (let i = 0; i < data.length; i++) {
        results.push(data[i]);
      }
      hasNext = Boolean(res && res.hasNext) && page < 10;
      page += 1;
    }

    return results;
  }

  // --- RENDERIZAÇÃO DOS KPIS ---
  function setLoadingUI(loading) {
    state.isLoading = loading;
    const isInitial = loading && !state.lastUpdated;
    root.classList.toggle('is-loading', loading);
    root.classList.toggle('is-initial-loading', isInitial);
    els.btnRefresh.disabled = loading;
    els.btnRefresh.classList.toggle('is-spinning', loading);
    if (loading) {
      els.statusDot.className = 'tcc-status-dot is-loading';
      els.lastUpdated.textContent = 'Sincronizando...';
      els.errorBanner.hidden = true;
      if (isInitial && els.paneAlarms) {
        els.paneAlarms.innerHTML =
          '<div class="tcc-skeleton-row"></div><div class="tcc-skeleton-row"></div><div class="tcc-skeleton-row"></div><div class="tcc-skeleton-row"></div>';
      }
    }
  }

  function showErrorUI(message) {
    els.statusDot.className = 'tcc-status-dot is-error';
    els.lastUpdated.textContent = 'Erro na sincronização';
    els.errorMessage.textContent = message || 'Erro ao consultar a API do ThingsBoard.';
    els.errorBanner.hidden = false;
  }

  function renderKpis() {
    const k = state.kpis;

    // KPI 1: Instrumentação Total
    const groupWordSing = isStructureMode ? 'estrutura' : 'tipo';
    const groupWordPlur = isStructureMode ? 'estruturas' : 'tipos';
    els.valAssets.textContent = k.totalAssets.toLocaleString('pt-BR');
    els.pillAssetTypes.textContent = `${k.assetProfileCount} ${k.assetProfileCount === 1 ? groupWordSing : groupWordPlur}`;
    els.pillAssetTypes.className = 'tcc-pill tcc-pill-neutral';

    if (k.totalAssets === 0) {
      els.footAssets.textContent = 'Nenhum ativo encontrado neste locatário';
    } else {
      const topGroups = Object.keys(state.assetsByGroup)
        .sort((a, b) => state.assetsByGroup[b].length - state.assetsByGroup[a].length)
        .slice(0, 3)
        .map((g) => `${g} (${state.assetsByGroup[g].length})`)
        .join(' · ');
      els.footAssets.textContent = topGroups;
      els.footAssets.title = topGroups;
    }

    // KPI 2: Alarmes Ativos (Fase 10: quebra Geotécnicos vs Operacionais)
    els.valAlarms.textContent = k.totalAlarms.toLocaleString('pt-BR');
    if (k.totalAlarms === 0) {
      els.pillsAlarms.innerHTML = '<span class="tcc-pill tcc-pill-green">Operação normal</span>';
      els.footAlarms.textContent = 'Nenhum alarme executivo ativo no momento';
    } else {
      const pills = [];
      if (k.geoAlarms > 0) {
        pills.push(`<span class="tcc-pill tcc-pill-red">${k.geoAlarms} geotécnico${k.geoAlarms > 1 ? 's' : ''}</span>`);
      }
      if (k.opAlarms > 0) {
        pills.push(`<span class="tcc-pill tcc-pill-amber">${k.opAlarms} ${k.opAlarms > 1 ? 'operacionais' : 'operacional'}</span>`);
      }
      if (settings.includeSystemAlarms && k.sysAlarms > 0) {
        pills.push(`<span class="tcc-pill tcc-pill-neutral">${k.sysAlarms} sistema</span>`);
      }
      els.pillsAlarms.innerHTML = pills.join('');
      els.footAlarms.textContent = `${k.unackAlarms || 0} UNACK · ${k.ackAlarms || 0} ACK`;
    }

    // KPI 3: Saúde dos Dataloggers
    if (k.totalDevices === 0) {
      els.valDevices.textContent = '--';
      els.pillDevices.textContent = 'Sem dataloggers';
      els.pillDevices.className = 'tcc-pill tcc-pill-neutral';
      els.footDevices.textContent = 'Nenhum dispositivo cadastrado';
    } else {
      const onlinePct = Math.round((k.onlineDevices / k.totalDevices) * 100);
      els.valDevices.textContent = `${onlinePct}%`;

      if (k.offlineDevices === 0 && k.lowBatteryDevices === 0) {
        els.pillDevices.textContent = '100% online';
        els.pillDevices.className = 'tcc-pill tcc-pill-green';
      } else if (k.offlineDevices > 0) {
        els.pillDevices.textContent = `${k.offlineDevices} inativo${k.offlineDevices > 1 ? 's' : ''}`;
        els.pillDevices.className = onlinePct < 80 ? 'tcc-pill tcc-pill-red' : 'tcc-pill tcc-pill-amber';
      } else {
        els.pillDevices.textContent = `${k.lowBatteryDevices} bat. baixa`;
        els.pillDevices.className = 'tcc-pill tcc-pill-amber';
      }

      const footParts = [`${k.onlineDevices}/${k.totalDevices} online`];
      if (k.lowBatteryDevices > 0) {
        footParts.push(`${k.lowBatteryDevices} com bateria baixa`);
      }
      els.footDevices.textContent = footParts.join(' · ');
    }

    // KPI 4: Atividade (24h)
    els.valActivity.textContent = k.active24hAssets.toLocaleString('pt-BR');
    if (k.totalAssets === 0) {
      els.pillActivity.textContent = '0%';
      els.pillActivity.className = 'tcc-pill tcc-pill-neutral';
      els.footActivity.textContent = 'Sem ativos para monitorar';
    } else {
      const actPct = Math.round((k.active24hAssets / k.totalAssets) * 100);
      els.pillActivity.textContent = `${actPct}% da base`;
      els.pillActivity.className =
        actPct >= 80 ? 'tcc-pill tcc-pill-green' :
        actPct >= 40 ? 'tcc-pill tcc-pill-amber' :
        'tcc-pill tcc-pill-neutral';
      const silentCount = k.totalAssets - k.active24hAssets;
      const baseFoot =
        silentCount === 0
          ? 'Todos os ativos reportaram nas últimas 24h'
          : `${silentCount} sem reporte 24h`;
      els.footActivity.textContent =
        k.manualAssetsCount > 0
          ? `${baseFoot} · ${k.manualAssetsCount} manuais (15d)`
          : baseFoot;
    }

    // Atualizar contadores das abas da central
    if (els.mapGeoPill) els.mapGeoPill.textContent = `${k.geoAssets} georreferenciado${k.geoAssets === 1 ? '' : 's'}`;
    if (els.tabCountAlarms) els.tabCountAlarms.textContent = k.totalAlarms;
    if (els.tabCountProfiles) els.tabCountProfiles.textContent = k.assetProfileCount;
    if (els.tabCountDevices) els.tabCountDevices.textContent = k.totalDevices;
  }

  // --- FASE 3: CENTRAL OPERACIONAL EM ABAS ---
  function switchTab(tabKey, withFlash) {
    centerState.activeTab = tabKey;
    els.tabButtons.forEach((btn) => {
      const isMatch = btn.getAttribute('data-tab') === tabKey;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      if (isMatch && withFlash) {
        btn.classList.remove('is-flash');
        void btn.offsetWidth;
        btn.classList.add('is-flash');
        setTimeout(() => btn.classList.remove('is-flash'), 450);
      }
    });

    const panes = {
      alarms: els.paneAlarms,
      profiles: els.paneProfiles,
      devices: els.paneDevices
    };
    Object.keys(panes).forEach((key) => {
      const pane = panes[key];
      if (!pane) return;
      const active = key === tabKey;
      pane.hidden = !active;
      pane.classList.toggle('is-active', active);
    });
  }

  function renderAlarmsTab() {
    if (!els.paneAlarms) return;

    const totalCount = state.alarms.length;
    const geoCount = state.alarms.filter((a) => a._cls && a._cls.category === 'geotechnical').length;
    const opCount = state.alarms.filter((a) => a._cls && a._cls.category === 'operational').length;
    const sysCount = state.alarms.filter((a) => a._cls && a._cls.category === 'system').length;
    const unackCount = state.alarms.filter((a) => a.status === 'ACTIVE_UNACK').length;

    if (centerState.alarmFilter === 'system' && !settings.includeSystemAlarms) {
      centerState.alarmFilter = 'all';
    }

    const sysFilterBtn = settings.includeSystemAlarms
      ? `<button type="button" class="tcc-filter-pill ${centerState.alarmFilter === 'system' ? 'is-active' : ''}" data-alarm-filter="system">Sistema (${sysCount})</button>`
      : '';

    const filterBarHtml = `
      <div class="tcc-alarm-filters" role="group" aria-label="Filtrar alarmes ativos">
        <button type="button" class="tcc-filter-pill ${centerState.alarmFilter === 'all' ? 'is-active' : ''}" data-alarm-filter="all">Todos (${totalCount})</button>
        <button type="button" class="tcc-filter-pill ${centerState.alarmFilter === 'geotechnical' ? 'is-active' : ''}" data-alarm-filter="geotechnical">Geotécnicos (${geoCount})</button>
        <button type="button" class="tcc-filter-pill ${centerState.alarmFilter === 'operational' ? 'is-active' : ''}" data-alarm-filter="operational">Operacionais (${opCount})</button>
        <button type="button" class="tcc-filter-pill ${centerState.alarmFilter === 'unack' ? 'is-active' : ''}" data-alarm-filter="unack">Não reconhecidos (${unackCount})</button>
        ${sysFilterBtn}
      </div>
    `;

    const filtered = state.alarms.filter((a) => {
      if (centerState.alarmFilter === 'geotechnical') return a._cls && a._cls.category === 'geotechnical';
      if (centerState.alarmFilter === 'operational') return a._cls && a._cls.category === 'operational';
      if (centerState.alarmFilter === 'system') return a._cls && a._cls.category === 'system';
      if (centerState.alarmFilter === 'unack') return a.status === 'ACTIVE_UNACK';
      return true;
    });

    if (!filtered.length) {
      const emptyMsg =
        centerState.alarmFilter === 'geotechnical'
          ? 'Nenhum alarme geotécnico ativo.'
          : centerState.alarmFilter === 'operational'
            ? 'Nenhum alarme operacional ativo.'
            : centerState.alarmFilter === 'system'
              ? 'Nenhum alarme técnico de sistema ativo.'
              : centerState.alarmFilter === 'unack'
                ? 'Nenhum alarme não reconhecido ativo.'
                : 'Nenhum alarme ativo no momento.';
      els.paneAlarms.innerHTML = `${filterBarHtml}<div class="tcc-list-empty">${emptyMsg}</div>`;
      return;
    }

    const assetById = new Map();
    state.assets.forEach((a) => assetById.set(a.id, a));

    // Ordenação prioritária: Geotécnicos (EMERGÊNCIA → ALERTA → ATENÇÃO) → Operacionais → Sistema → mais recente
    const sorted = filtered.slice().sort((a, b) => {
      const ca = a._cls ? a._cls.catOrder : 9;
      const cb = b._cls ? b._cls.catOrder : 9;
      if (ca !== cb) return ca - cb;
      const ga = a._cls ? a._cls.geoRank : 9;
      const gb = b._cls ? b._cls.geoRank : 9;
      if (ga !== gb) return ga - gb;
      return (b.createdTime || 0) - (a.createdTime || 0);
    });

    const pinSvg = '<svg class="tcc-svg" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
    const CAT_BADGE = {
      geotechnical: '<span class="tcc-cat-badge tcc-cat-geo">Geotécnico</span>',
      operational: '<span class="tcc-cat-badge tcc-cat-op">Operacional</span>',
      system: '<span class="tcc-cat-badge tcc-cat-sys">Sistema</span>'
    };

    const rowsHtml = sorted.map((alarm) => {
      const sev = SEVERITY_META[alarm.severity] || SEVERITY_META.INDETERMINATE;
      const catHtml = CAT_BADGE[(alarm._cls && alarm._cls.category) || 'system'] || CAT_BADGE.system;
      const origId = alarm.originator && alarm.originator.id;
      const origName = alarm.originatorName || alarm.originatorLabel || origId || 'Desconhecido';
      const asset = origId ? assetById.get(origId) : null;
      const hasGeo = Boolean(asset && asset.hasCoords);
      const clickAttr = hasGeo ? `data-locate-asset="${escapeHtml(asset.id)}"` : '';
      const clickClass = hasGeo ? 'is-clickable' : '';
      const locateHtml = hasGeo
        ? `<span class="tcc-locate-icon" title="Localizar no mapa">${pinSvg}</span>`
        : '';

      return `
        <div class="tcc-alarm-row ${clickClass}" ${clickAttr}>
          <div class="tcc-alarm-main">
            <div class="tcc-alarm-top">
              ${catHtml}
              <span class="tcc-pill ${sev.pillClass}">${sev.label}</span>
              <span class="tcc-alarm-orig" title="${escapeHtml(origName)}">${escapeHtml(origName)}</span>
            </div>
            <div class="tcc-alarm-sub" title="${escapeHtml(alarm.type || '')}">${escapeHtml(alarm.type || 'Alarme')}</div>
          </div>
          <div class="tcc-alarm-right">
            <span class="tcc-alarm-age">${escapeHtml(formatRelativeTime(alarm.createdTime))}</span>
            ${locateHtml}
          </div>
        </div>
      `;
    }).join('');

    els.paneAlarms.innerHTML = filterBarHtml + rowsHtml;
  }

  function renderProfilesTab() {
    if (!els.paneProfiles) return;
    const groups = Object.keys(state.assetsByGroup)
      .sort((a, b) => state.assetsByGroup[b].length - state.assetsByGroup[a].length);

    if (!groups.length) {
      els.paneProfiles.innerHTML = `<div class="tcc-list-empty">Nenhum${isStructureMode ? 'a estrutura encontrada' : ' tipo de instrumento encontrado'}.</div>`;
      return;
    }

    els.paneProfiles.innerHTML = groups.map((groupLabel) => {
      const list = state.assetsByGroup[groupLabel];
      const total = list.length;
      const crit = list.filter((a) => a.status === 'critical').length;
      const warn = list.filter((a) => a.status === 'attention').length;
      const ok = list.filter((a) => a.status === 'normal').length;
      const geo = list.filter((a) => a.hasCoords).length;

      const okPct = total ? (ok / total) * 100 : 0;
      const warnPct = total ? (warn / total) * 100 : 0;
      const critPct = total ? (crit / total) * 100 : 0;
      const selectedClass = mapState.selectedProfile === groupLabel ? 'is-selected' : '';

      const alertPill = crit > 0
        ? `<span class="tcc-pill tcc-pill-red">${crit} crítico${crit > 1 ? 's' : ''}</span>`
        : warn > 0
          ? `<span class="tcc-pill tcc-pill-amber">${warn} atenção</span>`
          : `<span class="tcc-pill tcc-pill-green">Sem alarmes</span>`;

      return `
        <div class="tcc-profile-card ${selectedClass}" data-filter-profile="${escapeHtml(groupLabel)}">
          <div class="tcc-profile-top">
            <span class="tcc-profile-name">${escapeHtml(groupLabel)}</span>
            <span class="tcc-pill tcc-pill-neutral">${total} ativo${total === 1 ? '' : 's'}</span>
          </div>
          <div class="tcc-profile-bar" aria-hidden="true">
            <div class="tcc-bar-ok" style="width:${okPct.toFixed(1)}%"></div>
            <div class="tcc-bar-warn" style="width:${warnPct.toFixed(1)}%"></div>
            <div class="tcc-bar-crit" style="width:${critPct.toFixed(1)}%"></div>
          </div>
          <div class="tcc-profile-foot">
            <span>${geo} no mapa</span>
            ${alertPill}
          </div>
        </div>
      `;
    }).join('');
  }

  async function fetchDeviceSensors(deviceId) {
    if (centerState.deviceRelationsCache.has(deviceId)) {
      return centerState.deviceRelationsCache.get(deviceId);
    }
    try {
      const res = await httpGet(`/api/relations/info?fromId=${encodeURIComponent(deviceId)}&fromType=DEVICE`);
      const list = Array.isArray(res) ? res : [];
      const sensors = list
        .filter((r) => r.to && r.to.entityType === 'ASSET')
        .map((r) => ({
          id: r.to.id,
          name: r.toName || r.to.id
        }));
      centerState.deviceRelationsCache.set(deviceId, sensors);
      return sensors;
    } catch (_) {
      return [];
    }
  }

  function renderDevicesTab() {
    if (!els.paneDevices) return;

    const totalCount = state.devices.length;
    const onlineCount = state.devices.filter((d) => d.active).length;
    const offlineCount = totalCount - onlineCount;
    const lowBatCount = state.devices.filter((d) => d.lowBattery).length;

    const filterBarHtml = `
      <div class="tcc-alarm-filters" role="group" aria-label="Filtrar dataloggers">
        <button type="button" class="tcc-filter-pill ${centerState.deviceFilter === 'all' ? 'is-active' : ''}" data-device-filter="all">Todos (${totalCount})</button>
        <button type="button" class="tcc-filter-pill ${centerState.deviceFilter === 'online' ? 'is-active' : ''}" data-device-filter="online">Online (${onlineCount})</button>
        <button type="button" class="tcc-filter-pill ${centerState.deviceFilter === 'offline' ? 'is-active' : ''}" data-device-filter="offline">Inativos (${offlineCount})</button>
        <button type="button" class="tcc-filter-pill ${centerState.deviceFilter === 'lowbat' ? 'is-active' : ''}" data-device-filter="lowbat">Bat. baixa (${lowBatCount})</button>
      </div>
    `;

    const filtered = state.devices.filter((d) => {
      if (centerState.deviceFilter === 'online') return d.active;
      if (centerState.deviceFilter === 'offline') return !d.active;
      if (centerState.deviceFilter === 'lowbat') return d.lowBattery;
      return true;
    });

    if (!filtered.length) {
      const emptyMsg =
        centerState.deviceFilter === 'online'
          ? 'Nenhum datalogger online.'
          : centerState.deviceFilter === 'offline'
            ? 'Nenhum datalogger inativo.'
            : centerState.deviceFilter === 'lowbat'
              ? 'Nenhum datalogger com bateria baixa.'
              : 'Nenhum datalogger cadastrado neste locatário.';
      els.paneDevices.innerHTML = `${filterBarHtml}<div class="tcc-list-empty">${emptyMsg}</div>`;
      return;
    }

    const geoAssetIds = new Set(state.assets.filter((a) => a.hasCoords).map((a) => a.id));
    const pinSvg = '<svg class="tcc-svg" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';

    const sorted = filtered.slice().sort((a, b) => {
      if (a.active !== b.active) return a.active ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    const rowsHtml = sorted.map((d) => {
      const isExpanded = centerState.expandedDeviceId === d.id;
      const statusPill = d.active
        ? '<span class="tcc-pill tcc-pill-green">Online</span>'
        : '<span class="tcc-pill tcc-pill-neutral">Inativo</span>';
      const battText = formatBattery(d);
      const battClass = d.externalPower
        ? 'tcc-batt-badge is-ext'
        : d.lowBattery
          ? 'tcc-batt-badge is-low'
          : 'tcc-batt-badge';

      let detailBody = '<span class="tcc-pop-note">Carregando sensores vinculados...</span>';
      if (centerState.deviceRelationsCache.has(d.id)) {
        const sensors = centerState.deviceRelationsCache.get(d.id);
        detailBody = sensors.length
          ? `<div class="tcc-sensor-chips">${sensors.map((s) =>
              geoAssetIds.has(s.id)
                ? `<button type="button" class="tcc-sensor-chip is-clickable" data-locate-asset="${escapeHtml(s.id)}" title="Localizar no mapa">${pinSvg}<span>${escapeHtml(s.name)}</span></button>`
                : `<span class="tcc-sensor-chip">${escapeHtml(s.name)}</span>`
            ).join('')}</div>`
          : '<span class="tcc-pop-note">Nenhum sensor vinculado diretamente.</span>';
      }

      return `
        <div class="tcc-device-item ${isExpanded ? 'is-expanded' : ''}" data-device-id="${escapeHtml(d.id)}">
          <button type="button" class="tcc-device-row" data-toggle-device="${escapeHtml(d.id)}">
            <span class="tcc-device-name" title="${escapeHtml(d.name)}">${escapeHtml(d.name)}</span>
            <span class="tcc-device-meta">
              <span class="${battClass}" title="Bateria">${escapeHtml(battText)}</span>
              ${statusPill}
            </span>
          </button>
          <div class="tcc-device-detail" ${isExpanded ? '' : 'hidden'}>
            <div><strong>Última comunicação:</strong> ${escapeHtml(formatDateTime(d.lastActivityTime))}</div>
            <div><strong>Sensores vinculados:</strong></div>
            ${detailBody}
          </div>
        </div>
      `;
    }).join('');

    els.paneDevices.innerHTML = filterBarHtml + rowsHtml;
  }

  function renderCenterTabs() {
    renderAlarmsTab();
    renderProfilesTab();
    renderDevicesTab();
  }

  // --- FASE 2: MAPA GEOTÉCNICO INTERATIVO (LEAFLET) ---
  function ensureLeaflet() {
    if (window.L) return Promise.resolve(window.L);
    return new Promise((resolve, reject) => {
      if (!document.querySelector('link[data-tcc-leaflet]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        link.setAttribute('data-tcc-leaflet', '1');
        document.head.appendChild(link);
      }
      const existingScript = document.querySelector('script[data-tcc-leaflet]');
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve(window.L));
        existingScript.addEventListener('error', reject);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.setAttribute('data-tcc-leaflet', '1');
      script.onload = () => resolve(window.L);
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  function enrichAssetStatuses() {
    const alarmsByAssetId = new Map();
    state.alarms.forEach((a) => {
      // Apenas alarmes executivos (geotechnical / operational) influenciam o status visual do pino
      if (!a._cls || a._cls.category === 'system') return;
      const origId = a.originator && a.originator.id;
      if (!origId) return;
      if (!alarmsByAssetId.has(origId)) {
        alarmsByAssetId.set(origId, { total: 0, critical: 0 });
      }
      const entry = alarmsByAssetId.get(origId);
      entry.total += 1;
      if (a._cls.isEmergency || a.severity === 'CRITICAL') entry.critical += 1;
    });

    state.assets.forEach((asset) => {
      const aInfo = alarmsByAssetId.get(asset.id) || { total: 0, critical: 0 };
      asset.alarmCount = aInfo.total;
      asset.criticalAlarmCount = aInfo.critical;
      if (aInfo.critical > 0) {
        asset.status = 'critical';
      } else if (aInfo.total > 0) {
        asset.status = 'attention';
      } else if (asset.isManual ? asset.active15d : asset.active24h) {
        asset.status = 'normal';
      } else {
        asset.status = 'inactive';
      }
    });
  }

  async function initMapIfNeeded() {
    if (mapState.map || state.isDestroyed || !els.mapCanvas) return;
    const L = await ensureLeaflet();
    if (state.isDestroyed || mapState.map) return;

    const map = L.map(els.mapCanvas, {
      center: [-19.92, -43.94],
      zoom: 5,
      zoomControl: true,
      attributionControl: true
    });

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri'
      }
    ).addTo(map);

    mapState.markersLayer = L.layerGroup().addTo(map);
    mapState.map = map;

    setTimeout(() => {
      if (mapState.map && !state.isDestroyed) {
        mapState.map.invalidateSize();
      }
    }, 150);
  }

  function fitMapBounds() {
    if (!mapState.map || !window.L) return;
    const coords = [];
    mapState.markersById.forEach((marker) => {
      coords.push(marker.getLatLng());
    });
    if (coords.length === 0) return;
    if (coords.length === 1) {
      mapState.map.setView(coords[0], 16, { animate: true });
    } else {
      const bounds = window.L.latLngBounds(coords);
      mapState.map.fitBounds(bounds, { padding: [36, 36], maxZoom: 17, animate: true });
    }
  }

  function renderMapFilterPills() {
    if (!els.mapFilters) return;
    const geoAssets = state.assets.filter((a) => a.hasCoords);
    const countsByGroup = {};
    geoAssets.forEach((a) => {
      countsByGroup[a.groupLabel] = (countsByGroup[a.groupLabel] || 0) + 1;
    });

    const groups = Object.keys(countsByGroup).sort((a, b) => countsByGroup[b] - countsByGroup[a]);
    if (mapState.selectedProfile !== 'ALL' && !countsByGroup[mapState.selectedProfile]) {
      mapState.selectedProfile = 'ALL';
    }

    const pills = [
      `<button type="button" class="tcc-filter-pill ${mapState.selectedProfile === 'ALL' ? 'is-active' : ''}" data-profile="ALL">Todos (${geoAssets.length})</button>`
    ];
    groups.forEach((g) => {
      const activeClass = mapState.selectedProfile === g ? 'is-active' : '';
      pills.push(
        `<button type="button" class="tcc-filter-pill ${activeClass}" data-profile="${escapeHtml(g)}">${escapeHtml(g)} (${countsByGroup[g]})</button>`
      );
    });

    els.mapFilters.innerHTML = pills.join('');
  }

  function getConfiguredDetailsAction() {
    if (!ctx.actionsApi || typeof ctx.actionsApi.getActionDescriptors !== 'function') {
      return null;
    }
    const sources = ['markerClick', 'sensorDetails'];
    for (let i = 0; i < sources.length; i++) {
      const descriptors = ctx.actionsApi.getActionDescriptors(sources[i]);
      if (Array.isArray(descriptors) && descriptors.length > 0) {
        return descriptors[0];
      }
    }
    return null;
  }

  function buildWellMiniHtml(asset) {
    const wm = asset.wellMeta;
    if (!wm || !wm.valid) return '';
    const pct = Math.max(0, Math.min(100, ((wm.cotaVal - wm.fundo) / (wm.boca - wm.fundo)) * 100));
    let badgeHtml = '';
    if (wm.cotaVal <= wm.fundo) {
      badgeHtml = '<span class="tcc-well-badge">Seco</span>';
    } else if (wm.cotaVal > wm.boca) {
      badgeHtml = '<span class="tcc-well-badge">Acima da boca</span>';
    }
    return `
      <div class="tcc-well-mini">
        <div class="tcc-well-track">
          <div class="tcc-well-fill" style="width:${pct.toFixed(1)}%"></div>
        </div>
        <div class="tcc-well-labels">
          <span>Fundo</span>
          ${badgeHtml}
          <span>Boca</span>
        </div>
      </div>
    `;
  }

  function buildWellPopupHtml(asset) {
    const wm = asset.wellMeta;
    if (!wm || !wm.valid) return '';
    const fmtM = (v) => `${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m`;
    const span = wm.boca - wm.fundo;
    const pct = Math.max(0, Math.min(100, ((wm.cotaVal - wm.fundo) / span) * 100));

    let badgeHtml = '';
    if (wm.cotaVal <= wm.fundo) {
      badgeHtml = '<span class="tcc-well-badge">Seco</span>';
    } else if (wm.cotaVal > wm.boca) {
      badgeHtml = '<span class="tcc-well-badge">Acima da boca</span>';
    }

    const markers = [];
    const limitLabels = [];
    const limitSpecs = [
      { key: 'atencao', cls: 'is-atencao', label: 'Atenção' },
      { key: 'alerta', cls: 'is-alerta', label: 'Alerta' },
      { key: 'emergencia', cls: 'is-emergencia', label: 'Emerg.' }
    ];
    limitSpecs.forEach((ls) => {
      const val = wm.limits && wm.limits[ls.key];
      if (val === null || val === undefined) return;
      limitLabels.push(`${ls.label}: ${fmtM(val)}`);
      if (val >= wm.fundo && val <= wm.boca) {
        const lPct = ((val - wm.fundo) / span) * 100;
        markers.push(`<span class="tcc-well-marker ${ls.cls}" style="left:${lPct.toFixed(1)}%" title="${ls.label}: ${fmtM(val)}"></span>`);
      }
    });

    const sensorRefHtml = wm.sensor !== null
      ? `<div class="tcc-well-sensor-ref">Cota do sensor: ${escapeHtml(fmtM(wm.sensor))}</div>`
      : '';
    const limitsHtml = limitLabels.length
      ? `<div class="tcc-well-limits">${escapeHtml(limitLabels.join(' · '))}</div>`
      : '';

    return `
      <div class="tcc-well-box">
        <div class="tcc-well-box-head">
          <span>Nível no Poço</span>
          ${badgeHtml}
        </div>
        <div class="tcc-well-bar">
          <div class="tcc-well-fill" style="width:${pct.toFixed(1)}%"></div>
          ${markers.join('')}
        </div>
        <div class="tcc-well-labels">
          <span>Fundo ${escapeHtml(fmtM(wm.fundo))}</span>
          <span>Boca ${escapeHtml(fmtM(wm.boca))}</span>
        </div>
        ${sensorRefHtml}
        ${limitsHtml}
      </div>
    `;
  }

  function buildMarkerPopupHtml(asset) {
    const meta = STATUS_META[asset.status] || STATUS_META.inactive;
    const alarmText = asset.alarmCount > 0 ? `${asset.alarmCount} ativo${asset.alarmCount > 1 ? 's' : ''}` : 'Nenhum';
    const coordsText = `${asset.latitude.toFixed(5)}, ${asset.longitude.toFixed(5)}`;
    let readingRowHtml = '';
    if (asset.hasTelemetryRule) {
      if (asset.configuredReadings && asset.configuredReadings.length > 0) {
        readingRowHtml = asset.configuredReadings
          .map(
            (r) => `
          <div class="tcc-popup-meta-row">
            <span>${escapeHtml(r.label)}</span>
            <span class="tcc-popup-mono">${escapeHtml(r.formatted)}</span>
          </div>`
          )
          .join('');
      } else {
        readingRowHtml = `
          <div class="tcc-popup-meta-row">
            <span>Última leitura</span>
            <span class="tcc-popup-mono">Sem leitura</span>
          </div>`;
      }
    } else if (asset.lastReading) {
      readingRowHtml = `
          <div class="tcc-popup-meta-row">
            <span>${escapeHtml(asset.lastReading.label || 'Última leitura')}</span>
            <span class="tcc-popup-mono">${escapeHtml(asset.lastReading.valueWithUnit || asset.lastReading.formatted)}</span>
          </div>`;
    }
    const wellBoxHtml = buildWellPopupHtml(asset);
    const hasAction = Boolean(getConfiguredDetailsAction());
    const actionsHtml = hasAction
      ? `
        <div class="tcc-popup-actions">
          <button type="button" class="tcc-popup-btn" data-tcc-details="${escapeHtml(asset.id)}">Ver Detalhes</button>
        </div>`
      : '';

    return `
      <div class="tcc-popup-card">
        <div class="tcc-popup-head">
          <div>
            <h3 class="tcc-popup-name">${escapeHtml(asset.name)}</h3>
            <p class="tcc-popup-profile">${escapeHtml(asset.profile)}</p>
          </div>
          <span class="tcc-pill ${meta.pillClass}">${meta.label}</span>
        </div>
        <div class="tcc-popup-meta">
          ${readingRowHtml}
          ${wellBoxHtml}
          <div class="tcc-popup-meta-row">
            <span>Última atividade</span>
            <span class="tcc-popup-mono">${escapeHtml(formatDateTime(asset.lastActivityTs))}</span>
          </div>
          <div class="tcc-popup-meta-row">
            <span>Alarmes ativos</span>
            <span class="tcc-popup-mono">${escapeHtml(alarmText)}</span>
          </div>
          <div class="tcc-popup-meta-row">
            <span>Coordenadas</span>
            <span class="tcc-popup-mono">${escapeHtml(coordsText)}</span>
          </div>
        </div>
        ${actionsHtml}
      </div>
    `;
  }

  function renderMapMarkers(shouldFit) {
    if (!mapState.map || !mapState.markersLayer || !window.L) return;
    const L = window.L;

    mapState.markersLayer.clearLayers();
    mapState.markersById.clear();

    const geoAssets = state.assets.filter((a) => a.hasCoords);
    if (els.mapEmpty) {
      els.mapEmpty.hidden = geoAssets.length > 0;
    }

    const visibleAssets = mapState.selectedProfile === 'ALL'
      ? geoAssets
      : geoAssets.filter((a) => a.groupLabel === mapState.selectedProfile);

    visibleAssets.forEach((asset) => {
      const meta = STATUS_META[asset.status] || STATUS_META.inactive;
      const marker = L.circleMarker([asset.latitude, asset.longitude], {
        radius: 7,
        fillColor: meta.color,
        color: '#FFFFFF',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.92
      });

      let tipReadingHtml = '';
      if (asset.hasTelemetryRule && asset.configuredReadings && asset.configuredReadings.length > 0) {
        const firstR = asset.configuredReadings[0];
        tipReadingHtml = `<div class="tcc-tip-reading"><span>${escapeHtml(firstR.label)}</span><strong>${escapeHtml(firstR.formatted)}</strong></div>`;
      } else if (asset.lastReading) {
        tipReadingHtml = `<div class="tcc-tip-reading"><span>${escapeHtml(asset.lastReading.label || 'Leitura')}</span><strong>${escapeHtml(asset.lastReading.valueWithUnit || asset.lastReading.formatted)}</strong></div>`;
      }
      const wellMiniHtml = buildWellMiniHtml(asset);

      const tipHtml = `
        <div class="tcc-tip-wrap">
          <div class="tcc-tip-row">
            <span class="tcc-tip-name">${escapeHtml(asset.name)}</span>
            <span class="tcc-pill ${meta.pillClass}">${meta.label}</span>
          </div>
          ${tipReadingHtml}
          ${wellMiniHtml}
        </div>
      `;
      marker.bindTooltip(tipHtml, {
        direction: 'top',
        offset: [0, -8],
        className: 'tcc-map-tooltip'
      });

      marker.bindPopup(buildMarkerPopupHtml(asset), {
        maxWidth: 280,
        className: 'tcc-map-popup'
      });

      marker.on('mouseover', () => marker.setStyle({ radius: 9, weight: 2.5 }));
      marker.on('mouseout', () => marker.setStyle({ radius: 7, weight: 2 }));

      marker.addTo(mapState.markersLayer);
      mapState.markersById.set(asset.id, marker);
    });

    if (shouldFit && visibleAssets.length > 0) {
      fitMapBounds();
      mapState.hasFittedOnce = true;
    }
  }

  function focusSensorOnMap(assetId) {
    const asset = state.assets.find((a) => a.id === assetId && a.hasCoords);
    if (!asset || !mapState.map) return;

    // Se o sensor estiver filtrado fora, voltar para ALL
    if (mapState.selectedProfile !== 'ALL' && asset.groupLabel !== mapState.selectedProfile) {
      mapState.selectedProfile = 'ALL';
      renderMapFilterPills();
      renderMapMarkers(false);
    }

    const marker = mapState.markersById.get(asset.id);
    if (marker) {
      mapState.map.setView([asset.latitude, asset.longitude], 17, { animate: true });
      marker.openPopup();
    }
  }

  function renderSearchDropdown(term) {
    if (!els.searchResults) return;
    const clean = (term || '').trim().toLowerCase();
    if (!clean) {
      els.searchResults.hidden = true;
      els.searchResults.innerHTML = '';
      return;
    }

    const matches = state.assets
      .filter((a) =>
        a.hasCoords &&
        (a.name.toLowerCase().includes(clean) ||
          a.profile.toLowerCase().includes(clean) ||
          a.groupLabel.toLowerCase().includes(clean))
      )
      .slice(0, 8);

    if (matches.length === 0) {
      els.searchResults.innerHTML = '<div class="tcc-search-item"><span class="tcc-search-item-meta">Nenhum sensor georreferenciado encontrado</span></div>';
      els.searchResults.hidden = false;
      return;
    }

    els.searchResults.innerHTML = matches.map((a) => {
      const meta = STATUS_META[a.status] || STATUS_META.inactive;
      return `
        <button type="button" class="tcc-search-item" data-sensor-id="${escapeHtml(a.id)}">
          <span>${escapeHtml(a.name)}</span>
          <span class="tcc-pill ${meta.pillClass}">${meta.label}</span>
        </button>
      `;
    }).join('');
    els.searchResults.hidden = false;
  }

  // --- ORQUESTRAÇÃO PRINCIPAL ---
  async function loadAllData() {
    if (state.isLoading || state.isDestroyed) return;
    centerState.deviceRelationsCache.clear();
    setLoadingUI(true);

    try {
      const [assetData, deviceData, rawAlarms] = await Promise.all([
        discoverAssets(),
        discoverDevices(),
        discoverActiveAlarms()
      ]);

      if (state.isDestroyed) return;

      const hiddenAssetIds = assetData.hiddenAssetIds || new Set();
      const hiddenDeviceIds = deviceData.hiddenDeviceIds || new Set();
      const devices = deviceData.devices || [];

      const alarms = [];
      rawAlarms.forEach((a) => {
        const origId = a.originator && a.originator.id;
        if (origId && (hiddenAssetIds.has(origId) || hiddenDeviceIds.has(origId))) return;
        const cls = classifyAlarm(a);
        if (!settings.includeSystemAlarms && cls.category === 'system') return;
        a._cls = cls;
        alarms.push(a);
      });

      state.assets = assetData.assets;
      state.assetsByProfile = assetData.byProfile;
      state.assetsByGroup = assetData.byGroup;
      state.devices = devices;
      state.alarms = alarms;

      let geoAlarms = 0;
      let opAlarms = 0;
      let sysAlarms = 0;
      let unackAlarms = 0;
      let ackAlarms = 0;
      const alarmCountByOriginator = new Map();

      alarms.forEach((a) => {
        const cat = a._cls ? a._cls.category : 'system';
        if (cat === 'geotechnical') geoAlarms += 1;
        else if (cat === 'operational') opAlarms += 1;
        else sysAlarms += 1;

        if (a.status === 'ACTIVE_UNACK') {
          unackAlarms += 1;
        } else if (a.status === 'ACTIVE_ACK') {
          ackAlarms += 1;
        }

        const origName = a.originatorName || a.originatorLabel || (a.originator && a.originator.id) || 'Desconhecido';
        alarmCountByOriginator.set(origName, (alarmCountByOriginator.get(origName) || 0) + 1);
      });

      const topAlarmSensors = Array.from(alarmCountByOriginator.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name, count]) => ({ name, count }));

      const onlineDevices = devices.filter((d) => d.active).length;
      const lowBatteryList = devices
        .filter((d) => d.lowBattery)
        .sort((a, b) => (a.battery ?? Infinity) - (b.battery ?? Infinity));
      const lowBatteryDevices = lowBatteryList.length;
      const geoAssets = state.assets.filter((a) => a.hasCoords).length;
      const active24hAssets = state.assets.filter((a) => a.active24h).length;
      const manualAssetsCount = state.assets.filter((a) => a.isManual).length;
      const activeManual15dCount = state.assets.filter((a) => a.isManual && a.active15d).length;

      let latestReadingTs = 0;
      state.assets.forEach((a) => {
        if (a.lastActivityTs && a.lastActivityTs > latestReadingTs) {
          latestReadingTs = a.lastActivityTs;
        }
      });

      state.kpis = {
        totalAssets: state.assets.length,
        assetProfileCount: Object.keys(state.assetsByGroup).length,
        geoAssets,
        noGeoAssets: state.assets.length - geoAssets,
        totalAlarms: alarms.length,
        geoAlarms,
        opAlarms,
        sysAlarms,
        unackAlarms,
        ackAlarms,
        topAlarmSensors,
        totalDevices: devices.length,
        onlineDevices,
        offlineDevices: devices.length - onlineDevices,
        lowBatteryDevices,
        criticalBatteryDevices: lowBatteryList.slice(0, 3),
        active24hAssets,
        manualAssetsCount,
        activeManual15dCount,
        latestReadingTs: latestReadingTs || null
      };

      state.lastUpdated = new Date();
      enrichAssetStatuses();
      renderKpis();
      renderCenterTabs();

      // Inicializar e atualizar Mapa Geotécnico (Fase 2)
      await initMapIfNeeded();
      if (!state.isDestroyed) {
        renderMapFilterPills();
        renderMapMarkers(!mapState.hasFittedOnce);
      }

      els.statusDot.className = 'tcc-status-dot is-ok';
      els.lastUpdated.textContent = `Atualizado às ${formatTime(state.lastUpdated)}`;
    } catch (err) {
      if (state.isDestroyed) return;
      console.error('[Telix Command Center] Erro ao carregar dados:', err);
      showErrorUI('Não foi possível consultar os dados do locatário. Verifique sua sessão e tente novamente.');
    } finally {
      if (!state.isDestroyed) {
        setLoadingUI(false);
      }
    }
  }

  // --- POPOVERS RICOS DOS KPIS ---
  function buildPopoverHtml(kpiKey) {
    const k = state.kpis;
    if (!state.lastUpdated) {
      return '<p class="tcc-pop-note">Carregando detalhes...</p>';
    }

    if (kpiKey === 'assets') {
      const groups = Object.keys(state.assetsByGroup)
        .sort((a, b) => state.assetsByGroup[b].length - state.assetsByGroup[a].length);
      const rows = groups.length
        ? groups.map((g) =>
            `<li class="tcc-pop-row"><span class="tcc-pop-key">${escapeHtml(g)}</span><span class="tcc-pop-val">${state.assetsByGroup[g].length}</span></li>`
          ).join('')
        : '<li class="tcc-pop-note">Nenhum ativo cadastrado.</li>';
      const titleWord = isStructureMode ? 'Estrutura' : 'Perfil';
      return `
        <div class="tcc-pop-title">Distribuição por ${titleWord} (${k.assetProfileCount})</div>
        <ul class="tcc-pop-list">${rows}</ul>
        <div class="tcc-pop-section">
          <div class="tcc-pop-sublabel">Georreferenciamento</div>
          <p class="tcc-pop-note"><strong>${k.geoAssets}</strong> com coordenadas · <strong>${k.noGeoAssets}</strong> sem coordenadas</p>
        </div>
      `;
    }

    if (kpiKey === 'alarms') {
      const topHtml = (k.topAlarmSensors && k.topAlarmSensors.length)
        ? k.topAlarmSensors.map((s) =>
            `<li class="tcc-pop-row"><span class="tcc-pop-key">${escapeHtml(s.name)}</span><span class="tcc-pop-val">${s.count}</span></li>`
          ).join('')
        : '<li class="tcc-pop-note">Nenhum sensor com alarme ativo.</li>';

      const sysRow = settings.includeSystemAlarms
        ? `<li class="tcc-pop-row"><span class="tcc-pop-key">Sistema / Config.</span><span class="tcc-pop-val">${k.sysAlarms || 0}</span></li>`
        : '';

      return `
        <div class="tcc-pop-title">Detalhamento de Alarmes Ativos</div>
        <ul class="tcc-pop-list">
          <li class="tcc-pop-row"><span class="tcc-pop-key">Geotécnicos</span><span class="tcc-pop-val">${k.geoAlarms || 0}</span></li>
          <li class="tcc-pop-row"><span class="tcc-pop-key">Operacionais</span><span class="tcc-pop-val">${k.opAlarms || 0}</span></li>
          ${sysRow}
        </ul>
        <div class="tcc-pop-section">
          <div class="tcc-pop-sublabel">Reconhecimento</div>
          <ul class="tcc-pop-list">
            <li class="tcc-pop-row"><span class="tcc-pop-key">Não reconhecidos (UNACK)</span><span class="tcc-pop-val">${k.unackAlarms || 0}</span></li>
            <li class="tcc-pop-row"><span class="tcc-pop-key">Reconhecidos (ACK)</span><span class="tcc-pop-val">${k.ackAlarms || 0}</span></li>
          </ul>
        </div>
        <div class="tcc-pop-section">
          <div class="tcc-pop-sublabel">Top 3 Sensores</div>
          <ul class="tcc-pop-list">${topHtml}</ul>
        </div>
      `;
    }

    if (kpiKey === 'devices') {
      const battHtml = (k.criticalBatteryDevices && k.criticalBatteryDevices.length)
        ? k.criticalBatteryDevices.map((d) =>
            `<li class="tcc-pop-row"><span class="tcc-pop-key">${escapeHtml(d.name)}</span><span class="tcc-pop-val">${escapeHtml(formatBattery(d))}</span></li>`
          ).join('')
        : '<li class="tcc-pop-note">Nenhum datalogger com bateria crítica.</li>';

      return `
        <div class="tcc-pop-title">Saúde dos Dataloggers (${k.totalDevices})</div>
        <ul class="tcc-pop-list">
          <li class="tcc-pop-row"><span class="tcc-pop-key">Online</span><span class="tcc-pop-val">${k.onlineDevices}</span></li>
          <li class="tcc-pop-row"><span class="tcc-pop-key">Inativos</span><span class="tcc-pop-val">${k.offlineDevices}</span></li>
          <li class="tcc-pop-row"><span class="tcc-pop-key">Bateria baixa</span><span class="tcc-pop-val">${k.lowBatteryDevices}</span></li>
        </ul>
        <div class="tcc-pop-section">
          <div class="tcc-pop-sublabel">Bateria Mais Crítica</div>
          <ul class="tcc-pop-list">${battHtml}</ul>
        </div>
      `;
    }

    if (kpiKey === 'activity') {
      const manualNoteHtml = k.manualAssetsCount > 0
        ? `
        <div class="tcc-pop-section">
          <div class="tcc-pop-sublabel">Sensores Manuais (janela de 15 dias)</div>
          <p class="tcc-pop-note"><strong>${k.activeManual15dCount}/${k.manualAssetsCount}</strong> manuais com leitura nos últimos 15 dias.</p>
        </div>`
        : '';
      return `
        <div class="tcc-pop-title">Atividade nas Últimas 24h</div>
        <p class="tcc-pop-note">Instrumentos com reporte nas últimas 24h.</p>
        ${manualNoteHtml}
        <div class="tcc-pop-section">
          <div class="tcc-pop-sublabel">Última leitura geral no locatário</div>
          <p class="tcc-pop-note"><strong>${escapeHtml(formatDateTime(k.latestReadingTs))}</strong></p>
        </div>
      `;
    }

    return '';
  }

  function showPopover(cardEl) {
    if (!els.popover || state.isDestroyed) return;
    const kpiKey = cardEl.getAttribute('data-kpi');
    if (!kpiKey) return;

    els.popover.innerHTML = buildPopoverHtml(kpiKey);
    els.popover.hidden = false;

    const cardRect = cardEl.getBoundingClientRect();
    const popRect = els.popover.getBoundingClientRect();
    const margin = 12;

    // Alinhamento inteligente: 1º KPI à esquerda, 4º KPI à direita, intermediários centralizados
    let left;
    if (kpiKey === 'assets') {
      left = cardRect.left;
    } else if (kpiKey === 'activity') {
      left = cardRect.right - popRect.width;
    } else {
      left = cardRect.left + (cardRect.width - popRect.width) / 2;
    }

    const maxLeft = window.innerWidth - popRect.width - margin;
    if (left < margin) left = margin;
    if (left > maxLeft) left = Math.max(margin, maxLeft);

    // Posicionar sempre abaixo do card (KPIs ficam no topo, evitando colisão com a barra azul do Telix)
    const top = cardRect.bottom + 8;
    const availHeight = Math.max(180, window.innerHeight - top - margin);
    els.popover.style.maxHeight = `${Math.round(availHeight)}px`;
    els.popover.style.overflowY = 'auto';

    els.popover.style.left = `${Math.round(left)}px`;
    els.popover.style.top = `${Math.round(top)}px`;
    els.popover.classList.add('is-visible');
  }

  function hidePopover() {
    if (!els.popover) return;
    els.popover.classList.remove('is-visible');
    els.popover.hidden = true;
  }

  // Event Listeners
  const onRefreshClick = () => loadAllData();
  els.btnRefresh.addEventListener('click', onRefreshClick);
  els.btnRetry.addEventListener('click', onRefreshClick);

  const cardHandlers = [];
  const KPI_TO_TAB = {
    alarms: 'alarms',
    assets: 'profiles',
    devices: settings.showDataloggersTab ? 'devices' : 'profiles',
    activity: 'profiles'
  };

  // Ajustar rótulo da Aba 2 conforme modo de agrupamento (Por Tipo vs Por Estrutura)
  const profilesTabLabel = root.querySelector('#tcc-tab-profiles > span:first-child');
  if (profilesTabLabel) {
    profilesTabLabel.textContent = isStructureMode ? 'Por Estrutura' : 'Por Tipo';
  }

  // Aplicar visibilidade da aba Dataloggers conforme settingsSchema
  if (!settings.showDataloggersTab) {
    const devTabBtn = root.querySelector('#tcc-tab-devices');
    if (devTabBtn) devTabBtn.hidden = true;
    if (els.paneDevices) els.paneDevices.hidden = true;
  }

  els.kpiCards.forEach((card) => {
    const onEnter = () => showPopover(card);
    const onLeave = () => hidePopover();
    const onClick = () => {
      const kpiKey = card.getAttribute('data-kpi');
      const targetTab = KPI_TO_TAB[kpiKey];
      if (targetTab) {
        switchTab(targetTab, true);
      }
    };
    card.addEventListener('mouseenter', onEnter);
    card.addEventListener('mouseleave', onLeave);
    card.addEventListener('focus', onEnter);
    card.addEventListener('blur', onLeave);
    card.addEventListener('click', onClick);
    cardHandlers.push({ card, onEnter, onLeave, onClick });
  });

  // Event Listeners da Central Operacional (Fase 3)
  const tabHandlers = [];
  els.tabButtons.forEach((btn) => {
    const onTabClick = () => {
      const tabKey = btn.getAttribute('data-tab');
      if (tabKey) switchTab(tabKey, false);
    };
    btn.addEventListener('click', onTabClick);
    tabHandlers.push({ btn, onTabClick });
  });

  const onAlarmRowClick = (e) => {
    const filterBtn = e.target.closest('button[data-alarm-filter]');
    if (filterBtn) {
      const nextFilter = filterBtn.getAttribute('data-alarm-filter');
      if (nextFilter && nextFilter !== centerState.alarmFilter) {
        centerState.alarmFilter = nextFilter;
        renderAlarmsTab();
      }
      return;
    }
    const row = e.target.closest('.tcc-alarm-row[data-locate-asset]');
    if (!row) return;
    const assetId = row.getAttribute('data-locate-asset');
    if (assetId) focusSensorOnMap(assetId);
  };

  const onProfileCardClick = (e) => {
    const card = e.target.closest('.tcc-profile-card[data-filter-profile]');
    if (!card) return;
    const profile = card.getAttribute('data-filter-profile');
    if (!profile) return;
    mapState.selectedProfile = mapState.selectedProfile === profile ? 'ALL' : profile;
    renderMapFilterPills();
    renderMapMarkers(true);
    renderProfilesTab();
  };

  const onDeviceRowClick = async (e) => {
    const filterBtn = e.target.closest('button[data-device-filter]');
    if (filterBtn) {
      const nextFilter = filterBtn.getAttribute('data-device-filter');
      if (nextFilter && nextFilter !== centerState.deviceFilter) {
        centerState.deviceFilter = nextFilter;
        renderDevicesTab();
      }
      return;
    }

    const locateChip = e.target.closest('button[data-locate-asset]');
    if (locateChip) {
      const assetId = locateChip.getAttribute('data-locate-asset');
      if (assetId) focusSensorOnMap(assetId);
      return;
    }

    const btn = e.target.closest('button[data-toggle-device]');
    if (!btn) return;
    const deviceId = btn.getAttribute('data-toggle-device');
    if (!deviceId) return;
    if (centerState.expandedDeviceId === deviceId) {
      centerState.expandedDeviceId = null;
      renderDevicesTab();
      return;
    }
    centerState.expandedDeviceId = deviceId;
    renderDevicesTab();
    if (!centerState.deviceRelationsCache.has(deviceId)) {
      await fetchDeviceSensors(deviceId);
      if (!state.isDestroyed && centerState.expandedDeviceId === deviceId) {
        renderDevicesTab();
      }
    }
  };

  if (els.paneAlarms) els.paneAlarms.addEventListener('click', onAlarmRowClick);
  if (els.paneProfiles) els.paneProfiles.addEventListener('click', onProfileCardClick);
  if (els.paneDevices) els.paneDevices.addEventListener('click', onDeviceRowClick);

  root.addEventListener('scroll', hidePopover, { passive: true });

  // Event Listeners do Mapa (Fase 2 / Fase 8)
  const onFitBoundsClick = () => fitMapBounds();

  const onFilterClick = (e) => {
    const btn = e.target.closest('.tcc-filter-pill');
    if (!btn) return;
    const profile = btn.getAttribute('data-profile');
    if (!profile || profile === mapState.selectedProfile) return;
    mapState.selectedProfile = profile;
    renderMapFilterPills();
    renderMapMarkers(true);
  };

  const onSearchInput = (e) => renderSearchDropdown(e.target.value);
  const onSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      const firstBtn = els.searchResults && els.searchResults.querySelector('.tcc-search-item[data-sensor-id]');
      if (firstBtn) {
        const id = firstBtn.getAttribute('data-sensor-id');
        focusSensorOnMap(id);
        els.searchResults.hidden = true;
      }
    } else if (e.key === 'Escape' && els.searchResults) {
      els.searchResults.hidden = true;
    }
  };

  const onSearchResultClick = (e) => {
    const btn = e.target.closest('.tcc-search-item[data-sensor-id]');
    if (!btn) return;
    const id = btn.getAttribute('data-sensor-id');
    const asset = state.assets.find((a) => a.id === id);
    if (asset && els.mapSearch) els.mapSearch.value = asset.name;
    els.searchResults.hidden = true;
    focusSensorOnMap(id);
  };

  const onDocumentClick = (e) => {
    if (els.searchResults && !e.target.closest('.tcc-map-search-wrap')) {
      els.searchResults.hidden = true;
    }
  };

  const onPopupDetailsClick = (e) => {
    const btn = e.target.closest('button[data-tcc-details]');
    if (!btn) return;
    const assetId = btn.getAttribute('data-tcc-details');
    const asset = state.assets.find((a) => a.id === assetId);
    const actionDescriptor = getConfiguredDetailsAction();
    if (asset && actionDescriptor && ctx.actionsApi && typeof ctx.actionsApi.handleWidgetAction === 'function') {
      ctx.actionsApi.handleWidgetAction(
        e,
        actionDescriptor,
        { entityType: 'ASSET', id: asset.id },
        asset.name,
        { asset },
        asset.label
      );
    }
  };

  if (els.btnFitBounds) els.btnFitBounds.addEventListener('click', onFitBoundsClick);
  if (els.mapFilters) els.mapFilters.addEventListener('click', onFilterClick);
  if (els.mapSearch) {
    els.mapSearch.addEventListener('input', onSearchInput);
    els.mapSearch.addEventListener('keydown', onSearchKeyDown);
  }
  if (els.searchResults) els.searchResults.addEventListener('click', onSearchResultClick);
  document.addEventListener('click', onDocumentClick);
  root.addEventListener('click', onPopupDetailsClick);

  // Armazena referência para limpeza no onDestroy
  self._tccCleanup = function () {
    state.isDestroyed = true;
    hidePopover();
    els.btnRefresh.removeEventListener('click', onRefreshClick);
    els.btnRetry.removeEventListener('click', onRefreshClick);
    root.removeEventListener('scroll', hidePopover);
    if (els.btnFitBounds) els.btnFitBounds.removeEventListener('click', onFitBoundsClick);
    if (els.mapFilters) els.mapFilters.removeEventListener('click', onFilterClick);
    if (els.mapSearch) {
      els.mapSearch.removeEventListener('input', onSearchInput);
      els.mapSearch.removeEventListener('keydown', onSearchKeyDown);
    }
    if (els.searchResults) els.searchResults.removeEventListener('click', onSearchResultClick);
    document.removeEventListener('click', onDocumentClick);
    root.removeEventListener('click', onPopupDetailsClick);
    cardHandlers.forEach(({ card, onEnter, onLeave, onClick }) => {
      card.removeEventListener('mouseenter', onEnter);
      card.removeEventListener('mouseleave', onLeave);
      card.removeEventListener('focus', onEnter);
      card.removeEventListener('blur', onLeave);
      card.removeEventListener('click', onClick);
    });
    tabHandlers.forEach(({ btn, onTabClick }) => {
      btn.removeEventListener('click', onTabClick);
    });
    if (els.paneAlarms) els.paneAlarms.removeEventListener('click', onAlarmRowClick);
    if (els.paneProfiles) els.paneProfiles.removeEventListener('click', onProfileCardClick);
    if (els.paneDevices) els.paneDevices.removeEventListener('click', onDeviceRowClick);
    if (autoRefreshTimer) {
      clearInterval(autoRefreshTimer);
      autoRefreshTimer = null;
    }
    if (mapState.map) {
      try {
        mapState.map.remove();
      } catch (_) {}
      mapState.map = null;
    }
    activeSubscriptions.forEach((sub) => {
      try {
        sub.unsubscribe();
      } catch (_) {}
    });
    activeSubscriptions.clear();
  };

  function updateResponsiveClasses() {
    const width = root.clientWidth || window.innerWidth;
    root.classList.toggle('tcc-tablet', width < 1024 && width >= 640);
    root.classList.toggle('tcc-mobile', width < 640);
    if (mapState.map) {
      mapState.map.invalidateSize();
    }
  }

  self._tccOnResize = updateResponsiveClasses;
  updateResponsiveClasses();

  // Auto-refresh configurável (Fase 4)
  if (settings.autoRefreshSeconds > 0) {
    autoRefreshTimer = setInterval(() => {
      if (!state.isDestroyed && !state.isLoading) {
        loadAllData();
      }
    }, settings.autoRefreshSeconds * 1000);
  }

  // Carga inicial
  loadAllData();
};

self.onDataUpdated = function () {
  // Widget estático com auto-descoberta via REST API; não depende de datasources externos.
};

self.onResize = function () {
  if (typeof self._tccOnResize === 'function') {
    self._tccOnResize();
  }
};

self.onDestroy = function () {
  if (typeof self._tccCleanup === 'function') {
    self._tccCleanup();
    self._tccCleanup = null;
  }
};

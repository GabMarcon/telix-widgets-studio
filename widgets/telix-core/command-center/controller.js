self.onInit = function () {
  const ctx = self.ctx;
  const container = ctx.$container && ctx.$container[0];
  if (!container) return;

  const root = container.querySelector('#tcc-root');
  if (!root) return;

  const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

  // Estado global do Command Center (pronto para ser consumido nas Fases 2 e 3)
  const state = {
    isDestroyed: false,
    isLoading: false,
    lastUpdated: null,
    assets: [],
    assetsByProfile: {}, // { [profileName]: Asset[] }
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
    mapPlaceholderDesc: root.querySelector('#tcc-map-placeholder-desc'),
    centerPlaceholderDesc: root.querySelector('#tcc-center-placeholder-desc'),
    popover: root.querySelector('#tcc-popover'),
    kpiCards: root.querySelectorAll('.tcc-kpi-card[data-kpi]')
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

  function isLowBattery(battInfo) {
    if (!battInfo || battInfo.value === null) return false;
    const val = battInfo.value;
    const key = (battInfo.key || '').toLowerCase();
    // Se for tensão (vbat / tensao), considerar baixa abaixo de 3.5V (Li-ion) ou entre 5V e 11.5V (12V lead-acid)
    if (key.includes('vbat') || key.includes('tensao') || key.includes('volt')) {
      return val < 3.5 || (val >= 5 && val < 11.5);
    }
    // Se for percentual (0..100), considerar baixa abaixo de 20%
    if (val >= 0 && val <= 100) {
      return val < 20;
    }
    return false;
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

  function formatBattery(device) {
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
    const raw = await fetchAllEntitiesQuery({
      entityFilter: { type: 'entityType', entityType: 'ASSET' },
      entityFields: [
        { type: 'ENTITY_FIELD', key: 'name' },
        { type: 'ENTITY_FIELD', key: 'type' },
        { type: 'ENTITY_FIELD', key: 'label' }
      ],
      latestValues: [
        { type: 'SERVER_ATTRIBUTE', key: 'latitude' },
        { type: 'SERVER_ATTRIBUTE', key: 'longitude' },
        { type: 'SERVER_ATTRIBUTE', key: 'lat' },
        { type: 'SERVER_ATTRIBUTE', key: 'lng' },
        { type: 'SERVER_ATTRIBUTE', key: 'lon' },
        { type: 'SERVER_ATTRIBUTE', key: 'lastActivityTime' },
        { type: 'SERVER_ATTRIBUTE', key: 'at_ts' },
        { type: 'ATTRIBUTE', key: 'latitude' },
        { type: 'ATTRIBUTE', key: 'longitude' },
        { type: 'ATTRIBUTE', key: 'lat' },
        { type: 'ATTRIBUTE', key: 'lng' },
        { type: 'TIME_SERIES', key: 'at_ts' },
        { type: 'TIME_SERIES', key: 'cota' },
        { type: 'TIME_SERIES', key: 'nivel' },
        { type: 'TIME_SERIES', key: 'pressao' },
        { type: 'TIME_SERIES', key: 'temperatura' },
        { type: 'TIME_SERIES', key: 'leitura' }
      ],
      pageLink: {
        sortOrder: { key: { type: 'ENTITY_FIELD', key: 'name' }, direction: 'ASC' }
      }
    });

    const now = Date.now();
    const byProfile = {};

    const assets = raw.map((item) => {
      const ef = (item.latest && item.latest.ENTITY_FIELD) || {};
      const sa = (item.latest && item.latest.SERVER_ATTRIBUTE) || {};
      const attr = (item.latest && item.latest.ATTRIBUTE) || {};

      const profile = (ef.type && ef.type.value) || 'Sem Perfil';
      const latInfo = pickFirstNumber([sa, attr], ['latitude', 'lat']);
      const lngInfo = pickFirstNumber([sa, attr], ['longitude', 'lng', 'lon']);
      const lastTs = getLatestTimestamp(item.latest);
      const active24h = lastTs > 0 && (now - lastTs) <= TWENTY_FOUR_HOURS_MS;

      const asset = {
        id: item.entityId && item.entityId.id,
        name: (ef.name && ef.name.value) || 'Sem nome',
        label: (ef.label && ef.label.value) || '',
        profile,
        latitude: latInfo ? latInfo.value : null,
        longitude: lngInfo ? lngInfo.value : null,
        hasCoords: Boolean(latInfo && lngInfo),
        lastActivityTs: lastTs || null,
        active24h
      };

      if (!byProfile[profile]) byProfile[profile] = [];
      byProfile[profile].push(asset);

      return asset;
    });

    return { assets, byProfile };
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
        { type: 'ATTRIBUTE', key: 'battery' },
        { type: 'ATTRIBUTE', key: 'bateria' },
        { type: 'ATTRIBUTE', key: 'vbat' }
      ],
      pageLink: {
        sortOrder: { key: { type: 'ENTITY_FIELD', key: 'name' }, direction: 'ASC' }
      }
    });

    return raw.map((item) => {
      const ef = (item.latest && item.latest.ENTITY_FIELD) || {};
      const sa = (item.latest && item.latest.SERVER_ATTRIBUTE) || {};
      const ts = (item.latest && item.latest.TIME_SERIES) || {};
      const attr = (item.latest && item.latest.ATTRIBUTE) || {};

      const active = sa.active ? toBool(sa.active.value) : false;
      const lastActivityTime = sa.lastActivityTime ? toNumber(sa.lastActivityTime.value) : null;
      const battInfo = pickFirstNumber([ts, attr], ['battery', 'bateria', 'batteryLevel', 'vbat', 'VBat', 'tensao_bateria']);

      return {
        id: item.entityId && item.entityId.id,
        name: (ef.name && ef.name.value) || 'Sem nome',
        label: (ef.label && ef.label.value) || '',
        profile: (ef.type && ef.type.value) || 'Datalogger',
        active,
        lastActivityTime,
        battery: battInfo ? battInfo.value : null,
        batteryKey: battInfo ? battInfo.key : null,
        lowBattery: isLowBattery(battInfo)
      };
    });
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
    root.classList.toggle('is-loading', loading);
    els.btnRefresh.disabled = loading;
    els.btnRefresh.classList.toggle('is-spinning', loading);
    if (loading) {
      els.statusDot.className = 'tcc-status-dot is-loading';
      els.lastUpdated.textContent = 'Sincronizando...';
      els.errorBanner.hidden = true;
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
    els.valAssets.textContent = k.totalAssets.toLocaleString('pt-BR');
    els.pillAssetTypes.textContent = `${k.assetProfileCount} ${k.assetProfileCount === 1 ? 'tipo' : 'tipos'}`;
    els.pillAssetTypes.className = 'tcc-pill tcc-pill-neutral';

    if (k.totalAssets === 0) {
      els.footAssets.textContent = 'Nenhum ativo encontrado neste locatário';
    } else {
      const topProfiles = Object.keys(state.assetsByProfile)
        .sort((a, b) => state.assetsByProfile[b].length - state.assetsByProfile[a].length)
        .slice(0, 3)
        .map((p) => `${p} (${state.assetsByProfile[p].length})`)
        .join(' · ');
      els.footAssets.textContent = topProfiles;
      els.footAssets.title = topProfiles;
    }

    // KPI 2: Alarmes Ativos
    els.valAlarms.textContent = k.totalAlarms.toLocaleString('pt-BR');
    if (k.totalAlarms === 0) {
      els.pillsAlarms.innerHTML = '<span class="tcc-pill tcc-pill-green">Operação normal</span>';
      els.footAlarms.textContent = 'Nenhum alarme ativo no momento';
    } else {
      const pills = [];
      if (k.criticalAlarms > 0) {
        pills.push(`<span class="tcc-pill tcc-pill-red">${k.criticalAlarms} crítico${k.criticalAlarms > 1 ? 's' : ''}</span>`);
      }
      if (k.warningAlarms > 0) {
        pills.push(`<span class="tcc-pill tcc-pill-amber">${k.warningAlarms} atenção</span>`);
      }
      els.pillsAlarms.innerHTML = pills.join('');
      els.footAlarms.textContent = `${k.totalAlarms} ocorrência${k.totalAlarms > 1 ? 's' : ''} ativa${k.totalAlarms > 1 ? 's' : ''} (UNACK + ACK)`;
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
      els.footActivity.textContent =
        silentCount === 0
          ? 'Todos os ativos reportaram nas últimas 24h'
          : `${silentCount} sem reporte nas últimas 24h`;
    }

    // Atualizar resumo nos placeholders (Fases 2 e 3)
    els.mapGeoPill.textContent = `${k.geoAssets} georreferenciado${k.geoAssets === 1 ? '' : 's'}`;
    els.mapPlaceholderDesc.textContent =
      `${k.geoAssets} de ${k.totalAssets} instrumento(s) possuem coordenadas válidas prontas para o mapa da Fase 2.`;
    els.centerPlaceholderDesc.textContent =
      `Base carregada: ${k.totalAlarms} alarme(s), ${k.assetProfileCount} perfil(is) de ativo e ${k.totalDevices} datalogger(s).`;
  }

  // --- ORQUESTRAÇÃO PRINCIPAL ---
  async function loadAllData() {
    if (state.isLoading || state.isDestroyed) return;
    setLoadingUI(true);

    try {
      const [assetData, devices, alarms] = await Promise.all([
        discoverAssets(),
        discoverDevices(),
        discoverActiveAlarms()
      ]);

      if (state.isDestroyed) return;

      state.assets = assetData.assets;
      state.assetsByProfile = assetData.byProfile;
      state.devices = devices;
      state.alarms = alarms;

      let criticalAlarms = 0;
      let attentionAlarms = 0;
      let noticeAlarms = 0;
      let unackAlarms = 0;
      let ackAlarms = 0;
      const alarmCountByOriginator = new Map();

      alarms.forEach((a) => {
        if (a.severity === 'CRITICAL') {
          criticalAlarms += 1;
        } else if (a.severity === 'MAJOR' || a.severity === 'MINOR') {
          attentionAlarms += 1;
        } else {
          noticeAlarms += 1;
        }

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

      let latestReadingTs = 0;
      state.assets.forEach((a) => {
        if (a.lastActivityTs && a.lastActivityTs > latestReadingTs) {
          latestReadingTs = a.lastActivityTs;
        }
      });

      state.kpis = {
        totalAssets: state.assets.length,
        assetProfileCount: Object.keys(state.assetsByProfile).length,
        geoAssets,
        noGeoAssets: state.assets.length - geoAssets,
        totalAlarms: alarms.length,
        criticalAlarms,
        warningAlarms: attentionAlarms + noticeAlarms,
        attentionAlarms,
        noticeAlarms,
        unackAlarms,
        ackAlarms,
        topAlarmSensors,
        totalDevices: devices.length,
        onlineDevices,
        offlineDevices: devices.length - onlineDevices,
        lowBatteryDevices,
        criticalBatteryDevices: lowBatteryList.slice(0, 3),
        active24hAssets,
        latestReadingTs: latestReadingTs || null
      };

      state.lastUpdated = new Date();
      renderKpis();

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
      const profiles = Object.keys(state.assetsByProfile)
        .sort((a, b) => state.assetsByProfile[b].length - state.assetsByProfile[a].length);
      const rows = profiles.length
        ? profiles.map((p) =>
            `<li class="tcc-pop-row"><span class="tcc-pop-key">${escapeHtml(p)}</span><span class="tcc-pop-val">${state.assetsByProfile[p].length}</span></li>`
          ).join('')
        : '<li class="tcc-pop-note">Nenhum ativo cadastrado.</li>';
      return `
        <div class="tcc-pop-title">Distribuição por Perfil (${k.assetProfileCount})</div>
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

      return `
        <div class="tcc-pop-title">Detalhamento de Alarmes Ativos</div>
        <ul class="tcc-pop-list">
          <li class="tcc-pop-row"><span class="tcc-pop-key">Crítico</span><span class="tcc-pop-val">${k.criticalAlarms}</span></li>
          <li class="tcc-pop-row"><span class="tcc-pop-key">Atenção (Major/Minor)</span><span class="tcc-pop-val">${k.attentionAlarms || 0}</span></li>
          <li class="tcc-pop-row"><span class="tcc-pop-key">Aviso (Warning/Indet.)</span><span class="tcc-pop-val">${k.noticeAlarms || 0}</span></li>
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
      return `
        <div class="tcc-pop-title">Atividade nas Últimas 24h</div>
        <p class="tcc-pop-note">Instrumentos com reporte nas últimas 24h.</p>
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

    // Alinhar horizontalmente ao centro do card, com clamp para nunca vazar da tela
    let left = cardRect.left + (cardRect.width - popRect.width) / 2;
    const maxLeft = window.innerWidth - popRect.width - margin;
    if (left < margin) left = margin;
    if (left > maxLeft) left = Math.max(margin, maxLeft);

    // Posicionar abaixo do card (ou acima se não couber)
    let top = cardRect.bottom + 8;
    if (top + popRect.height > window.innerHeight - margin) {
      top = Math.max(margin, cardRect.top - popRect.height - 8);
    }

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
  els.kpiCards.forEach((card) => {
    const onEnter = () => showPopover(card);
    const onLeave = () => hidePopover();
    card.addEventListener('mouseenter', onEnter);
    card.addEventListener('mouseleave', onLeave);
    card.addEventListener('focus', onEnter);
    card.addEventListener('blur', onLeave);
    cardHandlers.push({ card, onEnter, onLeave });
  });

  root.addEventListener('scroll', hidePopover, { passive: true });

  // Armazena referência para limpeza no onDestroy
  self._tccCleanup = function () {
    state.isDestroyed = true;
    hidePopover();
    els.btnRefresh.removeEventListener('click', onRefreshClick);
    els.btnRetry.removeEventListener('click', onRefreshClick);
    root.removeEventListener('scroll', hidePopover);
    cardHandlers.forEach(({ card, onEnter, onLeave }) => {
      card.removeEventListener('mouseenter', onEnter);
      card.removeEventListener('mouseleave', onLeave);
      card.removeEventListener('focus', onEnter);
      card.removeEventListener('blur', onLeave);
    });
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
  }

  self._tccOnResize = updateResponsiveClasses;
  updateResponsiveClasses();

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

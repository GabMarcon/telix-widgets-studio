self.onInit = function () {
  const ctx = self.ctx;
  const root = ctx.$container[0].querySelector('#telix-manual-root');

  // Estado interno
  const state = {
    assets: [],
    filteredAssets: [],
    selectedAsset: null,
    history: [], // [{ ts, value, isSeco }] ordenado DESC (mais recente primeiro)
    filterMode: 'all', // all | pending | done
    searchTerm: '',
    sessionDoneIds: new Set(),
    queue: [],
    isSending: false
  };

  // Referências DOM
  const els = {
    statText: root.querySelector('#tm-stat-text'),
    btnRefresh: root.querySelector('#tm-btn-refresh'),
    searchInput: root.querySelector('#tm-search-input'),
    filterPills: root.querySelectorAll('.tm-pill'),
    sensorList: root.querySelector('#tm-sensor-list'),
    emptyState: root.querySelector('#tm-empty-state'),
    workspace: root.querySelector('#tm-workspace'),
    activeName: root.querySelector('#tm-active-name'),
    activeType: root.querySelector('#tm-active-type'),
    activeDoneBadge: root.querySelector('#tm-active-done-badge'),
    activeLastTs: root.querySelector('#tm-active-last-ts'),
    lastReadingVal: root.querySelector('#tm-last-reading-val'),
    inputCotaBoca: root.querySelector('#tm-input-cota-boca'),
    inputCotaFundo: root.querySelector('#tm-input-cota-fundo'),
    valProfundidade: root.querySelector('#tm-val-profundidade'),
    toggleAlterarCota: root.querySelector('#tm-toggle-alterar-cota'),
    cotaWarning: root.querySelector('#tm-cota-warning'),
    historyCard: root.querySelector('.tm-history-card'),
    historyToggle: root.querySelector('#tm-history-toggle'),
    historyCount: root.querySelector('#tm-history-count'),
    historyTbody: root.querySelector('#tm-history-tbody'),
    sparklineCanvas: root.querySelector('#tm-sparkline-canvas'),
    btnAddRow: root.querySelector('#tm-btn-add-row'),
    btnClearRows: root.querySelector('#tm-btn-clear-rows'),
    queueBody: root.querySelector('#tm-queue-body'),
    progressWrap: root.querySelector('#tm-progress-wrap'),
    progressText: root.querySelector('#tm-progress-text'),
    progressFill: root.querySelector('#tm-progress-fill'),
    footerSummary: root.querySelector('#tm-footer-summary'),
    btnSubmit: root.querySelector('#tm-btn-submit'),
    toastContainer: root.querySelector('#tm-toast-container')
  };

  // --- HELPERS HTTP ---
  function httpGet(url) {
    return new Promise((resolve, reject) => {
      ctx.http.get(url).subscribe({
        next: (res) => resolve(res),
        error: (err) => reject(err)
      });
    });
  }

  function httpPost(url, body) {
    return new Promise((resolve, reject) => {
      ctx.http.post(url, body).subscribe({
        next: (res) => resolve(res),
        error: (err) => reject(err)
      });
    });
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function isTruthyBool(val) {
    return val === true || val === 'true' || val === 1 || val === '1';
  }

  function showToast(msg, type = 'info') {
    const div = document.createElement('div');
    div.className = `tm-toast ${type}`;
    div.textContent = msg;
    els.toastContainer.appendChild(div);
    setTimeout(() => div.remove(), 4000);
  }

  // --- FORMATAÇÃO DE DATA/HORA ---
  function toLocalDateTimeInput(ts) {
    const d = ts ? new Date(Number(ts)) : new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function formatDisplayDate(ts) {
    if (!ts) return 'Sem registro';
    const d = new Date(Number(ts));
    if (isNaN(d.getTime())) return 'Sem registro';
    return d.toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  function parseFlexibleDate(str) {
    if (!str) return null;
    const clean = str.trim();
    const brMatch = clean.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?$/);
    if (brMatch) {
      const [, dd, mm, yyyy, hh = '00', min = '00', ss = '00'] = brMatch;
      const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd), Number(hh), Number(min), Number(ss));
      return isNaN(d.getTime()) ? null : d.getTime();
    }
    const iso = Date.parse(clean);
    return isNaN(iso) ? null : iso;
  }

  // --- BUSCA OTIMIZADA DE ASSETS ---
  async function loadAssets() {
    els.sensorList.innerHTML = `<div class="tm-loading-state"><div class="tm-spinner"></div><span>Buscando instrumentos...</span></div>`;
    els.statText.textContent = 'Sincronizando...';

    const commonFields = [
      { type: 'ENTITY_FIELD', key: 'name' },
      { type: 'ENTITY_FIELD', key: 'type' },
      { type: 'ENTITY_FIELD', key: 'label' }
    ];

    const commonLatest = [
      { type: 'SERVER_ATTRIBUTE', key: 'tipo_do_sensor' },
      { type: 'SERVER_ATTRIBUTE', key: 'cota_boca_poco' },
      { type: 'SERVER_ATTRIBUTE', key: 'cota_fundo' },
      { type: 'SERVER_ATTRIBUTE', key: 'at_ts' },
      { type: 'SERVER_ATTRIBUTE', key: 'at_pio' },
      { type: 'SERVER_ATTRIBUTE', key: 'sensor_seco' }
    ];

    const pageLink = {
      pageSize: 1000,
      page: 0,
      sortOrder: { key: { type: 'ENTITY_FIELD', key: 'name' }, direction: 'ASC' }
    };

    const queryManualAttr = {
      entityFilter: { type: 'entityType', entityType: 'ASSET' },
      keyFilters: [{
        key: { type: 'SERVER_ATTRIBUTE', key: 'tipo_do_sensor' },
        valueType: 'STRING',
        predicate: {
          type: 'STRING',
          operation: 'STARTS_WITH',
          value: { defaultValue: '0_' },
          ignoreCase: false
        }
      }],
      entityFields: commonFields,
      latestValues: commonLatest,
      pageLink
    };

    const queryInaType = {
      entityFilter: {
        type: 'assetType',
        assetTypes: ['INA_Manual'],
        assetNameFilter: ''
      },
      entityFields: commonFields,
      latestValues: commonLatest,
      pageLink
    };

    try {
      const [res1, res2] = await Promise.all([
        httpPost('/api/entitiesQuery/find', queryManualAttr),
        httpPost('/api/entitiesQuery/find', queryInaType)
      ]);

      const mergedMap = new Map();
      const extract = (data) => {
        (data || []).forEach((item) => {
          const id = item.entityId.id;
          if (!mergedMap.has(id)) {
            const ef = item.latest?.ENTITY_FIELD || {};
            const sa = item.latest?.SERVER_ATTRIBUTE || {};
            mergedMap.set(id, {
              id,
              name: ef.name?.value || 'Sem nome',
              type: ef.type?.value || 'Asset',
              label: ef.label?.value || '',
              tipo_do_sensor: sa.tipo_do_sensor?.value || '',
              cota_boca_poco: sa.cota_boca_poco?.value !== undefined && sa.cota_boca_poco?.value !== '' ? Number(sa.cota_boca_poco.value) : null,
              cota_fundo: sa.cota_fundo?.value !== undefined && sa.cota_fundo?.value !== '' ? Number(sa.cota_fundo.value) : null,
              at_ts: sa.at_ts?.value ? Number(sa.at_ts.value) : null,
              at_pio: sa.at_pio?.value !== undefined && sa.at_pio?.value !== '' ? Number(sa.at_pio.value) : null,
              sensor_seco: isTruthyBool(sa.sensor_seco?.value)
            });
          }
        });
      };

      extract(res1?.data);
      extract(res2?.data);

      state.assets = Array.from(mergedMap.values()).sort((a, b) => a.name.localeCompare(b.name));
      els.statText.textContent = `${state.assets.length} instrumentos`;
      applySidebarFilters();
    } catch (err) {
      console.error('Erro ao buscar assets Telix Manual:', err);
      els.sensorList.innerHTML = `<div class="tm-loading-state"><span>Erro ao carregar sensores.</span></div>`;
      els.statText.textContent = 'Erro na API';
      showToast('Erro ao consultar instrumentos na API.', 'error');
    }
  }

  // --- BUSCA HISTÓRICO TIMESERIES (at_pio + sensor_seco) ---
  async function loadSensorHistory(asset) {
    state.history = [];
    els.historyCount.textContent = 'Carregando...';
    els.historyTbody.innerHTML = `<tr><td colspan="2" class="tm-muted-sm">Buscando histórico...</td></tr>`;
    els.sparklineCanvas.innerHTML = `<span class="tm-muted-sm">Carregando curva...</span>`;

    try {
      const endTs = Date.now() + 86400000;
      const url = `/api/plugins/telemetry/ASSET/${asset.id}/values/timeseries?keys=at_pio,sensor_seco&startTs=0&endTs=${endTs}&limit=10&orderBy=DESC`;
      const res = await httpGet(url);

      const byTs = new Map();

      // 1. Adiciona leituras numéricas (at_pio)
      (res?.at_pio || []).forEach((item) => {
        const ts = Number(item.ts);
        const val = parseFloat(item.value);
        if (!isNaN(val)) {
          byTs.set(ts, { ts, value: val, isSeco: false });
        }
      });

      // 2. Faz merge com leituras secas (sensor_seco === true)
      (res?.sensor_seco || []).forEach((item) => {
        const ts = Number(item.ts);
        if (isTruthyBool(item.value)) {
          byTs.set(ts, { ts, value: null, isSeco: true });
        }
      });

      let merged = Array.from(byTs.values())
        .sort((a, b) => b.ts - a.ts)
        .slice(0, 10);

      // 3. Fallback: se o atributo SERVER_SCOPE indicar seco em data mais recente que a timeseries
      if (asset.sensor_seco && asset.at_ts) {
        const topTs = merged.length > 0 ? merged[0].ts : 0;
        if (asset.at_ts > topTs) {
          merged.unshift({ ts: asset.at_ts, value: null, isSeco: true });
          merged = merged.slice(0, 10);
        }
      }

      state.history = merged;

      // Atualiza card da última leitura no cabeçalho
      if (state.history.length > 0) {
        const latest = state.history[0];
        els.lastReadingVal.textContent = latest.isSeco ? 'Seco' : `${latest.value.toFixed(3)} m`;
      } else if (asset.sensor_seco) {
        els.lastReadingVal.textContent = 'Seco';
      } else if (asset.at_pio !== null && !isNaN(asset.at_pio)) {
        els.lastReadingVal.textContent = `${asset.at_pio.toFixed(3)} m`;
      } else {
        els.lastReadingVal.textContent = 'Sem leitura';
      }

      renderHistoryTable();
      renderSparkline();
      renderQueue();
    } catch (err) {
      console.error('Erro ao buscar histórico:', err);
      els.historyCount.textContent = 'Indisponível';
      els.historyTbody.innerHTML = `<tr><td colspan="2" class="tm-muted-sm">Erro ao carregar histórico</td></tr>`;
      els.sparklineCanvas.innerHTML = `<span class="tm-muted-sm">Histórico indisponível</span>`;
    }
  }

  function renderHistoryTable() {
    els.historyCount.textContent = `${state.history.length} registros`;
    if (!state.history.length) {
      els.historyTbody.innerHTML = `<tr><td colspan="2" class="tm-muted-sm">Nenhuma leitura anterior encontrada</td></tr>`;
      return;
    }

    els.historyTbody.innerHTML = state.history.map((item) => {
      const valHtml = item.isSeco
        ? `<span class="tm-hist-seco-badge">Seco</span>`
        : `${item.value.toFixed(3)} m`;
      return `
        <tr>
          <td>${formatDisplayDate(item.ts)}</td>
          <td style="text-align:right;font-weight:600;">${valHtml}</td>
        </tr>
      `;
    }).join('');
  }

  // --- SPARKLINE SVG MODERNO (Sem distorção + Área em degradê) ---
  function renderSparkline() {
    const histChrono = [...state.history]
      .reverse()
      .filter((h) => !h.isSeco && h.value !== null && !isNaN(h.value))
      .map((h) => ({ ts: h.ts, value: h.value, isNew: false }));

    const queuePoints = state.queue
      .filter((r) => !r.seco && !isNaN(parseFloat(r.leitura)))
      .map((r) => ({
        ts: new Date(r.dtStr).getTime() || Date.now(),
        value: parseFloat(r.leitura),
        isNew: true
      }));

    const allPoints = histChrono.concat(queuePoints);
    if (allPoints.length === 0) {
      const onlyDry = state.history.length > 0 && state.history.every((h) => h.isSeco);
      els.sparklineCanvas.innerHTML = `<span class="tm-muted-sm">${onlyDry ? 'Instrumento seco nas últimas leituras' : 'Sem leituras para plotar'}</span>`;
      return;
    }

    // Usa a largura real do container para evitar qualquer distorção de texto ou círculos
    const rect = els.sparklineCanvas.getBoundingClientRect();
    const W = Math.max(Math.round(rect.width), 260);
    const H = 98;
    const padLeft = 46;
    const padRight = 18;
    const padTop = 14;
    const padBottom = 16;
    const plotW = W - padLeft - padRight;
    const plotH = H - padTop - padBottom;

    const vals = allPoints.map((p) => p.value);
    let minV = Math.min(...vals);
    let maxV = Math.max(...vals);
    const range = maxV - minV;

    // Respiro vertical de 12% para os pontos não colarem nas bordas
    if (range === 0) {
      minV -= 0.5;
      maxV += 0.5;
    } else {
      minV -= range * 0.12;
      maxV += range * 0.12;
    }
    const midV = (minV + maxV) / 2;

    const getX = (idx) => {
      if (allPoints.length === 1) return padLeft + plotW / 2;
      return padLeft + (idx / (allPoints.length - 1)) * plotW;
    };
    const getY = (v) => {
      const ratio = (v - minV) / (maxV - minV);
      return padTop + plotH - ratio * plotH;
    };

    const coords = allPoints.map((p, i) => ({ ...p, x: getX(i), y: getY(p.value) }));
    const histCoords = coords.filter((c) => !c.isNew);
    const newCoords = coords.filter((c) => c.isNew);

    // Área em degradê sob a curva histórica
    let areaPath = '';
    if (histCoords.length > 1) {
      const firstX = histCoords[0].x;
      const lastX = histCoords[histCoords.length - 1].x;
      const baseY = padTop + plotH;
      const pts = histCoords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' L ');
      areaPath = `<path d="M ${firstX.toFixed(1)},${baseY} L ${pts} L ${lastX.toFixed(1)},${baseY} Z" fill="url(#tmGradArea)" />`;
    }

    // Linha do histórico
    const histPath = histCoords.length > 1
      ? `<polyline fill="none" stroke="#0284c7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${histCoords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')}" />`
      : '';

    // Linha tracejada conectando ao(s) ponto(s) digitado(s)
    let bridgePath = '';
    if (newCoords.length > 0) {
      const startPt = histCoords.length > 0 ? [histCoords[histCoords.length - 1]] : [];
      const segPts = startPt.concat(newCoords);
      if (segPts.length > 1) {
        bridgePath = `<polyline fill="none" stroke="#f97316" stroke-width="2.2" stroke-dasharray="5 4" stroke-linecap="round" points="${segPts.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')}" />`;
      }
    }

    // Pontos (círculos perfeitos + halo suave no ponto digitado)
    const circles = coords.map((c) => {
      const cx = c.x.toFixed(1);
      const cy = c.y.toFixed(1);
      const label = `${c.isNew ? 'Digitado' : formatDisplayDate(c.ts)}: ${c.value.toFixed(3)} m`;
      if (c.isNew) {
        return `
          <g>
            <circle cx="${cx}" cy="${cy}" r="8" fill="#f97316" fill-opacity="0.18" />
            <circle cx="${cx}" cy="${cy}" r="4.5" fill="#f97316" stroke="#ffffff" stroke-width="2">
              <title>${label}</title>
            </circle>
          </g>`;
      }
      return `
        <circle cx="${cx}" cy="${cy}" r="3.6" fill="#0284c7" stroke="#ffffff" stroke-width="1.8">
          <title>${label}</title>
        </circle>`;
    }).join('');

    // Grade horizontal (3 níveis: máx, médio, mín)
    const yMax = padTop;
    const yMid = padTop + plotH / 2;
    const yMin = padTop + plotH;

    els.sparklineCanvas.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
        <defs>
          <linearGradient id="tmGradArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0284c7" stop-opacity="0.22" />
            <stop offset="100%" stop-color="#0284c7" stop-opacity="0.01" />
          </linearGradient>
        </defs>

        <!-- Linhas de grade -->
        <line x1="${padLeft}" y1="${yMax}" x2="${W - padRight}" y2="${yMax}" stroke="#e2e8f0" stroke-dasharray="3 3" />
        <line x1="${padLeft}" y1="${yMid}" x2="${W - padRight}" y2="${yMid}" stroke="#f1f5f9" stroke-dasharray="3 3" />
        <line x1="${padLeft}" y1="${yMin}" x2="${W - padRight}" y2="${yMin}" stroke="#cbd5e1" />

        <!-- Rótulos do Eixo Y (alinhados à direita, sem colidir com a curva) -->
        <text x="${padLeft - 8}" y="${yMax + 3.5}" text-anchor="end" font-size="10.5" font-weight="500" fill="#64748b">${maxV.toFixed(2)}</text>
        <text x="${padLeft - 8}" y="${yMid + 3.5}" text-anchor="end" font-size="10" fill="#94a3b8">${midV.toFixed(2)}</text>
        <text x="${padLeft - 8}" y="${yMin + 3.5}" text-anchor="end" font-size="10.5" font-weight="500" fill="#64748b">${minV.toFixed(2)}</text>

        ${areaPath}
        ${histPath}
        ${bridgePath}
        ${circles}
      </svg>
    `;
  }

  // --- SIDEBAR & FILTROS ---
  function applySidebarFilters() {
    const term = state.searchTerm.toLowerCase();
    state.filteredAssets = state.assets.filter((a) => {
      const matchesSearch = !term || a.name.toLowerCase().includes(term) || a.label.toLowerCase().includes(term);
      const isDone = state.sessionDoneIds.has(a.id);
      if (state.filterMode === 'done' && !isDone) return false;
      if (state.filterMode === 'pending' && isDone) return false;
      return matchesSearch;
    });
    renderSidebar();
  }

  function renderSidebar() {
    if (!state.filteredAssets.length) {
      els.sensorList.innerHTML = `<div class="tm-loading-state"><span>Nenhum instrumento encontrado.</span></div>`;
      return;
    }

    els.sensorList.innerHTML = state.filteredAssets.map((asset) => {
      const isActive = state.selectedAsset && state.selectedAsset.id === asset.id;
      const isDone = state.sessionDoneIds.has(asset.id);
      return `
        <div class="tm-sensor-item ${isActive ? 'active' : ''}" data-id="${asset.id}">
          <div class="tm-sensor-item-top">
            <span class="tm-sensor-item-name" title="${asset.name}">${asset.name}</span>
            <span class="tm-status-dot ${isDone ? 'done' : 'pending'}" title="${isDone ? 'Lançado nesta sessão' : 'Pendente'}"></span>
          </div>
          <div class="tm-sensor-item-meta">
            <span>${asset.tipo_do_sensor || asset.type}</span>
            <span>${asset.at_ts ? formatDisplayDate(asset.at_ts) : '—'}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  // --- SELEÇÃO DE SENSOR ---
  function selectAsset(assetId) {
    const asset = state.assets.find((a) => a.id === assetId);
    if (!asset) return;

    state.selectedAsset = asset;
    els.emptyState.classList.add('hidden');
    els.workspace.classList.remove('hidden');

    els.activeName.textContent = asset.name;
    els.activeType.textContent = asset.tipo_do_sensor || asset.type;
    els.activeLastTs.textContent = `Última leitura registrada: ${formatDisplayDate(asset.at_ts)}`;
    els.activeDoneBadge.classList.toggle('hidden', !state.sessionDoneIds.has(asset.id));

    if (asset.sensor_seco) {
      els.lastReadingVal.textContent = 'Seco';
    } else if (asset.at_pio !== null && !isNaN(asset.at_pio)) {
      els.lastReadingVal.textContent = `${asset.at_pio.toFixed(3)} m`;
    } else {
      els.lastReadingVal.textContent = '—';
    }

    els.toggleAlterarCota.checked = false;
    els.inputCotaBoca.disabled = true;
    els.cotaWarning.classList.add('hidden');

    els.inputCotaBoca.value = asset.cota_boca_poco !== null ? asset.cota_boca_poco : '';
    els.inputCotaFundo.value = asset.cota_fundo !== null ? asset.cota_fundo : '';
    updateProfundidade();

    state.queue = [createEmptyRow()];
    renderQueue();
    renderSidebar();
    loadSensorHistory(asset);
  }

  function updateProfundidade() {
    const boca = parseFloat(els.inputCotaBoca.value);
    const fundo = parseFloat(els.inputCotaFundo.value);
    if (!isNaN(boca) && !isNaN(fundo)) {
      els.valProfundidade.textContent = `${(boca - fundo).toFixed(3)} m`;
    } else {
      els.valProfundidade.textContent = '—';
    }
  }

  // --- CÁLCULOS DA FILA (DELTA DE CAMPO + COTA NA) ---
  function createEmptyRow(dtStr = '', leitura = '', seco = false) {
    return {
      uid: Math.random().toString(36).slice(2, 9),
      dtStr: dtStr || toLocalDateTimeInput(),
      leitura,
      seco
    };
  }

  function getLastDbReading() {
    if (state.history.length > 0) {
      return state.history[0]; // { ts, value, isSeco }
    }
    if (state.selectedAsset) {
      if (state.selectedAsset.sensor_seco) {
        return { ts: state.selectedAsset.at_ts || 0, value: null, isSeco: true };
      }
      if (state.selectedAsset.at_pio !== null) {
        return { ts: state.selectedAsset.at_ts || 0, value: state.selectedAsset.at_pio, isSeco: false };
      }
    }
    return null;
  }

  function computeDelta(row, rowIdx) {
    if (row.seco) return { cls: '', text: '—' };
    const leit = parseFloat(row.leitura);
    if (isNaN(leit)) return { cls: '', text: '—' };

    const lastDb = getLastDbReading();
    const rowTs = new Date(row.dtStr).getTime();

    if (lastDb && lastDb.ts && !isNaN(rowTs) && rowTs < lastDb.ts) {
      return { cls: 'tm-delta-retro', text: 'Retroativo' };
    }

    // Procura referência na linha imediatamente anterior da fila
    for (let i = rowIdx - 1; i >= 0; i--) {
      const prev = state.queue[i];
      if (prev.seco) return { cls: 'tm-delta-prev-dry', text: 'Anterior: Seco' };
      if (!isNaN(parseFloat(prev.leitura))) {
        const diff = leit - parseFloat(prev.leitura);
        if (Math.abs(diff) < 0.0005) return { cls: 'tm-delta-eq', text: '0.000 m' };
        return diff > 0
          ? { cls: 'tm-delta-up', text: `+${diff.toFixed(3)} m ↑` }
          : { cls: 'tm-delta-down', text: `${diff.toFixed(3)} m ↓` };
      }
    }

    // Senão, compara com o último registro do banco
    if (!lastDb) return { cls: 'tm-delta-eq', text: '1ª leitura' };
    if (lastDb.isSeco) return { cls: 'tm-delta-prev-dry', text: 'Anterior: Seco' };

    const diff = leit - lastDb.value;
    if (Math.abs(diff) < 0.0005) return { cls: 'tm-delta-eq', text: '0.000 m' };
    if (diff > 0) return { cls: 'tm-delta-up', text: `+${diff.toFixed(3)} m ↑` };
    return { cls: 'tm-delta-down', text: `${diff.toFixed(3)} m ↓` };
  }

  function computeCotaNA(row) {
    if (row.seco) return { status: 'dry', text: 'Sensor Seco' };
    const boca = parseFloat(els.inputCotaBoca.value);
    const fundo = parseFloat(els.inputCotaFundo.value);
    const leit = parseFloat(row.leitura);

    if (isNaN(leit)) return { status: 'empty', text: '—' };
    if (isNaN(boca)) return { status: 'err', text: 'Sem Cota Boca' };

    const cotaNA = boca - leit;
    if (!isNaN(fundo) && cotaNA < fundo) {
      return { status: 'err', text: `${cotaNA.toFixed(3)} m (Abaixo do fundo!)` };
    }
    return { status: 'ok', text: `${cotaNA.toFixed(3)} m` };
  }

  function renderQueue() {
    els.queueBody.innerHTML = state.queue.map((row, idx) => {
      const calc = computeCotaNA(row);
      const delta = computeDelta(row, idx);
      const badgeClass = calc.status === 'ok' ? 'tm-na-ok' : (calc.status === 'dry' ? 'tm-na-dry' : (calc.status === 'err' ? 'tm-na-err' : ''));
      return `
        <tr data-uid="${row.uid}">
          <td style="color:#64748b;font-weight:600;">${idx + 1}</td>
          <td>
            <div class="tm-cell-dt">
              <input type="datetime-local" class="tm-input-cell tm-row-dt" value="${row.dtStr}" />
              <button type="button" class="tm-btn-now" title="Preencher com data/hora atual">Agora</button>
            </div>
          </td>
          <td style="text-align:center;">
            <input type="checkbox" class="tm-row-seco" ${row.seco ? 'checked' : ''} style="width:16px;height:16px;cursor:pointer;" />
          </td>
          <td>
            <input type="number" step="0.001" class="tm-input-cell tm-row-leitura" placeholder="0.000" value="${row.seco ? '' : row.leitura}" ${row.seco ? 'disabled' : ''} />
          </td>
          <td>
            <span class="tm-delta-badge ${delta.cls}">${delta.text}</span>
          </td>
          <td>
            <span class="tm-na-badge ${badgeClass}">${calc.text}</span>
          </td>
          <td>
            <button type="button" class="tm-btn-remove" title="Remover linha">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    updateFooterSummary();
    renderSparkline();
  }

  function refreshRowPreviews() {
    const rows = els.queueBody.querySelectorAll('tr');
    rows.forEach((tr, idx) => {
      const row = state.queue[idx];
      if (!row) return;
      const calc = computeCotaNA(row);
      const delta = computeDelta(row, idx);

      const deltaEl = tr.querySelector('.tm-delta-badge');
      deltaEl.textContent = delta.text;
      deltaEl.className = `tm-delta-badge ${delta.cls}`;

      const naEl = tr.querySelector('.tm-na-badge');
      naEl.textContent = calc.text;
      naEl.className = `tm-na-badge ${calc.status === 'ok' ? 'tm-na-ok' : (calc.status === 'dry' ? 'tm-na-dry' : (calc.status === 'err' ? 'tm-na-err' : ''))}`;
    });
    updateFooterSummary();
    renderSparkline();
  }

  function updateFooterSummary() {
    const total = state.queue.length;
    const warnings = state.queue.filter((r) => computeCotaNA(r).status === 'err').length;
    let text = `${total} ${total === 1 ? 'leitura na fila' : 'leituras na fila'}`;
    if (warnings > 0) text += ` • ⚠️ ${warnings} abaixo da cota fundo`;
    els.footerSummary.textContent = text;
  }

  // --- ENVIO SEQUENCIAL (ANTI RACE CONDITION) ---
  async function handleSubmit() {
    if (state.isSending || !state.selectedAsset) return;

    const prepared = [];
    const tsSet = new Set();

    for (let i = 0; i < state.queue.length; i++) {
      const r = state.queue[i];
      const ts = new Date(r.dtStr).getTime();
      if (!r.dtStr || isNaN(ts)) {
        showToast(`Linha ${i + 1}: Data/Hora inválida.`, 'error');
        return;
      }
      if (tsSet.has(ts)) {
        showToast(`Linha ${i + 1}: Data/Hora duplicada na fila.`, 'error');
        return;
      }
      tsSet.add(ts);

      const leit = parseFloat(r.leitura);
      if (!r.seco && isNaN(leit)) {
        showToast(`Linha ${i + 1}: Informe a leitura ou marque "Seco?".`, 'error');
        return;
      }
      prepared.push({ ts, seco: r.seco, leitura: leit });
    }

    const isEditingCota = els.toggleAlterarCota.checked;
    const newCotaBoca = parseFloat(els.inputCotaBoca.value);
    if (isEditingCota && isNaN(newCotaBoca)) {
      showToast('Informe um valor válido para a nova Cota Boca do Poço.', 'error');
      return;
    }

    prepared.sort((a, b) => a.ts - b.ts);

    state.isSending = true;
    els.btnSubmit.disabled = true;
    els.footerSummary.classList.add('hidden');
    els.progressWrap.classList.remove('hidden');

    const asset = state.selectedAsset;
    const endpoint = `/api/plugins/telemetry/ASSET/${asset.id}/SERVER_SCOPE`;

    try {
      for (let i = 0; i < prepared.length; i++) {
        const item = prepared[i];
        const pct = Math.round(((i + 1) / prepared.length) * 100);
        els.progressText.textContent = `Enviando leitura ${i + 1} de ${prepared.length}...`;
        els.progressFill.style.width = `${pct}%`;

        const payload = {
          sensor_seco: item.seco,
          at_ts: item.ts,
          alterar_fundo: isEditingCota
        };
        if (!item.seco) {
          payload.at_pio = item.leitura;
        }
        if (isEditingCota) {
          payload.cota_boca_poco = newCotaBoca;
        }

        await httpPost(endpoint, payload);

        if (i < prepared.length - 1) {
          await sleep(400);
        }
      }

      // Atualiza estado local
      state.sessionDoneIds.add(asset.id);
      const lastSent = prepared[prepared.length - 1];
      asset.at_ts = lastSent.ts;
      asset.sensor_seco = lastSent.seco;
      if (!lastSent.seco) asset.at_pio = lastSent.leitura;
      if (isEditingCota) asset.cota_boca_poco = newCotaBoca;

      els.activeLastTs.textContent = `Última leitura registrada: ${formatDisplayDate(asset.at_ts)}`;
      els.lastReadingVal.textContent = lastSent.seco ? 'Seco' : `${lastSent.leitura.toFixed(3)} m`;
      els.activeDoneBadge.classList.remove('hidden');
      els.toggleAlterarCota.checked = false;
      els.inputCotaBoca.disabled = true;
      els.cotaWarning.classList.add('hidden');

      state.queue = [createEmptyRow()];
      renderQueue();
      applySidebarFilters();
      showToast(`${prepared.length} leitura(s) enviada(s) para ${asset.name}!`, 'success');

      setTimeout(() => {
        if (state.selectedAsset && state.selectedAsset.id === asset.id) {
          loadSensorHistory(asset);
        }
      }, 1000);
    } catch (err) {
      console.error('Erro ao enviar leitura:', err);
      showToast('Falha durante o envio. Verifique o console.', 'error');
    } finally {
      state.isSending = false;
      els.btnSubmit.disabled = false;
      els.progressWrap.classList.add('hidden');
      els.footerSummary.classList.remove('hidden');
      els.progressFill.style.width = '0%';
    }
  }

  // --- EVENT LISTENERS ---
  els.btnRefresh.addEventListener('click', loadAssets);

  els.historyToggle.addEventListener('click', () => {
    els.historyCard.classList.toggle('collapsed');
  });

  els.searchInput.addEventListener('input', (e) => {
    state.searchTerm = e.target.value;
    applySidebarFilters();
  });

  els.filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      els.filterPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      state.filterMode = pill.dataset.filter;
      applySidebarFilters();
    });
  });

  els.sensorList.addEventListener('click', (e) => {
    const item = e.target.closest('.tm-sensor-item');
    if (item && !state.isSending) selectAsset(item.dataset.id);
  });

  els.toggleAlterarCota.addEventListener('change', (e) => {
    const active = e.target.checked;
    els.inputCotaBoca.disabled = !active;
    els.cotaWarning.classList.toggle('hidden', !active);
    if (!active && state.selectedAsset) {
      els.inputCotaBoca.value = state.selectedAsset.cota_boca_poco ?? '';
    }
    updateProfundidade();
    refreshRowPreviews();
  });

  els.inputCotaBoca.addEventListener('input', () => {
    updateProfundidade();
    refreshRowPreviews();
  });

  els.btnAddRow.addEventListener('click', () => {
    state.queue.push(createEmptyRow());
    renderQueue();
  });

  els.btnClearRows.addEventListener('click', () => {
    state.queue = [createEmptyRow()];
    renderQueue();
  });

  els.queueBody.addEventListener('input', (e) => {
    const tr = e.target.closest('tr');
    if (!tr) return;
    const row = state.queue.find((r) => r.uid === tr.dataset.uid);
    if (!row) return;

    if (e.target.classList.contains('tm-row-dt')) {
      row.dtStr = e.target.value;
      refreshRowPreviews();
    } else if (e.target.classList.contains('tm-row-leitura')) {
      row.leitura = e.target.value;
      refreshRowPreviews();
    }
  });

  els.queueBody.addEventListener('change', (e) => {
    if (!e.target.classList.contains('tm-row-seco')) return;
    const tr = e.target.closest('tr');
    const row = state.queue.find((r) => r.uid === tr.dataset.uid);
    if (!row) return;
    row.seco = e.target.checked;
    if (row.seco) row.leitura = '';
    renderQueue();
  });

  els.queueBody.addEventListener('click', (e) => {
    const tr = e.target.closest('tr');
    if (!tr) return;
    const uid = tr.dataset.uid;

    if (e.target.closest('.tm-btn-now')) {
      const row = state.queue.find((r) => r.uid === uid);
      if (row) {
        row.dtStr = toLocalDateTimeInput();
        renderQueue();
      }
    } else if (e.target.closest('.tm-btn-remove')) {
      if (state.queue.length === 1) {
        state.queue = [createEmptyRow()];
      } else {
        state.queue = state.queue.filter((r) => r.uid !== uid);
      }
      renderQueue();
    }
  });

  // Suporte a Ctrl+V direto do Excel (Col 1: Data/Hora | Col 2: Leitura ou "seco")
  els.workspace.addEventListener('paste', (e) => {
    const text = (e.clipboardData || window.clipboardData).getData('text');
    if (!text || !text.includes('\t')) return;
    e.preventDefault();

    const lines = text.trim().split(/\r?\n/);
    const imported = [];

    lines.forEach((line) => {
      const [rawDate, rawVal] = line.split('\t');
      const ts = parseFlexibleDate(rawDate);
      if (!ts) return;
      const valClean = (rawVal || '').trim().toLowerCase();
      const isSeco = valClean === 'seco' || valClean === 'sim' || valClean === 'true';
      const numStr = isSeco ? '' : valClean.replace(',', '.');
      imported.push(createEmptyRow(toLocalDateTimeInput(ts), numStr, isSeco));
    });

    if (imported.length > 0) {
      if (state.queue.length === 1 && !state.queue[0].leitura && !state.queue[0].seco) {
        state.queue = imported;
      } else {
        state.queue = state.queue.concat(imported);
      }
      renderQueue();
      showToast(`${imported.length} linha(s) colada(s) do Excel!`, 'info');
    }
  });

  els.btnSubmit.addEventListener('click', handleSubmit);
    
  // Inicialização
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => renderSparkline()).observe(els.sparklineCanvas);
  }
  loadAssets();
};
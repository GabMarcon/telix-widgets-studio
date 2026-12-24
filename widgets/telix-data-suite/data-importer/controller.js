'use esversion: 8';

self.onInit = function() {
    const $el = self.ctx.$container[0];
    const http = self.ctx.http;
    const settings = self.ctx.settings || {};

    // Biblioteca de Ícones Vetoriais SVG (Zero Emojis)
    const ICONS = {
        alert: '<svg class="ti-svg" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        check: '<svg class="ti-svg" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        error: '<svg class="ti-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        info: '<svg class="ti-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
        search: '<svg class="ti-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
        clock: '<svg class="ti-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
        expand: '<svg class="ti-svg" viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
        collapse: '<svg class="ti-svg" viewBox="0 0 24 24"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>'
    };

    const SERIES_COLORS = ['#0073bd', '#16a34a', '#d97706', '#9333ea', '#e11d48', '#0891b2', '#4f46e5', '#65a30d'];
    const STORAGE_KEY = 'telix_data_importer_prefs';
    let BATCH_SIZE = (settings.batchSize && Number(settings.batchSize) >= 50) ? Number(settings.batchSize) : 500;
    const SEND_CONCURRENCY = 4;
    const MAX_RETRIES = 3;

    // Referências de DOM
    const elCard = $el.querySelector('.ti-widget-card');
    const btnTabAsset = $el.querySelector('#ti-tab-asset');
    const btnTabDevice = $el.querySelector('#ti-tab-device');
    const btnTabSingle = $el.querySelector('#ti-tab-single');
    const btnTabMulti = $el.querySelector('#ti-tab-multi');
    const elModeTabsWrap = $el.querySelector('#ti-mode-tabs-wrap');
    const btnTemplate = $el.querySelector('#ti-btn-template');
    const elBtnTemplateLabel = $el.querySelector('#ti-btn-template-label');

    const elLblType = $el.querySelector('#ti-lbl-type');
    const elTypeSelect = $el.querySelector('#ti-entity-type-select');
    const elFieldSearch = $el.querySelector('#ti-field-search');
    const elSearchInput = $el.querySelector('#ti-entity-search');
    const elFieldSelect = $el.querySelector('#ti-field-select');
    const elLblEntitySelect = $el.querySelector('#ti-lbl-entity-select');
    const elEntitySelect = $el.querySelector('#ti-entity-select');
    const elFieldMatrixKey = $el.querySelector('#ti-field-matrix-key');
    const elInputTsKey = $el.querySelector('#ti-input-ts-key');
    const elDatalistKeys = $el.querySelector('#ti-ts-key-suggestions');
    const elSelectTz = $el.querySelector('#ti-select-tz');
    const elSelectEncoding = $el.querySelector('#ti-select-encoding');

    const elContextBox = $el.querySelector('#ti-context-box');
    const elDropZone = $el.querySelector('#ti-drop-zone');
    const elDropTitle = $el.querySelector('#ti-drop-title');
    const elDropSubtitle = $el.querySelector('#ti-drop-subtitle');
    const elFilePill = $el.querySelector('#ti-file-pill');
    const elFilePillText = $el.querySelector('#ti-file-pill-text');

    const elOutlierBoxTitle = $el.querySelector('#ti-outlier-box-title');
    const elOutlierBadge = $el.querySelector('#ti-outlier-badge');
    const elOutliersContainer = $el.querySelector('#ti-outliers-container');

    const btnImport = $el.querySelector('#ti-btn-import');
    const elBtnImportLabel = $el.querySelector('#ti-btn-import-label');
    const btnStop = $el.querySelector('#ti-btn-stop');
    const btnClearFile = $el.querySelector('#ti-btn-clear-file');
    const btnReset = $el.querySelector('#ti-btn-reset');
    const btnRetryDlq = $el.querySelector('#ti-btn-retry-dlq');
    const elBtnRetryDlqLabel = $el.querySelector('#ti-btn-retry-dlq-label');
    const btnDlqCsv = $el.querySelector('#ti-btn-dlq-csv');
    const elBtnDlqCsvLabel = $el.querySelector('#ti-btn-dlq-csv-label');
    const btnAuditLog = $el.querySelector('#ti-btn-audit-log');

    const elDiagnosticsPanel = $el.querySelector('#ti-diagnostics-panel');
    const elKpiValid = $el.querySelector('#ti-kpi-valid');
    const elKpiColLabel = $el.querySelector('#ti-kpi-col-label');
    const elKpiCols = $el.querySelector('#ti-kpi-cols');
    const elKpiOutliers = $el.querySelector('#ti-kpi-outliers');
    const elKpiErrors = $el.querySelector('#ti-kpi-errors');
    const elKpiPeriod = $el.querySelector('#ti-kpi-period');
    const elChipsStripLbl = $el.querySelector('#ti-chips-strip-lbl');
    const elHeaderChips = $el.querySelector('#ti-header-chips');
    const elSecoNote = $el.querySelector('#ti-seco-note');

    const elProgressArea = $el.querySelector('#ti-progress-area');
    const elProgressText = $el.querySelector('#ti-progress-text');
    const elEtaText = $el.querySelector('#ti-eta-text');
    const elProgressFill = $el.querySelector('#ti-progress-bar-fill');

    // Monitoramento (3 Abas)
    const elMonitorSection = $el.querySelector('#ti-monitor-section');
    const btnTabChart = $el.querySelector('#ti-tab-btn-chart');
    const btnTabData = $el.querySelector('#ti-tab-btn-data');
    const btnTabTerm = $el.querySelector('#ti-tab-btn-term');
    const elDataBadge = $el.querySelector('#ti-data-badge');
    const elTermBadge = $el.querySelector('#ti-term-badge');

    const elChartActions = $el.querySelector('#ti-chart-actions');
    const elDataActions = $el.querySelector('#ti-data-actions');
    const elTermActions = $el.querySelector('#ti-term-actions');
    const elPaneChart = $el.querySelector('#ti-pane-chart');
    const elPaneData = $el.querySelector('#ti-pane-data');
    const elPaneTerm = $el.querySelector('#ti-pane-term');

    const elChkDbOverlay = $el.querySelector('#ti-chk-db-overlay');
    const elChkShowOutliers = $el.querySelector('#ti-chk-show-outliers');
    const elChkIndepScale = $el.querySelector('#ti-chk-indep-scale');
    const btnRefreshDb = $el.querySelector('#ti-btn-refresh-db');
    const btnExpandChart = $el.querySelector('#ti-btn-expand-chart');
    const btnExpandData = $el.querySelector('#ti-btn-expand-data');
    const btnExpandTerm = $el.querySelector('#ti-btn-expand-term');
    const btnExportDiscards = $el.querySelector('#ti-btn-export-discards');
    const btnClearTerm = $el.querySelector('#ti-btn-clear-term');

    const elChartKeysChips = $el.querySelector('#ti-chart-keys-chips');
    const elChartMeta = $el.querySelector('#ti-chart-meta');
    const elCanvasContainer = $el.querySelector('#ti-canvas-container');
    const elCanvas = $el.querySelector('#ti-live-canvas');
    const elChartEmpty = $el.querySelector('#ti-chart-empty');
    const elChartEmptyText = $el.querySelector('#ti-chart-empty-text');
    const elChartTooltip = $el.querySelector('#ti-chart-tooltip');
    const elChartLegend = $el.querySelector('#ti-chart-legend');

    const elDiscardSection = $el.querySelector('#ti-discard-section');
    const elChkAllOutliers = $el.querySelector('#ti-chk-all-outliers');
    const elDiscardTbody = $el.querySelector('#ti-discard-tbody');
    const elPreviewThead = $el.querySelector('#ti-preview-thead');
    const elPreviewTbody = $el.querySelector('#ti-preview-tbody');
    const elTerminal = $el.querySelector('#ti-terminal');

    // Modal
    const elModalOverlay = $el.querySelector('#ti-confirm-overlay');
    const elModalTitle = $el.querySelector('#ti-modal-title');
    const elModalBody = $el.querySelector('#ti-modal-body');
    const btnModalCancel = $el.querySelector('#ti-modal-cancel');
    const btnModalConfirm = $el.querySelector('#ti-modal-confirm');

    // Estado Interno
    let currentEntityType = 'ASSET'; // 'ASSET' | 'DEVICE'
    let currentMode = 'single-entity'; // 'single-entity' (Tabular) | 'multi-entity' (Matriz)
    let entitiesByKind = { ASSET: [], DEVICE: [] };
    let entityByNameMap = { ASSET: new Map(), DEVICE: new Map() };
    let selectedEntity = null;

    let currentFile = null;
    let rawFileContent = null;
    let parsedState = null;

    let globalLimits = { min: '', max: '' };
    let columnLimits = {};
    let forcedOutlierState = new Map();

    let failedBatches = [];
    let auditLogs = [];

    let isBusy = false;
    let cancelRequested = false;
    let isDestroyed = false;
    let isMonitorFullscreen = false;
    let activeBottomTab = 'chart';
    let unreadTermAlerts = 0;
    let pendingModalAction = null;
    let entitySelectSeq = 0;
    let dbChartReqSeq = 0;

    let chartState = {
        availableSeries: [],
        selectedSeries: [],
        colorMap: {},
        csvSeries: {},
        csvOutlierSeries: {},
        dbSeries: {},
        hoverX: null
    };

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.csv,.txt';
    fileInput.style.display = 'none';
    $el.appendChild(fileInput);

    let resizeObs = null;
    if (typeof ResizeObserver !== 'undefined') {
        resizeObs = new ResizeObserver(() => {
            if (activeBottomTab === 'chart') renderLiveChart();
        });
        resizeObs.observe(elCanvasContainer);
    }

    function onKeyDownHandler(e) {
        if (e.key === 'Escape') {
            if (elModalOverlay.style.display === 'flex') closeConfirmationModal();
            else if (isMonitorFullscreen) setMonitorFullscreen(false);
        }
    }
    document.addEventListener('keydown', onKeyDownHandler);

    self.onDestroy = function() {
        isDestroyed = true;
        cancelRequested = true;
        if (resizeObs) resizeObs.disconnect();
        document.removeEventListener('keydown', onKeyDownHandler);
    };

    // =========================================================================
    // HELPERS & API
    // =========================================================================
    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function sanitizeCsvCell(val) {
        if (val === undefined || val === null) return '';
        const str = String(val);
        if (str.includes(';') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    }

    function sleep(ms) {
        return new Promise(r => setTimeout(r, ms));
    }

    function debounce(fn, delay) {
        let timer = null;
        return function(...args) {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), delay);
        };
    }

    function apiGet(url) {
        return new Promise((resolve, reject) => {
            http.get(url).subscribe({ next: resolve, error: reject });
        });
    }

    function apiPost(url, payload) {
        return new Promise((resolve, reject) => {
            http.post(url, payload, { headers: { 'Content-Type': 'application/json' } }).subscribe({ next: resolve, error: reject });
        });
    }

    function formatDateTimeBR(ts) {
        return new Date(ts).toLocaleString('pt-BR', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit', second: '2-digit'
        });
    }

    function formatShortAxisTime(ts, spanMs) {
        const d = new Date(ts);
        const pad = (n) => String(n).padStart(2, '0');
        if (spanMs <= 24 * 60 * 60 * 1000) return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
        return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    function formatNum(v) {
        if (v === null || v === undefined || !isFinite(v)) return '--';
        const abs = Math.abs(v);
        if (abs >= 10000) return String(Number(v.toFixed(1)));
        if (abs >= 100) return String(Number(v.toFixed(2)));
        if (abs >= 1) return String(Number(v.toFixed(3)));
        return String(Number(v.toFixed(4)));
    }

    function formatEta(seconds) {
        if (!isFinite(seconds) || seconds < 0) return 'Calculando...';
        const s = Math.round(seconds);
        if (s < 60) return `~${s}s`;
        const m = Math.floor(s / 60);
        return `~${m}m ${s % 60}s`;
    }

    function triggerBrowserDownload(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function showToastSuccess(msg) {
        if (self.ctx.$scope && typeof self.ctx.$scope.showSuccessToast === 'function') {
            self.ctx.$scope.showSuccessToast(msg, 3500, 'bottom', 'left', self.ctx.$scope.toastTargetId);
        }
    }

    function showToastError(msg) {
        if (self.ctx.$scope && typeof self.ctx.$scope.showErrorToast === 'function') {
            self.ctx.$scope.showErrorToast(msg, 'bottom', 'left', self.ctx.$scope.toastTargetId);
        }
    }

    function addLog(msg, level = 'info') {
        if (isDestroyed) return;
        const time = new Date().toLocaleTimeString('pt-BR');
        const plainLine = `[${time}] ${msg}`;
        auditLogs.push(plainLine);

        const div = document.createElement('div');
        div.className = `ti-log-row log-${level}`;

        let iconSvg = ICONS.info;
        if (level === 'ok') iconSvg = ICONS.check;
        else if (level === 'warn') iconSvg = ICONS.alert;
        else if (level === 'err') iconSvg = ICONS.error;
        else if (level === 'head') iconSvg = ICONS.search;

        const spanText = document.createElement('span');
        spanText.textContent = plainLine;
        div.innerHTML = iconSvg;
        div.appendChild(spanText);

        elTerminal.appendChild(div);
        elTerminal.scrollTop = elTerminal.scrollHeight;
        if (elTerminal.children.length > 300) {
            elTerminal.removeChild(elTerminal.firstChild);
        }

        if (activeBottomTab !== 'term' && (level === 'warn' || level === 'err')) {
            unreadTermAlerts++;
            elTermBadge.textContent = unreadTermAlerts > 99 ? '99+' : String(unreadTermAlerts);
            elTermBadge.style.display = 'inline-block';
        }
    }

    // =========================================================================
    // PREFERÊNCIAS
    // =========================================================================
    function initSettingsAndPrefs() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const prefs = JSON.parse(raw);
                if (prefs.entityType === 'ASSET' || prefs.entityType === 'DEVICE') currentEntityType = prefs.entityType;
                if (prefs.mode === 'single-entity' || prefs.mode === 'multi-entity') currentMode = prefs.mode;
                if (prefs.tz) elSelectTz.value = prefs.tz;
                if (prefs.encoding) elSelectEncoding.value = prefs.encoding;
            }
        } catch (e) {}

        if (settings.defaultMode === 'multi-asset') currentMode = 'multi-entity';
        else if (settings.defaultMode === 'single-asset') currentMode = 'single-entity';

        if (settings.lockMode && elModeTabsWrap) {
            elModeTabsWrap.style.display = 'none';
        }

        if (settings.defaultTimeseriesKey) {
            elInputTsKey.value = settings.defaultTimeseriesKey;
        }
        if (settings.allowedTimeseriesKeys && elDatalistKeys) {
            const keys = settings.allowedTimeseriesKeys.split(',').map(k => k.trim()).filter(Boolean);
            if (keys.length > 0) {
                elDatalistKeys.innerHTML = keys.map(k => `<option value="${escapeHtml(k)}"></option>`).join('');
            }
        }

        if (settings.defaultMinVal !== undefined && settings.defaultMinVal !== null) {
            globalLimits.min = String(settings.defaultMinVal);
        }
        if (settings.defaultMaxVal !== undefined && settings.defaultMaxVal !== null) {
            globalLimits.max = String(settings.defaultMaxVal);
        }
    }

    function savePrefs() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                entityType: currentEntityType,
                mode: currentMode,
                tz: elSelectTz.value,
                encoding: elSelectEncoding.value
            }));
        } catch (e) {}
    }

    // =========================================================================
    // CARREGAMENTO PAGINADO DE ENTIDADES
    // =========================================================================
    async function loadEntitiesForType(entityKind) {
        const user = self.ctx.currentUser;
        if (user && user.authority === 'SYS_ADMIN') {
            addLog('Bloqueado: Contas SYS_ADMIN não possuem equipamentos ou telemetria.', 'err');
            elContextBox.className = 'ti-context-box ti-invalid';
            elContextBox.innerHTML = `<span class="ti-ctx-content">${ICONS.error}<span>Acesso indisponível para SYS_ADMIN.</span></span>`;
            return;
        }

        const labelPlural = entityKind === 'ASSET' ? 'sensores (Assets)' : 'dataloggers (Devices)';
        addLog(`Carregando lista de ${labelPlural} do Telix...`, 'info');

        let page = 0;
        let hasNext = true;
        const list = [];
        const isCustomer = user && user.authority === 'CUSTOMER_USER';
        const endpointKind = entityKind === 'ASSET' ? 'assets' : 'devices';

        try {
            while (hasNext && page < 20 && !isDestroyed) {
                const url = isCustomer
                    ? `/api/customer/${user.customerId}/${endpointKind}?pageSize=500&page=${page}`
                    : `/api/tenant/${endpointKind}?pageSize=500&page=${page}`;

                const res = await apiGet(url);
                if (res && Array.isArray(res.data)) {
                    list.push(...res.data);
                    hasNext = Boolean(res.hasNext);
                    page++;
                } else {
                    hasNext = false;
                }
            }

            if (isDestroyed) return;
            list.sort((a, b) => a.name.localeCompare(b.name));
            entitiesByKind[entityKind] = list;

            const nameMap = new Map();
            list.forEach(item => {
                nameMap.set(item.name.trim().toLowerCase(), {
                    id: item.id.id,
                    name: item.name.trim(),
                    type: item.type || 'Padrão',
                    entityType: entityKind
                });
            });
            entityByNameMap[entityKind] = nameMap;

            addLog(`${list.length} ${labelPlural} carregados com sucesso.`, 'ok');

            if (currentEntityType === entityKind) {
                populateTypeFilterDropdown();
                renderEntitySelectDropdown();
                if (rawFileContent && currentFile) {
                    analyzeCSVContent(rawFileContent, currentFile.name, false);
                }
            }
        } catch (err) {
            addLog(`Erro ao carregar ${labelPlural}: ${err.message || JSON.stringify(err)}`, 'err');
        }
    }

    function populateTypeFilterDropdown() {
        const list = entitiesByKind[currentEntityType] || [];
        const types = [...new Set(list.map(e => e.type))].sort();
        const kindLabel = currentEntityType === 'ASSET' ? 'Tipos de Sensor' : 'Perfis de Datalogger';

        elTypeSelect.innerHTML = `<option value="ALL">Todos os ${kindLabel} (${list.length})</option>`;
        types.forEach(t => {
            const count = list.filter(e => e.type === t).length;
            const opt = document.createElement('option');
            opt.value = t;
            opt.textContent = `${t} (${count})`;
            elTypeSelect.appendChild(opt);
        });
    }

    function getFilteredEntities() {
        const list = entitiesByKind[currentEntityType] || [];
        const selectedType = elTypeSelect.value;
        const query = (elSearchInput.value || '').trim().toLowerCase();

        return list.filter(item => {
            const matchType = (!selectedType || selectedType === 'ALL' || item.type === selectedType);
            const matchQuery = (!query || item.name.toLowerCase().includes(query));
            return matchType && matchQuery;
        });
    }

    function renderEntitySelectDropdown() {
        const filtered = getFilteredEntities();
        const prevSelectedId = selectedEntity ? selectedEntity.id : '';

        elEntitySelect.innerHTML = '';
        if (filtered.length === 0) {
            elEntitySelect.innerHTML = '<option value="">Nenhum equipamento encontrado com este filtro</option>';
            onEntitySelected();
            return;
        }

        const kindWord = currentEntityType === 'ASSET' ? 'um sensor' : 'um datalogger';
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = `-- Selecione ${kindWord} (${filtered.length} disponíveis) --`;
        elEntitySelect.appendChild(placeholder);

        filtered.forEach(item => {
            const opt = document.createElement('option');
            opt.value = item.id.id;
            opt.textContent = `${item.name} [${item.type}]`;
            elEntitySelect.appendChild(opt);
        });

        if (prevSelectedId && filtered.some(e => e.id.id === prevSelectedId)) {
            elEntitySelect.value = prevSelectedId;
        } else if (settings.defaultTargetAsset) {
            const defaultMatch = filtered.find(e => e.name.toLowerCase() === settings.defaultTargetAsset.trim().toLowerCase());
            if (defaultMatch) elEntitySelect.value = defaultMatch.id.id;
        }

        onEntitySelected();
    }

    // =========================================================================
    // SELEÇÃO DE EQUIPAMENTO E CHAVES EXISTENTES
    // =========================================================================
    async function onEntitySelected() {
        if (isBusy) return;
        const seq = ++entitySelectSeq;

        if (currentMode === 'multi-entity') {
            selectedEntity = null;
            updateContextBanner();
            refreshDatabaseOverlaySeries();
            return;
        }

        const entityId = elEntitySelect.value;
        if (!entityId) {
            selectedEntity = null;
            updateContextBanner();
            chartState.dbSeries = {};
            if (!parsedState) {
                chartState.availableSeries = [];
                chartState.selectedSeries = [];
                renderChartSeriesChips();
            }
            renderLiveChart();
            updateImportButtonState();
            return;
        }

        const list = entitiesByKind[currentEntityType] || [];
        const rawObj = list.find(e => e.id.id === entityId);
        if (!rawObj) return;

        selectedEntity = {
            id: rawObj.id.id,
            name: rawObj.name.trim(),
            type: rawObj.type,
            entityType: currentEntityType,
            existingKeys: [],
            relationSummary: ''
        };

        elContextBox.className = 'ti-context-box ti-neutral';
        elContextBox.innerHTML = `<span class="ti-ctx-content">${ICONS.clock}<span>Consultando chaves de telemetria e vínculos de <b>${escapeHtml(selectedEntity.name)}</b>...</span></span>`;

        try {
            const [keysRes, relsRes] = await Promise.all([
                apiGet(`/api/plugins/telemetry/${currentEntityType}/${entityId}/keys/timeseries`).catch(() => []),
                (currentEntityType === 'ASSET'
                    ? apiGet(`/api/relations/info?toId=${entityId}&toType=ASSET`).catch(() => [])
                    : apiGet(`/api/relations/info?fromId=${entityId}&fromType=DEVICE`).catch(() => []))
            ]);

            if (seq !== entitySelectSeq || isDestroyed || !selectedEntity || selectedEntity.id !== entityId) return;

            selectedEntity.existingKeys = Array.isArray(keysRes) ? keysRes.sort() : [];

            if (currentEntityType === 'ASSET') {
                const dlRel = (relsRes || []).find(r => r.from && r.from.entityType === 'DEVICE' && /^sensor[1-4]$/i.test(r.type));
                if (dlRel) {
                    const ch = dlRel.type.replace(/sensor/i, '');
                    selectedEntity.relationSummary = `Vinculado ao Datalogger ${dlRel.fromName || dlRel.from.id} (Canal ${ch})`;
                }
            } else {
                const sensorRels = (relsRes || []).filter(r => r.to && r.to.entityType === 'ASSET' && /^sensor[1-4]$/i.test(r.type));
                if (sensorRels.length > 0) {
                    const mapStr = sensorRels.map(r => `${r.type}: ${r.toName || 'Sensor'}`).join(', ');
                    selectedEntity.relationSummary = `Sensores vinculados: ${mapStr}`;
                }
            }

            updateContextBanner();
            updateImportButtonState();

            if (!parsedState && selectedEntity.existingKeys.length > 0) {
                setupChartSeriesList(selectedEntity.existingKeys);
            }
            await refreshDatabaseOverlaySeries();
        } catch (err) {
            if (seq !== entitySelectSeq) return;
            updateContextBanner();
        }
    }

    function checkModeMismatchAndRenderBanner() {
        if (!parsedState || parsedState.colNames.length === 0) return false;
        const uniqueCols = parsedState.colNames;
        const activeNameMap = entityByNameMap[currentEntityType] || new Map();
        const matchCount = uniqueCols.filter(n => activeNameMap.has(n.toLowerCase())).length;

        // Caso 1: Usuário está no Modo Tabular, mas >= 50% das colunas do CSV são nomes de equipamentos cadastrados
        if (currentMode === 'single-entity' && matchCount >= 1 && matchCount >= uniqueCols.length * 0.5) {
            elContextBox.className = 'ti-context-box ti-warn-box';
            elContextBox.innerHTML = `
                <span class="ti-ctx-content">
                    ${ICONS.alert}
                    <span><b>Aviso de Formato:</b> As colunas deste CSV são nomes de equipamentos cadastrados (${matchCount}/${uniqueCols.length}), mas você está no <i>Modo Tabular</i>.</span>
                </span>
                <button type="button" class="ti-ctx-switch-btn" id="ti-btn-auto-switch-matrix">Alternar para Modo Matriz</button>
            `;
            const btnSwitch = elContextBox.querySelector('#ti-btn-auto-switch-matrix');
            if (btnSwitch) {
                btnSwitch.addEventListener('click', () => {
                    currentMode = 'multi-entity';
                    savePrefs();
                    updateModeAndEntityUI();
                    if (rawFileContent && currentFile) analyzeCSVContent(rawFileContent, currentFile.name, true);
                });
            }
            return true;
        }

        // Caso 2: Usuário está no Modo Matriz, mas 0 colunas batem com nomes de equipamentos (ex: colunas são chaves como cota, vazao)
        if (currentMode === 'multi-entity' && activeNameMap.size > 0 && matchCount === 0) {
            elContextBox.className = 'ti-context-box ti-warn-box';
            elContextBox.innerHTML = `
                <span class="ti-ctx-content">
                    ${ICONS.alert}
                    <span><b>Aviso de Formato:</b> Nenhuma coluna do CSV corresponde a equipamentos cadastrados (0/${uniqueCols.length}). Se as colunas forem chaves de telemetria, use o <i>Modo Tabular</i>.</span>
                </span>
                <button type="button" class="ti-ctx-switch-btn" id="ti-btn-auto-switch-tabular">Alternar para Modo Tabular</button>
            `;
            const btnSwitch = elContextBox.querySelector('#ti-btn-auto-switch-tabular');
            if (btnSwitch) {
                btnSwitch.addEventListener('click', () => {
                    currentMode = 'single-entity';
                    savePrefs();
                    updateModeAndEntityUI();
                    onEntitySelected();
                    if (rawFileContent && currentFile) analyzeCSVContent(rawFileContent, currentFile.name, true);
                });
            }
            return true;
        }

        return false;
    }

    function updateContextBanner() {
        if (checkModeMismatchAndRenderBanner()) return;

        const entityWord = currentEntityType === 'ASSET' ? 'Sensor (Asset)' : 'Datalogger (Device)';
        const entityPlural = currentEntityType === 'ASSET' ? 'Sensores (Assets)' : 'Dataloggers (Devices)';

        if (currentMode === 'single-entity') {
            if (!selectedEntity) {
                elContextBox.className = 'ti-context-box ti-neutral';
                elContextBox.innerHTML = `<span class="ti-ctx-content">${ICONS.info}<span><b>Modo Tabular:</b> Selecione o ${entityWord} acima antes de importar (ou baixe o modelo CSV personalizado).</span></span>`;
                return;
            }

            const keysText = selectedEntity.existingKeys.length > 0
                ? selectedEntity.existingKeys.slice(0, 8).join(', ') + (selectedEntity.existingKeys.length > 8 ? ` (+${selectedEntity.existingKeys.length - 8})` : '')
                : 'Nenhuma chave gravada ainda';

            const relHtml = selectedEntity.relationSummary
                ? ` &nbsp;|&nbsp; <b>Vínculo:</b> ${escapeHtml(selectedEntity.relationSummary)}`
                : '';

            elContextBox.className = 'ti-context-box ti-valid';
            elContextBox.innerHTML = `
                <span class="ti-ctx-content">
                    ${ICONS.check}
                    <span><b>Alvo Selecionado (${entityWord}):</b> ${escapeHtml(selectedEntity.name)} [${escapeHtml(selectedEntity.type)}] &nbsp;|&nbsp; <b>Chaves atuais:</b> <code>${escapeHtml(keysText)}</code>${relHtml}</span>
                </span>
            `;
        } else {
            const filtered = getFilteredEntities();
            const tsKey = (elInputTsKey.value || '').trim();
            const keyStatus = tsKey
                ? `Chave de destino: <code>${escapeHtml(tsKey)}</code>`
                : 'Informe a <b>Chave de Telemetria Destino</b> no campo acima';

            elContextBox.className = tsKey ? 'ti-context-box ti-valid' : 'ti-context-box ti-neutral';
            elContextBox.innerHTML = `
                <span class="ti-ctx-content">
                    ${tsKey ? ICONS.check : ICONS.info}
                    <span><b>Modo Matriz (N ${entityPlural} × 1 Chave):</b> ${filtered.length} equipamento(s) no filtro &nbsp;|&nbsp; ${keyStatus}</span>
                </span>
            `;
        }
    }

    function updateModeAndEntityUI() {
        const isAsset = currentEntityType === 'ASSET';
        const isSingle = currentMode === 'single-entity';

        btnTabAsset.classList.toggle('active', isAsset);
        btnTabDevice.classList.toggle('active', !isAsset);
        btnTabSingle.classList.toggle('active', isSingle);
        btnTabMulti.classList.toggle('active', !isSingle);

        elLblType.textContent = isAsset ? '3. Filtrar Tipo de Sensor' : '3. Filtrar Perfil de Datalogger';
        elLblEntitySelect.innerHTML = isAsset
            ? '5. Selecionar Sensor Alvo (Asset) <span class="ti-req">*</span>'
            : '5. Selecionar Datalogger Alvo (Device) <span class="ti-req">*</span>';

        elFieldSearch.style.display = isSingle ? 'flex' : 'none';
        elFieldSelect.style.display = isSingle ? 'flex' : 'none';
        elFieldMatrixKey.style.display = isSingle ? 'none' : 'flex';

        if (isSingle) {
            elDropSubtitle.textContent = `1ª Coluna: Data/Hora • 2ª+ Colunas: Chaves de Telemetria a gravar no ${isAsset ? 'Sensor' : 'Datalogger'} selecionado`;
            elKpiColLabel.textContent = 'Chaves Válidas';
            elChipsStripLbl.textContent = 'Chaves no Cabeçalho:';
            elOutlierBoxTitle.textContent = 'Limites Físicos por Chave (Individual)';
            elBtnTemplateLabel.textContent = selectedEntity ? `Modelo CSV (${selectedEntity.name})` : 'Baixar Modelo CSV';
        } else {
            elDropSubtitle.textContent = `1ª Coluna: Data/Hora • 2ª+ Colunas: Nomes Exatos dos ${isAsset ? 'Sensores (Assets)' : 'Dataloggers (Devices)'}`;
            elKpiColLabel.textContent = isAsset ? 'Sensores Localizados' : 'Dataloggers Localizados';
            elChipsStripLbl.textContent = isAsset ? 'Sensores no Cabeçalho:' : 'Dataloggers no Cabeçalho:';
            elOutlierBoxTitle.textContent = 'Limites Físicos da Chave (Global)';
            elBtnTemplateLabel.textContent = 'Baixar Modelo CSV (Matriz)';
        }

        updateContextBanner();
    }

    // =========================================================================
    // PARSER CSV, AUTO-DETECÇÃO DE MODO E DIAGNÓSTICO
    // =========================================================================
    function detectDelimiter(headerLine) {
        const countSemi = (headerLine.match(/;/g) || []).length;
        const countComma = (headerLine.match(/,/g) || []).length;
        const countTab = (headerLine.match(/\t/g) || []).length;
        if (countTab > countSemi && countTab > countComma) return '\t';
        return countSemi >= countComma ? ';' : ',';
    }

    function parseFlexibleDate(dateStr, tzSetting) {
        if (!dateStr) return NaN;
        const clean = dateStr.trim().replace(/['"]/g, '');
        if (!clean) return NaN;

        const brRegex = /^(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/;
        const brMatch = clean.match(brRegex);

        let year, month, day, hour = 12, minute = 0, second = 0;
        let hasExplicitTime = false;

        if (brMatch) {
            day = parseInt(brMatch[1], 10);
            month = parseInt(brMatch[2], 10) - 1;
            year = parseInt(brMatch[3], 10);
            if (year < 100) year += 2000;
            if (brMatch[4] !== undefined) {
                hour = parseInt(brMatch[4], 10);
                minute = parseInt(brMatch[5], 10);
                second = brMatch[6] !== undefined ? parseInt(brMatch[6], 10) : 0;
                hasExplicitTime = true;
            }
        } else {
            const isoRegex = /^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/;
            const isoMatch = clean.match(isoRegex);
            if (isoMatch) {
                year = parseInt(isoMatch[1], 10);
                month = parseInt(isoMatch[2], 10) - 1;
                day = parseInt(isoMatch[3], 10);
                if (isoMatch[4] !== undefined) {
                    hour = parseInt(isoMatch[4], 10);
                    minute = parseInt(isoMatch[5], 10);
                    second = isoMatch[6] !== undefined ? parseInt(isoMatch[6], 10) : 0;
                    hasExplicitTime = true;
                }
            } else {
                return NaN;
            }
        }

        if (month < 0 || month > 11 || day < 1 || day > 31 || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
            return NaN;
        }

        if (!hasExplicitTime) {
            return Date.UTC(year, month, day, 12, 0, 0);
        }

        if (tzSetting === 'local') {
            return new Date(year, month, day, hour, minute, second).getTime();
        }

        const offsetHours = parseFloat(tzSetting);
        return Date.UTC(year, month, day, hour, minute, second) - (offsetHours * 3600 * 1000);
    }

    function getActiveLimitsForColumn(colName) {
        const rawLimits = (currentMode === 'multi-entity')
            ? globalLimits
            : (columnLimits[colName] || { min: '', max: '' });

        const minStr = String(rawLimits.min ?? '').trim();
        const maxStr = String(rawLimits.max ?? '').trim();

        const min = (minStr !== '' && !isNaN(Number(minStr))) ? Number(minStr) : null;
        const max = (maxStr !== '' && !isNaN(Number(maxStr))) ? Number(maxStr) : null;

        return { min, max };
    }

    function parseNumericCell(rawCell, colName) {
        if (rawCell === undefined || rawCell === null) return { type: 'empty' };
        const trimmed = String(rawCell).trim().replace(/^["']|["']$/g, '').trim();

        if (trimmed === '' || trimmed === '-' || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'nan') {
            return { type: 'empty' };
        }

        if (trimmed.toLowerCase() === 'seco') {
            return { type: 'seco', value: true };
        }

        let normalized = trimmed;
        if (normalized.includes(',') && normalized.includes('.')) {
            if (normalized.lastIndexOf(',') > normalized.lastIndexOf('.')) {
                normalized = normalized.replace(/\./g, '').replace(',', '.');
            } else {
                normalized = normalized.replace(/,/g, '');
            }
        } else if (normalized.includes(',')) {
            normalized = normalized.replace(',', '.');
        }

        const num = Number(normalized);
        if (!isNaN(num) && isFinite(num)) {
            const { min, max } = getActiveLimitsForColumn(colName);
            if (min !== null && num < min) {
                return { type: 'outlier', value: num, reason: `< Mín (${min})` };
            }
            if (max !== null && num > max) {
                return { type: 'outlier', value: num, reason: `> Máx (${max})` };
            }
            return { type: 'number', value: num };
        }

        return { type: 'invalid', raw: trimmed };
    }

    function processSelectedFile(file, isNewUpload = false) {
        if (!file.name.toLowerCase().endsWith('.csv') && !file.name.toLowerCase().endsWith('.txt')) {
            showToastError('Formato inválido. Selecione um arquivo .CSV ou .TXT');
            return;
        }

        currentFile = file;
        if (isNewUpload) {
            forcedOutlierState.clear();
            failedBatches = [];
            updateRecoveryButtons();
        }

        const encoding = elSelectEncoding.value || 'UTF-8';
        const reader = new FileReader();

        reader.onload = async function(evt) {
            try {
                rawFileContent = evt.target.result;
                await analyzeCSVContent(rawFileContent, file.name, true);
                addLog(`Planilha "${file.name}" carregada e analisada com sucesso.`, 'ok');
            } catch (err) {
                showToastError('Falha ao analisar planilha: ' + (err.message || err));
                addLog(`Erro ao analisar planilha "${file.name}": ${err.message || err}`, 'err');
            }
        };

        reader.onerror = function() {
            showToastError('Erro de leitura do arquivo local.');
        };

        reader.readAsText(file, encoding);
    }

    async function analyzeCSVContent(rawText, fileName, rebuildOutlierDOM = true) {
        const cleanText = rawText.replace(/^\uFEFF/, '');
        const rawLines = cleanText.split(/\r?\n/).filter(l => l.trim().length > 0);

        if (rawLines.length < 2) {
            throw new Error('A planilha precisa conter pelo menos o cabeçalho e 1 linha de dados.');
        }

        const delimiter = detectDelimiter(rawLines[0]);
        const headers = rawLines[0].split(delimiter).map(h => h.trim().replace(/^["']|["']$/g, '').trim());

        if (headers.length < 2) {
            throw new Error('Cabeçalho inválido. A 1ª coluna deve ser Data/Hora e a 2ª em diante as variáveis ou equipamentos.');
        }

        const colNames = headers.slice(1);
        const uniqueColNames = [...new Set(colNames.filter(Boolean))];

        if (uniqueColNames.length === 0) {
            throw new Error('Nenhuma coluna de dados identificada a partir da 2ª coluna.');
        }

        const activeNameMap = entityByNameMap[currentEntityType] || new Map();

        uniqueColNames.forEach(col => {
            if (!columnLimits[col]) {
                columnLimits[col] = { min: '', max: '' };
            }
        });

        const tzSetting = elSelectTz.value || '-3';
        const isMulti = currentMode === 'multi-entity';

        let validPointsCount = 0;
        let emptyCellsCount = 0;
        let invalidCellsCount = 0;
        let retainedOutliersCount = 0;
        let recoveredOutliersCount = 0;
        let secoCount = 0;
        let minTs = Infinity;
        let maxTs = -Infinity;

        const dataByColumn = {};
        const countPerColumn = {};
        const outliersPerColumn = {};
        const validKeySyntax = {};
        const retainedItems = [];
        const csvSeries = {};
        const csvOutlierSeries = {};
        let duplicateRowsMerged = 0;

        // Mapas de desduplicação por coluna e timestamp
        const perColTsMap = {};
        uniqueColNames.forEach(col => {
            dataByColumn[col] = [];
            countPerColumn[col] = 0;
            outliersPerColumn[col] = 0;
            validKeySyntax[col] = !/\s/.test(col);
            csvSeries[col] = [];
            csvOutlierSeries[col] = [];
            perColTsMap[col] = new Map(); // ts -> { type, value, isRecovered }

            if (!isMulti && !validKeySyntax[col]) {
                retainedItems.push({
                    uid: `HEADER__${col}`,
                    rowNumber: 1,
                    ts: null,
                    dateStr: 'Cabeçalho',
                    colName: col,
                    rawVal: col,
                    numVal: null,
                    reason: 'Nome da coluna contém espaços em branco (inválido como chave)',
                    canRecover: false,
                    forceInclude: false
                });
            }
        });

        const tabularRowsByTs = {};
        const previewRows = [];

        for (let i = 1; i < rawLines.length; i++) {
            const lineStr = rawLines[i];
            const cols = lineStr.split(delimiter);
            if (cols.every(c => c.trim() === '')) continue;

            const rowNum = i + 1;
            const dateRaw = cols[0];
            const ts = parseFlexibleDate(dateRaw, tzSetting);

            if (isNaN(ts)) {
                invalidCellsCount++;
                retainedItems.push({
                    uid: `ROW_${rowNum}__DATE`,
                    rowNumber: rowNum,
                    ts: null,
                    dateStr: dateRaw || '(vazio)',
                    colName: '1ª Coluna (Data/Hora)',
                    rawVal: dateRaw || '(vazio)',
                    numVal: null,
                    reason: 'Data/Hora em formato inválido — linha inteira ignorada',
                    canRecover: false,
                    forceInclude: false
                });

                if (previewRows.length < 20) {
                    previewRows.push({
                        rowNum,
                        dateRaw: dateRaw || 'Vazio',
                        tsValid: false,
                        cells: headers.slice(1).map(() => ({ type: 'invalid', display: 'Data Inválida' }))
                    });
                }
                continue;
            }

            if (ts < minTs) minTs = ts;
            if (ts > maxTs) maxTs = ts;

            const previewCells = [];

            for (let colIdx = 1; colIdx < headers.length; colIdx++) {
                const colName = headers[colIdx];
                if (!colName) continue;

                if (!isMulti && !validKeySyntax[colName]) {
                    previewCells.push({ type: 'invalid', display: 'Chave Inválida' });
                    continue;
                }

                const cellRaw = cols[colIdx];
                const parsedCell = parseNumericCell(cellRaw, colName);
                const uid = `${rowNum}__${colName}`;

                if (parsedCell.type === 'empty') {
                    emptyCellsCount++;
                    previewCells.push({ type: 'empty', display: '—' });
                    continue;
                }

                if (parsedCell.type === 'invalid') {
                    invalidCellsCount++;
                    retainedItems.push({
                        uid,
                        rowNumber: rowNum,
                        ts,
                        dateStr: formatDateTimeBR(ts),
                        colName,
                        rawVal: parsedCell.raw,
                        numVal: null,
                        reason: 'Valor não numérico / texto desconhecido',
                        canRecover: false,
                        forceInclude: false
                    });
                    previewCells.push({ type: 'invalid', display: `Erro (${parsedCell.raw})` });
                    continue;
                }

                const targetExistsInMulti = !isMulti || activeNameMap.has(colName.toLowerCase());

                if (parsedCell.type === 'outlier') {
                    const isForced = Boolean(forcedOutlierState.get(uid));
                    retainedItems.push({
                        uid,
                        rowNumber: rowNum,
                        ts,
                        dateStr: formatDateTimeBR(ts),
                        colName,
                        rawVal: formatNum(parsedCell.value),
                        numVal: parsedCell.value,
                        reason: `Outlier fora do limite (${parsedCell.reason})`,
                        canRecover: targetExistsInMulti,
                        forceInclude: isForced && targetExistsInMulti
                    });

                    if (!isForced || !targetExistsInMulti) {
                        retainedOutliersCount++;
                        outliersPerColumn[colName] = (outliersPerColumn[colName] || 0) + 1;
                        csvOutlierSeries[colName].push({ ts, val: parsedCell.value, reason: parsedCell.reason, uid });
                        previewCells.push({ type: 'outlier', display: `${formatNum(parsedCell.value)} (${parsedCell.reason})` });
                        continue;
                    }
                }

                // Armazena no mapa desduplicado por coluna e timestamp
                if (!isMulti || activeNameMap.has(colName.toLowerCase())) {
                    const colMap = perColTsMap[colName];
                    if (colMap.has(ts)) duplicateRowsMerged++;
                    colMap.set(ts, {
                        type: parsedCell.type === 'seco' ? 'seco' : 'number',
                        value: parsedCell.value,
                        isRecovered: parsedCell.type === 'outlier'
                    });
                }

                if (parsedCell.type === 'seco') {
                    previewCells.push({ type: 'seco', display: 'SECO (true)' });
                } else if (parsedCell.type === 'outlier') {
                    previewCells.push({ type: 'recovered', display: `${formatNum(parsedCell.value)} (Incluído)` });
                } else {
                    previewCells.push({ type: 'number', display: formatNum(parsedCell.value) });
                }
            }

            if (previewRows.length < 20) {
                previewRows.push({
                    rowNum,
                    dateRaw,
                    ts,
                    tsValid: true,
                    cells: previewCells
                });
            }
        }

        // Consolida contadores exatos e séries do gráfico a partir dos mapas desduplicados
        uniqueColNames.forEach(colName => {
            const colMap = perColTsMap[colName];
            const sortedTs = Array.from(colMap.keys()).sort((a, b) => a - b);

            sortedTs.forEach(ts => {
                const entry = colMap.get(ts);
                countPerColumn[colName]++;
                if (entry.isRecovered) recoveredOutliersCount++;

                if (entry.type === 'seco') {
                    secoCount++;
                    if (isMulti) {
                        dataByColumn[colName].push({ ts, isSeco: true });
                        validPointsCount++;
                    } else {
                        if (!tabularRowsByTs[ts]) tabularRowsByTs[ts] = {};
                        if (tabularRowsByTs[ts]['sensor_seco'] === undefined) validPointsCount++;
                        tabularRowsByTs[ts]['sensor_seco'] = true;
                    }
                } else {
                    csvSeries[colName].push({ ts, val: entry.value, isRecovered: entry.isRecovered });
                    if (isMulti) {
                        dataByColumn[colName].push({ ts, value: entry.value, isSeco: false });
                        validPointsCount++;
                    } else {
                        if (!tabularRowsByTs[ts]) tabularRowsByTs[ts] = {};
                        if (tabularRowsByTs[ts][colName] === undefined) validPointsCount++;
                        tabularRowsByTs[ts][colName] = entry.value;
                    }
                }
            });

            csvOutlierSeries[colName].sort((a, b) => a.ts - b.ts);
        });

        parsedState = {
            fileName,
            delimiter: delimiter === '\t' ? 'TAB' : delimiter,
            headers: headers.slice(1),
            colNames: uniqueColNames,
            dataByColumn,
            tabularRowsByTs,
            countPerColumn,
            outliersPerColumn,
            validKeySyntax,
            validPointsCount,
            emptyCellsCount,
            invalidCellsCount,
            retainedOutliersCount,
            recoveredOutliersCount,
            secoCount,
            minTs: minTs === Infinity ? null : minTs,
            maxTs: maxTs === -Infinity ? null : maxTs,
            previewRows,
            retainedItems
        };

        chartState.csvSeries = csvSeries;
        chartState.csvOutlierSeries = csvOutlierSeries;

        if (duplicateRowsMerged > 0 && rebuildOutlierDOM) {
            addLog(`Nota: ${duplicateRowsMerged} medição(ões) com timestamps duplicados foram mescladas (último valor da planilha prevaleceu).`, 'info');
        }

        renderDiagnosticsAndTables(rebuildOutlierDOM);
        updateContextBanner();
        setupChartSeriesList(uniqueColNames, rebuildOutlierDOM);
        await refreshDatabaseOverlaySeries();
    }

    // =========================================================================
    // RENDERIZAÇÃO DA INTERFACE (KPIS, CHIPS, OUTLIERS E TABELAS)
    // =========================================================================
    function renderDiagnosticsAndTables(rebuildOutlierDOM = true) {
        if (!parsedState) return;
        const st = parsedState;
        const isMulti = currentMode === 'multi-entity';
        const activeNameMap = entityByNameMap[currentEntityType] || new Map();

        elDropZone.classList.add('has-file');
        elDropTitle.innerHTML = `Arquivo carregado: <b>${escapeHtml(st.fileName)}</b> (Delimitador: <code>${escapeHtml(st.delimiter)}</code>)`;
        elFilePill.style.display = 'inline-block';
        elFilePillText.textContent = `${st.validPointsCount.toLocaleString('pt-BR')} pts`;
        btnClearFile.style.display = 'inline-flex';
        elDiagnosticsPanel.style.display = 'flex';

        elKpiValid.textContent = st.validPointsCount.toLocaleString('pt-BR');
        elKpiOutliers.textContent = st.retainedOutliersCount.toLocaleString('pt-BR');
        elKpiErrors.textContent = `${st.invalidCellsCount.toLocaleString('pt-BR')} / ${st.emptyCellsCount.toLocaleString('pt-BR')}`;

        if (isMulti) {
            const foundCount = st.colNames.filter(n => activeNameMap.has(n.toLowerCase())).length;
            elKpiCols.textContent = `${foundCount}/${st.colNames.length}`;
        } else {
            const validCols = st.colNames.filter(n => st.validKeySyntax[n]).length;
            elKpiCols.textContent = `${validCols}/${st.colNames.length}`;
        }

        if (st.minTs && st.maxTs) {
            const fmtShort = (ms) => new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
            elKpiPeriod.textContent = `${fmtShort(st.minTs)} → ${fmtShort(st.maxTs)}`;
        } else {
            elKpiPeriod.textContent = 'Sem datas válidas';
        }

        if (st.retainedOutliersCount > 0) {
            elOutlierBadge.style.display = 'inline-block';
            elOutlierBadge.textContent = `${st.retainedOutliersCount} retido(s)`;
        } else {
            elOutlierBadge.style.display = 'none';
        }

        const totalRetainedActive = st.retainedItems.filter(it => !it.forceInclude).length;
        if (totalRetainedActive > 0) {
            elDataBadge.style.display = 'inline-block';
            elDataBadge.textContent = totalRetainedActive > 99 ? '99+' : String(totalRetainedActive);
            btnExportDiscards.style.display = 'inline-flex';
        } else {
            elDataBadge.style.display = 'none';
            btnExportDiscards.style.display = st.retainedItems.length > 0 ? 'inline-flex' : 'none';
        }

        elHeaderChips.innerHTML = '';
        st.colNames.forEach(name => {
            const chip = document.createElement('div');
            const count = st.countPerColumn[name] || 0;

            if (isMulti) {
                const entity = activeNameMap.get(name.toLowerCase());
                chip.className = `ti-chip ${entity ? 'ti-chip-ok' : 'ti-chip-err'}`;
                chip.innerHTML = `<span>${entity ? '●' : '✕'} ${escapeHtml(name)}</span><span class="ti-chip-count">${entity ? count + ' pts' : 'Não cadastrado'}</span>`;
                chip.title = entity
                    ? `${entity.name} [${entity.type}] localizado (ID: ${entity.id})`
                    : `Equipamento "${name}" não encontrado no cadastro do Telix.`;
            } else {
                const syntaxOk = st.validKeySyntax[name];
                const existsInDb = selectedEntity && selectedEntity.existingKeys.includes(name);
                chip.className = `ti-chip ${syntaxOk ? 'ti-chip-key' : 'ti-chip-err'}`;
                chip.innerHTML = `<span>${syntaxOk ? (existsInDb ? '●' : '+') : '✕'} ${escapeHtml(name)}</span><span class="ti-chip-count">${syntaxOk ? count + ' pts' : 'Espaço inválido'}</span>`;
                chip.title = syntaxOk
                    ? (existsInDb ? `Chave "${name}" já existe no equipamento` : `Nova chave "${name}" será criada`)
                    : `Coluna "${name}" possui espaços e não pode ser chave.`;
            }
            elHeaderChips.appendChild(chip);
        });

        elSecoNote.style.display = st.secoCount > 0 ? 'inline-flex' : 'none';

        if (rebuildOutlierDOM) {
            renderOutlierInputsDOM(st);
        } else {
            updateOutlierDropPills(st);
        }

        renderRetainedOutliersTable(st);
        renderPreviewTable(st);
        updateImportButtonState();
    }

    function renderOutlierInputsDOM(st) {
        const triggerRecalc = debounce(() => {
            if (rawFileContent && currentFile) {
                analyzeCSVContent(rawFileContent, currentFile.name, false);
            }
        }, 320);

        if (currentMode === 'multi-entity') {
            elOutliersContainer.innerHTML = `
                <div class="ti-outlier-row">
                    <div class="ti-outlier-key"><span class="ti-outlier-key-txt">Limite Global</span></div>
                    <input type="number" step="any" id="ti-input-gmin" class="ti-input ti-input-xs" placeholder="Mín (ex: 0)" value="${escapeHtml(globalLimits.min)}">
                    <input type="number" step="any" id="ti-input-gmax" class="ti-input ti-input-xs" placeholder="Máx (ex: 1000)" value="${escapeHtml(globalLimits.max)}">
                </div>
            `;

            const minEl = elOutliersContainer.querySelector('#ti-input-gmin');
            const maxEl = elOutliersContainer.querySelector('#ti-input-gmax');
            minEl.addEventListener('input', (e) => { globalLimits.min = e.target.value; triggerRecalc(); });
            maxEl.addEventListener('input', (e) => { globalLimits.max = e.target.value; triggerRecalc(); });
        } else {
            elOutliersContainer.innerHTML = st.colNames.map((colName, idx) => {
                const lim = columnLimits[colName] || { min: '', max: '' };
                const drops = st.outliersPerColumn[colName] || 0;
                const pillStyle = drops > 0 ? 'display:inline-block;' : 'display:none;';
                return `
                    <div class="ti-outlier-row">
                        <div class="ti-outlier-key" title="${escapeHtml(colName)}">
                            <span class="ti-outlier-key-txt">${escapeHtml(colName)}</span>
                            <span class="ti-outlier-drop-pill" id="ti-drop-pill-${idx}" style="${pillStyle}">-${drops}</span>
                        </div>
                        <input type="number" step="any" class="ti-input ti-input-xs" data-col-idx="${idx}" data-bound="min" placeholder="Mín" value="${escapeHtml(lim.min)}">
                        <input type="number" step="any" class="ti-input ti-input-xs" data-col-idx="${idx}" data-bound="max" placeholder="Máx" value="${escapeHtml(lim.max)}">
                    </div>
                `;
            }).join('');

            elOutliersContainer.querySelectorAll('input[data-col-idx]').forEach(inp => {
                inp.addEventListener('input', (e) => {
                    const colIdx = Number(e.target.getAttribute('data-col-idx'));
                    const bound = e.target.getAttribute('data-bound');
                    const colName = st.colNames[colIdx];
                    if (colName && columnLimits[colName]) {
                        columnLimits[colName][bound] = e.target.value;
                        triggerRecalc();
                    }
                });
            });
        }
    }

    function updateOutlierDropPills(st) {
        if (currentMode !== 'single-entity') return;
        st.colNames.forEach((colName, idx) => {
            const pill = $el.querySelector(`#ti-drop-pill-${idx}`);
            if (!pill) return;
            const drops = st.outliersPerColumn[colName] || 0;
            pill.style.display = drops > 0 ? 'inline-block' : 'none';
            pill.textContent = `-${drops}`;
        });
    }

    function renderRetainedOutliersTable(st) {
        elDiscardTbody.innerHTML = '';
        if (st.retainedItems.length === 0) {
            elDiscardSection.style.display = 'none';
            return;
        }

        elDiscardSection.style.display = 'flex';
        const recoverableItems = st.retainedItems.filter(it => it.canRecover);
        const allRecoverableChecked = recoverableItems.length > 0 && recoverableItems.every(it => it.forceInclude);

        elChkAllOutliers.disabled = isBusy || recoverableItems.length === 0;
        elChkAllOutliers.checked = allRecoverableChecked;

        const MAX_ROWS = 250;
        const slice = st.retainedItems.slice(0, MAX_ROWS);

        slice.forEach(item => {
            const tr = document.createElement('tr');
            if (!item.canRecover) tr.className = 'ti-row-locked';
            else if (item.forceInclude) tr.className = 'ti-row-included';

            const tdChk = document.createElement('td');
            tdChk.style.textAlign = 'center';
            const chk = document.createElement('input');
            chk.type = 'checkbox';
            chk.checked = Boolean(item.forceInclude);
            chk.disabled = isBusy || !item.canRecover;
            chk.title = item.canRecover
                ? 'Marque para forçar a inclusão deste outlier na importação'
                : 'Bloqueado: erro de sintaxe/data ou equipamento inexistente';

            if (item.canRecover) {
                chk.addEventListener('change', () => {
                    forcedOutlierState.set(item.uid, chk.checked);
                    if (rawFileContent && currentFile) {
                        analyzeCSVContent(rawFileContent, currentFile.name, false);
                    }
                });
            }
            tdChk.appendChild(chk);

            const tdLine = document.createElement('td');
            tdLine.textContent = `#${item.rowNumber}`;

            const tdDate = document.createElement('td');
            tdDate.textContent = item.dateStr;

            const tdCol = document.createElement('td');
            tdCol.innerHTML = `<b>${escapeHtml(item.colName)}</b>`;

            const tdVal = document.createElement('td');
            tdVal.textContent = item.rawVal;

            const tdReason = document.createElement('td');
            tdReason.textContent = item.forceInclude ? `${item.reason} [INCLUÍDO MANUALMENTE]` : item.reason;

            tr.appendChild(tdChk);
            tr.appendChild(tdLine);
            tr.appendChild(tdDate);
            tr.appendChild(tdCol);
            tr.appendChild(tdVal);
            tr.appendChild(tdReason);
            elDiscardTbody.appendChild(tr);
        });

        if (st.retainedItems.length > MAX_ROWS) {
            const trMore = document.createElement('tr');
            const tdMore = document.createElement('td');
            tdMore.colSpan = 6;
            tdMore.style.textAlign = 'center';
            tdMore.style.fontStyle = 'italic';
            tdMore.textContent = `Exibindo os primeiros ${MAX_ROWS} de ${st.retainedItems.length} itens. Use o botão CSV para ver todos.`;
            trMore.appendChild(tdMore);
            elDiscardTbody.appendChild(trMore);
        }
    }

    function renderPreviewTable(st) {
        const maxCols = Math.min(st.headers.length, 10);
        const extraCols = st.headers.length - maxCols;

        let headHtml = '<tr><th>Linha</th><th>Data/Hora (Convertida)</th>';
        for (let i = 0; i < maxCols; i++) {
            headHtml += `<th>${escapeHtml(st.headers[i] || '-')}</th>`;
        }
        if (extraCols > 0) headHtml += `<th>+${extraCols} col(s)</th>`;
        headHtml += '</tr>';
        elPreviewThead.innerHTML = headHtml;

        if (st.previewRows.length === 0) {
            elPreviewTbody.innerHTML = `<tr><td colspan="${maxCols + 3}" class="ti-cell-empty">Nenhuma linha válida para pré-visualizar.</td></tr>`;
            return;
        }

        elPreviewTbody.innerHTML = st.previewRows.map(row => {
            const lineCell = `<td>#${row.rowNum}</td>`;
            const dateCell = row.tsValid
                ? `<td><b>${formatDateTimeBR(row.ts)}</b></td>`
                : `<td class="ti-cell-err">${escapeHtml(row.dateRaw)} (Inválida)</td>`;

            let cellsHtml = '';
            for (let i = 0; i < maxCols; i++) {
                const c = row.cells[i] || { type: 'empty', display: '—' };
                let cls = '';
                if (c.type === 'seco') cls = 'ti-cell-seco';
                else if (c.type === 'invalid' || c.type === 'outlier') cls = 'ti-cell-err';
                else if (c.type === 'recovered') cls = 'ti-cell-recovered';
                else if (c.type === 'empty') cls = 'ti-cell-empty';

                cellsHtml += `<td class="${cls}">${escapeHtml(String(c.display))}</td>`;
            }
            if (extraCols > 0) cellsHtml += `<td class="ti-cell-empty">...</td>`;
            return `<tr>${lineCell}${dateCell}${cellsHtml}</tr>`;
        }).join('');
    }

    function updateImportButtonState() {
        if (!parsedState || isBusy) {
            btnImport.disabled = true;
            if (!parsedState) elBtnImportLabel.textContent = 'Confirmar e Importar Dados (0 pts)';
            return;
        }

        const pts = parsedState.validPointsCount;
        elBtnImportLabel.textContent = `Confirmar e Importar (${pts.toLocaleString('pt-BR')} pts)`;

        if (currentMode === 'single-entity') {
            btnImport.disabled = (pts === 0 || !selectedEntity);
        } else {
            const activeNameMap = entityByNameMap[currentEntityType] || new Map();
            const foundEntities = parsedState.colNames.filter(n => activeNameMap.has(n.toLowerCase()));
            const tsKey = (elInputTsKey.value || '').trim();
            btnImport.disabled = (pts === 0 || foundEntities.length === 0 || !tsKey || /\s/.test(tsKey));
        }
    }

    // =========================================================================
    // GRÁFICO INTERATIVO COM SOBREPOSIÇÃO DO BANCO E PAGINAÇÃO ADAPTATIVA
    // =========================================================================
    function setupChartSeriesList(seriesNames, resetSelection = true) {
        chartState.availableSeries = seriesNames.slice();
        chartState.colorMap = {};
        seriesNames.forEach((name, idx) => {
            chartState.colorMap[name] = SERIES_COLORS[idx % SERIES_COLORS.length];
        });

        if (resetSelection || chartState.selectedSeries.length === 0) {
            chartState.selectedSeries = seriesNames.slice(0, Math.min(3, seriesNames.length));
        } else {
            chartState.selectedSeries = chartState.selectedSeries.filter(s => seriesNames.includes(s));
            if (chartState.selectedSeries.length === 0 && seriesNames.length > 0) {
                chartState.selectedSeries = [seriesNames[0]];
            }
        }

        renderChartSeriesChips();
        renderChartLegend();
        renderLiveChart();
    }

    function renderChartSeriesChips() {
        elChartKeysChips.innerHTML = '';
        if (chartState.availableSeries.length === 0) {
            elChartKeysChips.innerHTML = '<span class="ti-chips-placeholder">Carregue um CSV ou selecione um equipamento para listar as séries.</span>';
            return;
        }

        chartState.availableSeries.forEach(sName => {
            const isActive = chartState.selectedSeries.includes(sName);
            const color = chartState.colorMap[sName] || SERIES_COLORS[0];
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `ti-key-chip${isActive ? ' ti-chip-active' : ''}`;
            btn.style.setProperty('--chip-color', color);
            btn.innerHTML = `<span class="ti-chip-dot"></span><span>${escapeHtml(sName)}</span>`;

            btn.addEventListener('click', async () => {
                const idx = chartState.selectedSeries.indexOf(sName);
                if (idx >= 0) chartState.selectedSeries.splice(idx, 1);
                else chartState.selectedSeries.push(sName);
                renderChartSeriesChips();
                await refreshDatabaseOverlaySeries();
            });
            elChartKeysChips.appendChild(btn);
        });
    }

    async function refreshDatabaseOverlaySeries() {
        const reqSeq = ++dbChartReqSeq;
        chartState.dbSeries = {};

        if (!elChkDbOverlay.checked || chartState.selectedSeries.length === 0) {
            renderChartLegend();
            renderLiveChart();
            return;
        }

        let startTs, endTs;
        if (parsedState && parsedState.minTs && parsedState.maxTs) {
            const padMs = Math.max(60000, Math.floor((parsedState.maxTs - parsedState.minTs) * 0.05));
            startTs = parsedState.minTs - padMs;
            endTs = parsedState.maxTs + padMs;
        } else {
            endTs = Date.now();
            startTs = endTs - (30 * 24 * 3600 * 1000);
        }

        const RAW_LIMIT = 1500;
        const spanMs = Math.max(1000, endTs - startTs);
        const useAgg = spanMs > 14 * 24 * 3600 * 1000;

        try {
            if (currentMode === 'single-entity') {
                if (!selectedEntity) {
                    renderChartLegend();
                    renderLiveChart();
                    return;
                }

                const keysToQuery = chartState.selectedSeries.filter(k => !/\s/.test(k));
                if (keysToQuery.length === 0) {
                    renderChartLegend();
                    renderLiveChart();
                    return;
                }

                const keysEnc = keysToQuery.map(encodeURIComponent).join(',');
                const url = useAgg
                    ? `/api/plugins/telemetry/${selectedEntity.entityType}/${selectedEntity.id}/values/timeseries?keys=${keysEnc}&startTs=${startTs}&endTs=${endTs}&interval=${Math.max(1000, Math.floor(spanMs / 400))}&agg=AVG&limit=1000&orderBy=ASC`
                    : `/api/plugins/telemetry/${selectedEntity.entityType}/${selectedEntity.id}/values/timeseries?keys=${keysEnc}&startTs=${startTs}&endTs=${endTs}&agg=NONE&limit=${RAW_LIMIT}&orderBy=ASC`;

                let raw = await apiGet(url);
                if (reqSeq !== dbChartReqSeq || isDestroyed) return;

                keysToQuery.forEach(k => {
                    const arr = (raw && Array.isArray(raw[k])) ? raw[k] : [];
                    const pts = [];
                    arr.forEach(pt => {
                        const ts = Number(pt.ts);
                        const val = Number(String(pt.value).replace(',', '.'));
                        if (isFinite(ts) && isFinite(val)) pts.push({ ts, val });
                    });
                    pts.sort((a, b) => a.ts - b.ts);
                    chartState.dbSeries[k] = pts;
                });
            } else {
                const tsKey = (elInputTsKey.value || '').trim();
                if (!tsKey || /\s/.test(tsKey)) {
                    renderChartLegend();
                    renderLiveChart();
                    return;
                }

                const activeNameMap = entityByNameMap[currentEntityType] || new Map();
                const selectedPairs = chartState.selectedSeries
                    .map(colName => ({ colName, ent: activeNameMap.get(colName.toLowerCase()) }))
                    .filter(pair => Boolean(pair.ent))
                    .slice(0, 6);

                await Promise.all(selectedPairs.map(async ({ colName, ent }) => {
                    const url = useAgg
                        ? `/api/plugins/telemetry/${ent.entityType}/${ent.id}/values/timeseries?keys=${encodeURIComponent(tsKey)}&startTs=${startTs}&endTs=${endTs}&interval=${Math.max(1000, Math.floor(spanMs / 400))}&agg=AVG&limit=1000&orderBy=ASC`
                        : `/api/plugins/telemetry/${ent.entityType}/${ent.id}/values/timeseries?keys=${encodeURIComponent(tsKey)}&startTs=${startTs}&endTs=${endTs}&agg=NONE&limit=${RAW_LIMIT}&orderBy=ASC`;

                    const raw = await apiGet(url).catch(() => ({}));
                    const arr = (raw && Array.isArray(raw[tsKey])) ? raw[tsKey] : [];
                    const pts = [];
                    arr.forEach(pt => {
                        const ts = Number(pt.ts);
                        const val = Number(String(pt.value).replace(',', '.'));
                        if (isFinite(ts) && isFinite(val)) pts.push({ ts, val });
                    });
                    pts.sort((a, b) => a.ts - b.ts);
                    chartState.dbSeries[colName] = pts;
                }));
            }

            if (reqSeq !== dbChartReqSeq || isDestroyed) return;
            renderChartLegend();
            renderLiveChart();
        } catch (e) {
            renderChartLegend();
            renderLiveChart();
        }
    }

    function renderChartLegend() {
        const series = chartState.selectedSeries;
        if (series.length === 0) {
            elChartLegend.innerHTML = '<span>Nenhuma série selecionada acima.</span>';
            elChartMeta.textContent = '';
            return;
        }

        let csvPtsCount = 0;
        let dbPtsCount = 0;

        const itemsHtml = series.map(s => {
            const color = chartState.colorMap[s] || SERIES_COLORS[0];
            csvPtsCount += (chartState.csvSeries[s] || []).length;
            dbPtsCount += (chartState.dbSeries[s] || []).length;
            return `<span class="ti-legend-item"><span class="ti-legend-line" style="background:${color};"></span><span>${escapeHtml(s)} (CSV)</span></span>`;
        }).join('');

        const dbHtml = (elChkDbOverlay.checked && dbPtsCount > 0)
            ? `<span class="ti-legend-item" style="color:#64748b;"><span class="ti-legend-dashed"></span><span>Banco Atual (${dbPtsCount} pts)</span></span>`
            : '';

        const outlierHtml = elChkShowOutliers.checked
            ? `<span class="ti-legend-item" style="color:#dc2626;"><span>✕ Outlier Retido</span></span>`
            : '';

        elChartMeta.textContent = `Planilha: ${csvPtsCount} pts` + (elChkDbOverlay.checked ? ` • Banco: ${dbPtsCount} pts` : '');
        elChartLegend.innerHTML = `<div class="ti-legend-items">${itemsHtml}${dbHtml}${outlierHtml}</div><div>Passe o mouse para inspecionar</div>`;
    }

    function findNearestPoint(pts, targetTs) {
        if (!pts || pts.length === 0) return null;
        let lo = 0;
        let hi = pts.length - 1;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (pts[mid].ts < targetTs) lo = mid + 1;
            else hi = mid;
        }
        if (lo > 0 && Math.abs(pts[lo - 1].ts - targetTs) < Math.abs(pts[lo].ts - targetTs)) return pts[lo - 1];
        return pts[lo];
    }

    function renderLiveChart() {
        const rect = elCanvasContainer.getBoundingClientRect();
        const width = Math.floor(rect.width);
        const height = Math.floor(rect.height);
        if (width <= 0 || height <= 0) return;

        const dpr = window.devicePixelRatio || 1;
        elCanvas.width = Math.floor(width * dpr);
        elCanvas.height = Math.floor(height * dpr);
        const ctx = elCanvas.getContext('2d');
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, width, height);

        const series = chartState.selectedSeries;
        if (series.length === 0) {
            elChartEmpty.style.display = 'flex';
            elChartEmptyText.textContent = 'Selecione uma ou mais séries acima para plotar o gráfico.';
            return;
        }

        const showDb = Boolean(elChkDbOverlay.checked);
        const showOutliers = Boolean(elChkShowOutliers.checked);
        const useIndep = Boolean(elChkIndepScale.checked && series.length > 1);

        let hasAnyPoint = false;
        let minTs = Infinity;
        let maxTs = -Infinity;
        let globalMinY = Infinity;
        let globalMaxY = -Infinity;
        const perSeriesBounds = {};

        series.forEach(s => {
            let sMin = Infinity;
            let sMax = -Infinity;
            const csvArr = chartState.csvSeries[s] || [];
            const dbArr = showDb ? (chartState.dbSeries[s] || []) : [];
            const outArr = showOutliers ? (chartState.csvOutlierSeries[s] || []) : [];

            [csvArr, dbArr, outArr].forEach(arr => {
                arr.forEach(p => {
                    hasAnyPoint = true;
                    if (p.ts < minTs) minTs = p.ts;
                    if (p.ts > maxTs) maxTs = p.ts;
                    if (p.val < sMin) sMin = p.val;
                    if (p.val > sMax) sMax = p.val;
                    if (p.val < globalMinY) globalMinY = p.val;
                    if (p.val > globalMaxY) globalMaxY = p.val;
                });
            });

            if (showOutliers) {
                const { min, max } = getActiveLimitsForColumn(s);
                if (min !== null && hasAnyPoint) {
                    if (min < sMin) sMin = min;
                    if (min < globalMinY) globalMinY = min;
                }
                if (max !== null && hasAnyPoint) {
                    if (max > sMax) sMax = max;
                    if (max > globalMaxY) globalMaxY = max;
                }
            }

            if (isFinite(sMin) && isFinite(sMax)) {
                const padVal = sMin === sMax ? (Math.abs(sMin) * 0.1 || 1) : (sMax - sMin) * 0.1;
                perSeriesBounds[s] = { min: sMin - padVal, max: sMax + padVal };
            }
        });

        if (!hasAnyPoint) {
            elChartEmpty.style.display = 'flex';
            elChartEmptyText.textContent = parsedState
                ? 'Nenhum ponto numérico encontrado nas séries selecionadas.'
                : 'Arraste uma planilha CSV ou selecione um equipamento com histórico no Telix.';
            return;
        }

        elChartEmpty.style.display = 'none';

        if (minTs >= maxTs) {
            minTs -= 60000;
            maxTs += 60000;
        }

        const gPad = globalMinY === globalMaxY ? (Math.abs(globalMinY) * 0.1 || 1) : (globalMaxY - globalMinY) * 0.1;
        globalMinY -= gPad;
        globalMaxY += gPad;

        const isCompact = height < 175;
        const pad = isCompact
            ? { top: 14, right: 16, bottom: 22, left: 52 }
            : { top: 18, right: 20, bottom: 28, left: 60 };
        const plotW = Math.max(10, width - pad.left - pad.right);
        const plotH = Math.max(10, height - pad.top - pad.bottom);

        const xOf = (ts) => pad.left + ((ts - minTs) / (maxTs - minTs)) * plotW;
        const yOf = (val, sName) => {
            if (useIndep && perSeriesBounds[sName]) {
                const b = perSeriesBounds[sName];
                return pad.top + plotH - ((val - b.min) / (b.max - b.min)) * plotH;
            }
            return pad.top + plotH - ((val - globalMinY) / (globalMaxY - globalMinY)) * plotH;
        };

        // 1. Grade Horizontal (Eixo Y)
        ctx.font = isCompact ? '10px Roboto, sans-serif' : '11px Roboto, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        const ySteps = isCompact ? 3 : 4;

        for (let i = 0; i <= ySteps; i++) {
            const frac = i / ySteps;
            const y = pad.top + plotH - frac * plotH;
            ctx.strokeStyle = i === 0 ? '#cbd5e1' : '#f1f5f9';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(pad.left, y);
            ctx.lineTo(pad.left + plotW, y);
            ctx.stroke();

            ctx.fillStyle = '#64748b';
            const label = useIndep ? `${Math.round(frac * 100)}%` : formatNum(globalMinY + frac * (globalMaxY - globalMinY));
            ctx.fillText(label, pad.left - 7, y);
        }

        // 2. Grade Vertical (Eixo X)
        const xSteps = Math.max(2, Math.min(6, Math.floor(plotW / 115)));
        const spanMs = maxTs - minTs;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';

        for (let i = 0; i <= xSteps; i++) {
            const frac = i / xSteps;
            const ts = minTs + frac * spanMs;
            const x = pad.left + frac * plotW;
            ctx.strokeStyle = '#f1f5f9';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, pad.top);
            ctx.lineTo(x, pad.top + plotH);
            ctx.stroke();

            ctx.fillStyle = '#64748b';
            ctx.fillText(formatShortAxisTime(ts, spanMs), x, pad.top + plotH + (isCompact ? 5 : 8));
        }

        // 3. Linhas de Limites Físicos (Outliers)
        if (showOutliers) {
            series.forEach(s => {
                const { min, max } = getActiveLimitsForColumn(s);
                [
                    { bound: min, label: `Mín (${s}): ${min}` },
                    { bound: max, label: `Máx (${s}): ${max}` }
                ].forEach(limObj => {
                    if (limObj.bound === null) return;
                    const y = yOf(limObj.bound, s);
                    if (y < pad.top - 2 || y > pad.top + plotH + 2) return;

                    ctx.save();
                    ctx.strokeStyle = '#ef4444';
                    ctx.lineWidth = 1.3;
                    ctx.setLineDash([4, 4]);
                    ctx.beginPath();
                    ctx.moveTo(pad.left, y);
                    ctx.lineTo(pad.left + plotW, y);
                    ctx.stroke();

                    ctx.fillStyle = '#dc2626';
                    ctx.font = 'bold 9.5px Roboto, sans-serif';
                    ctx.textAlign = 'right';
                    ctx.textBaseline = 'bottom';
                    ctx.fillText(limObj.label, pad.left + plotW - 4, y - 2);
                    ctx.restore();
                });
            });
        }

        // 4. Banco Atual (Tracejadas)
        if (showDb) {
            series.forEach(s => {
                const dbArr = chartState.dbSeries[s] || [];
                if (dbArr.length === 0) return;
                const color = series.length === 1 ? '#64748b' : (chartState.colorMap[s] || '#64748b');

                ctx.save();
                ctx.strokeStyle = color;
                ctx.globalAlpha = series.length === 1 ? 0.8 : 0.45;
                ctx.lineWidth = 1.6;
                ctx.setLineDash([5, 4]);
                ctx.beginPath();
                dbArr.forEach((p, idx) => {
                    const x = xOf(p.ts);
                    const y = yOf(p.val, s);
                    if (idx === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                });
                ctx.stroke();
                ctx.restore();
            });
        }

        // 5. Planilha CSV (Sólidas)
        series.forEach(s => {
            const csvArr = chartState.csvSeries[s] || [];
            if (csvArr.length === 0) return;
            const color = chartState.colorMap[s] || SERIES_COLORS[0];

            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.setLineDash([]);
            ctx.beginPath();
            csvArr.forEach((p, idx) => {
                const x = xOf(p.ts);
                const y = yOf(p.val, s);
                if (idx === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.stroke();

            if (csvArr.length <= 60) {
                csvArr.forEach(p => {
                    ctx.fillStyle = p.isRecovered ? '#059669' : color;
                    ctx.beginPath();
                    ctx.arc(xOf(p.ts), yOf(p.val, s), p.isRecovered ? 3.5 : 2.5, 0, Math.PI * 2);
                    ctx.fill();
                });
            }
            ctx.restore();
        });

        // 6. Outliers Retidos (Marcador X Vermelho)
        if (showOutliers) {
            series.forEach(s => {
                const outArr = chartState.csvOutlierSeries[s] || [];
                if (outArr.length === 0) return;

                ctx.save();
                ctx.strokeStyle = '#dc2626';
                ctx.lineWidth = 1.8;
                outArr.forEach(p => {
                    const cx = xOf(p.ts);
                    const cy = yOf(p.val, s);
                    const r = 3.5;
                    ctx.beginPath();
                    ctx.moveTo(cx - r, cy - r);
                    ctx.lineTo(cx + r, cy + r);
                    ctx.moveTo(cx + r, cy - r);
                    ctx.lineTo(cx - r, cy + r);
                    ctx.stroke();
                });
                ctx.restore();
            });
        }

        // 7. Crosshair e Tooltip
        if (chartState.hoverX !== null && chartState.hoverX >= pad.left && chartState.hoverX <= pad.left + plotW) {
            const hoverTs = minTs + ((chartState.hoverX - pad.left) / plotW) * spanMs;

            let snapTs = hoverTs;
            let minDist = Infinity;
            series.forEach(s => {
                const candCsv = findNearestPoint(chartState.csvSeries[s], hoverTs);
                const candDb = showDb ? findNearestPoint(chartState.dbSeries[s], hoverTs) : null;
                [candCsv, candDb].forEach(pt => {
                    if (pt) {
                        const dist = Math.abs(pt.ts - hoverTs);
                        if (dist < minDist) {
                            minDist = dist;
                            snapTs = pt.ts;
                        }
                    }
                });
            });

            const hx = xOf(snapTs);
            ctx.save();
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(hx, pad.top);
            ctx.lineTo(hx, pad.top + plotH);
            ctx.stroke();
            ctx.restore();

            const matchTolMs = Math.max(2000, Math.floor(spanMs / 150));
            let ttRows = '';

            series.forEach(s => {
                const color = chartState.colorMap[s] || SERIES_COLORS[0];
                const csvCand = findNearestPoint(chartState.csvSeries[s], snapTs);
                const csvPt = (csvCand && Math.abs(csvCand.ts - snapTs) <= matchTolMs) ? csvCand : null;

                const dbCand = showDb ? findNearestPoint(chartState.dbSeries[s], snapTs) : null;
                const dbPt = (dbCand && Math.abs(dbCand.ts - snapTs) <= matchTolMs) ? dbCand : null;

                if (csvPt) {
                    ctx.save();
                    ctx.fillStyle = '#ffffff';
                    ctx.strokeStyle = color;
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(xOf(csvPt.ts), yOf(csvPt.val, s), 4, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                    ctx.restore();
                }

                let valHtml = csvPt ? `<b>${formatNum(csvPt.val)}</b>` : '--';
                if (dbPt) {
                    valHtml += `<span class="ti-tt-sub">(Banco: ${formatNum(dbPt.val)})</span>`;
                }

                ttRows += `<div class="ti-tt-row"><span class="ti-tt-key"><span class="ti-chip-dot" style="background:${color};"></span>${escapeHtml(s)}</span><span class="ti-tt-vals">${valHtml}</span></div>`;
            });

            elChartTooltip.innerHTML = `<div class="ti-tt-time">${formatDateTimeBR(snapTs)}</div>${ttRows}`;
            elChartTooltip.style.display = 'block';

            const ttW = elChartTooltip.offsetWidth || 210;
            const ttH = elChartTooltip.offsetHeight || 65;
            let left = hx + 12;
            if (left + ttW > width - 8) left = hx - ttW - 12;
            if (left < 8) left = 8;
            let top = pad.top + 4;
            if (top + ttH > height - 8) top = Math.max(8, height - ttH - 8);

            elChartTooltip.style.left = `${left}px`;
            elChartTooltip.style.top = `${top}px`;
        } else {
            elChartTooltip.style.display = 'none';
        }
    }

    // =========================================================================
    // MODAL DE REVISÃO E GRAVAÇÃO COM DLQ (AUTO-RETRY)
    // =========================================================================
    function openConfirmationModal() {
        if (!parsedState || isBusy) return;
        const st = parsedState;
        const isMulti = currentMode === 'multi-entity';
        const entityLabel = currentEntityType === 'ASSET' ? 'Sensor (Asset)' : 'Datalogger (Device)';
        const entityPlural = currentEntityType === 'ASSET' ? 'Sensores (Assets)' : 'Dataloggers (Devices)';
        const activeNameMap = entityByNameMap[currentEntityType] || new Map();

        let tsKey = '';
        if (isMulti) {
            tsKey = (elInputTsKey.value || '').trim();
            if (!tsKey || /\s/.test(tsKey)) {
                showToastError('Informe uma Chave de Telemetria válida (sem espaços) antes de importar.');
                elInputTsKey.focus();
                return;
            }
        } else if (!selectedEntity) {
            showToastError(`Selecione o ${entityLabel} alvo antes de importar.`);
            elEntitySelect.focus();
            return;
        }

        const periodText = (st.minTs && st.maxTs) ? `${formatDateTimeBR(st.minTs)} até ${formatDateTimeBR(st.maxTs)}` : '-';
        let summaryHtml = '';

        if (isMulti) {
            const found = st.colNames.filter(n => activeNameMap.has(n.toLowerCase()));
            const missing = st.colNames.filter(n => !activeNameMap.has(n.toLowerCase()));

            summaryHtml += `
                <div class="ti-summary-row">
                    <span class="ti-summary-lbl">Modo / Destino</span>
                    <span class="ti-summary-val">Matriz (N ${entityPlural} × 1 Chave)</span>
                </div>
                <div class="ti-summary-row ti-summary-highlight">
                    <span class="ti-summary-lbl">Chave de Destino</span>
                    <span class="ti-summary-val"><code>${escapeHtml(tsKey)}</code></span>
                </div>
                <div class="ti-summary-row">
                    <span class="ti-summary-lbl">${entityPlural} Localizados (${found.length})</span>
                    <span class="ti-summary-val">${escapeHtml(found.slice(0, 6).join(', '))}${found.length > 6 ? ' (+' + (found.length - 6) + ')' : ''}</span>
                </div>
            `;

            if (missing.length > 0) {
                summaryHtml += `
                    <div class="ti-summary-warn">
                        <b>Atenção:</b> ${missing.length} coluna(s) não correspondem a ${entityPlural} cadastrados e serão ignoradas (${escapeHtml(missing.slice(0, 4).join(', '))}).
                    </div>
                `;
            }
        } else {
            const validKeys = st.colNames.filter(n => st.validKeySyntax[n] && (st.countPerColumn[n] || 0) > 0);
            summaryHtml += `
                <div class="ti-summary-row">
                    <span class="ti-summary-lbl">Modo / Destino</span>
                    <span class="ti-summary-val">Tabular (1 ${entityLabel} × N Chaves)</span>
                </div>
                <div class="ti-summary-row ti-summary-highlight">
                    <span class="ti-summary-lbl">${entityLabel} Alvo</span>
                    <span class="ti-summary-val">● ${escapeHtml(selectedEntity.name)} [${escapeHtml(selectedEntity.type)}]</span>
                </div>
                <div class="ti-summary-row">
                    <span class="ti-summary-lbl">Chaves Gravadas (${validKeys.length})</span>
                    <span class="ti-summary-val">${escapeHtml(validKeys.join(', '))}</span>
                </div>
            `;
        }

        summaryHtml += `
            <div class="ti-summary-row">
                <span class="ti-summary-lbl">Pontos Prontos p/ Gravação</span>
                <span class="ti-summary-val" style="color:#16a34a;">${st.validPointsCount.toLocaleString('pt-BR')} leituras${st.recoveredOutliersCount > 0 ? ' (inclui ' + st.recoveredOutliersCount + ' outlier(s) recuperado(s))' : ''}</span>
            </div>
            <div class="ti-summary-row">
                <span class="ti-summary-lbl">Período dos Dados</span>
                <span class="ti-summary-val">${escapeHtml(periodText)}</span>
            </div>
            <div class="ti-summary-warn">
                <b>Gravação Direta:</b> Os dados serão gravados no banco via API ANY (Bypass Rule Chain).
            </div>
        `;

        elModalTitle.textContent = 'Revisão Final antes da Gravação no Banco';
        elModalBody.innerHTML = summaryHtml;
        pendingModalAction = () => executeBatchImport('FULL');
        elModalOverlay.style.display = 'flex';
    }

    function closeConfirmationModal() {
        elModalOverlay.style.display = 'none';
        pendingModalAction = null;
    }

    function buildBatchTasksFromState() {
        const st = parsedState;
        const isMulti = currentMode === 'multi-entity';
        const tsKey = (elInputTsKey.value || '').trim();
        const activeNameMap = entityByNameMap[currentEntityType] || new Map();
        const tasks = [];

        if (isMulti) {
            const foundNames = st.colNames.filter(n => activeNameMap.has(n.toLowerCase()) && (st.dataByColumn[n] || []).length > 0);
            foundNames.forEach(name => {
                const entity = activeNameMap.get(name.toLowerCase());
                const rawPoints = st.dataByColumn[name].slice().sort((a, b) => a.ts - b.ts);

                const formatted = rawPoints.map(pt => {
                    if (pt.isSeco) return { ts: pt.ts, values: { sensor_seco: true } };
                    return { ts: pt.ts, values: { [tsKey]: pt.value } };
                });

                for (let i = 0; i < formatted.length; i += BATCH_SIZE) {
                    const slice = formatted.slice(i, i + BATCH_SIZE);
                    tasks.push({
                        label: entity.name,
                        entity: { id: entity.id, entityType: entity.entityType },
                        pointCount: slice.length,
                        chunk: slice
                    });
                }
            });
        } else {
            const timestamps = Object.keys(st.tabularRowsByTs).map(Number).sort((a, b) => a - b);
            const formatted = [];
            const ptsPerTs = [];

            timestamps.forEach(ts => {
                const valuesObj = st.tabularRowsByTs[ts];
                const kCount = Object.keys(valuesObj).length;
                if (kCount > 0) {
                    formatted.push({ ts, values: valuesObj });
                    ptsPerTs.push(kCount);
                }
            });

            for (let i = 0; i < formatted.length; i += BATCH_SIZE) {
                const slice = formatted.slice(i, i + BATCH_SIZE);
                const slicePts = ptsPerTs.slice(i, i + BATCH_SIZE).reduce((acc, v) => acc + v, 0);
                tasks.push({
                    label: selectedEntity.name,
                    entity: { id: selectedEntity.id, entityType: selectedEntity.entityType },
                    pointCount: slicePts,
                    chunk: slice
                });
            }
        }

        return tasks;
    }

    async function executeBatchImport(runMode = 'FULL') {
        if (isBusy) return;
        const tasksToRun = (runMode === 'RETRY_DLQ')
            ? failedBatches.map(fb => fb.task)
            : buildBatchTasksFromState();

        if (tasksToRun.length === 0) return;

        savePrefs();
        setControlsDisabled(true);
        cancelRequested = false;
        failedBatches = [];
        updateRecoveryButtons();

        btnStop.disabled = false;
        elProgressArea.style.display = 'block';
        elProgressFill.style.width = '0%';

        const totalBatches = tasksToRun.length;
        const totalPoints = tasksToRun.reduce((acc, t) => acc + t.pointCount, 0);
        let doneBatches = 0;
        let sentPoints = 0;
        let failedPoints = 0;
        const startTime = Date.now();

        addLog(`--- Iniciando ${runMode === 'RETRY_DLQ' ? 'REENVIO DE LOTES COM FALHA' : 'IMPORTAÇÃO EM LOTE'}: ${totalPoints} pontos em ${totalBatches} lote(s) ---`, 'head');

        let nextIdx = 0;

        async function worker() {
            while (nextIdx < tasksToRun.length && !cancelRequested && !isDestroyed) {
                const idx = nextIdx++;
                const task = tasksToRun[idx];
                try {
                    await postTimeseriesWithRetry(task.entity, task.chunk, task.label);
                    sentPoints += task.pointCount;
                    addLog(`[OK] "${task.label}" (${task.entity.entityType}): lote com ${task.chunk.length} timestamp(s) (${task.pointCount} pts) gravado.`, 'ok');
                } catch (err) {
                    failedPoints += task.pointCount;
                    const errMsg = (err && err.error && err.error.message) ? err.error.message : (err.message || `HTTP_${err.status || 'ERR'}`);
                    failedBatches.push({ task, errorMsg: errMsg });
                    addLog(`[FALHA HTTP] "${task.label}": lote (${task.pointCount} pts) falhou após ${MAX_RETRIES} tentativas -> ${errMsg}`, 'err');
                } finally {
                    doneBatches++;
                    const pct = ((doneBatches / totalBatches) * 100).toFixed(1);
                    const elapsedSec = (Date.now() - startTime) / 1000;
                    const speed = doneBatches / (elapsedSec || 1);
                    const etaSec = (totalBatches - doneBatches) / (speed || 1);

                    elProgressFill.style.width = `${pct}%`;
                    elProgressText.textContent = `${doneBatches} / ${totalBatches} lotes (${pct}%) • ${sentPoints.toLocaleString('pt-BR')} / ${totalPoints.toLocaleString('pt-BR')} pts`;
                    elEtaText.textContent = `ETA: ${formatEta(etaSec)}`;
                }
            }
        }

        const workers = [];
        for (let w = 0; w < Math.min(SEND_CONCURRENCY, tasksToRun.length); w++) {
            workers.push(worker());
        }
        await Promise.all(workers);

        if (isDestroyed) return;
        btnStop.disabled = true;

        if (cancelRequested) {
            elEtaText.textContent = 'Interrompido';
            addLog(`Importação interrompida. ${sentPoints.toLocaleString('pt-BR')} pontos gravados antes da parada.`, 'warn');
        } else if (failedBatches.length === 0) {
            elEtaText.textContent = 'Concluído';
            addLog(`FINALIZADO COM SUCESSO: ${sentPoints.toLocaleString('pt-BR')} leituras gravadas diretamente no banco.`, 'ok');
            showToastSuccess(`Importação concluída: ${sentPoints.toLocaleString('pt-BR')} leituras salvas!`);
        } else {
            elEtaText.textContent = 'Concluído c/ Alertas';
            addLog(`FINALIZADO COM FALHAS: ${sentPoints} pontos salvos | ${failedPoints} pontos falharam (${failedBatches.length} lotes). Use "Reenviar Lotes c/ Falha" ou baixe o CSV.`, 'warn');
            showToastError(`${failedBatches.length} lote(s) falharam.`);
        }

        btnAuditLog.style.display = 'inline-flex';
        setControlsDisabled(false);
        updateRecoveryButtons();

        await refreshDatabaseOverlaySeries();
        if (self.ctx.actionsApi && typeof self.ctx.actionsApi.updateDashboard === 'function') {
            self.ctx.actionsApi.updateDashboard();
        }
    }

    async function postTimeseriesWithRetry(entity, payloadArray, label) {
        const url = `/api/plugins/telemetry/${entity.entityType}/${entity.id}/timeseries/ANY?scope=ANY`;
        const body = JSON.stringify(payloadArray);

        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            if (cancelRequested || isDestroyed) throw new Error('Cancelado pelo usuário');
            try {
                return await apiPost(url, body);
            } catch (err) {
                if (attempt === MAX_RETRIES) throw err;
                const backoffMs = 600 * Math.pow(2, attempt - 1);
                addLog(`[RETRY ${attempt}/${MAX_RETRIES - 1}] Oscilação ao gravar em "${label}". Aguardando ${backoffMs}ms...`, 'warn');
                await sleep(backoffMs);
            }
        }
    }

    function setControlsDisabled(disabled) {
        isBusy = disabled;
        btnTabAsset.disabled = disabled;
        btnTabDevice.disabled = disabled;
        btnTabSingle.disabled = disabled;
        btnTabMulti.disabled = disabled;
        elTypeSelect.disabled = disabled;
        elSearchInput.disabled = disabled;
        elEntitySelect.disabled = disabled;
        elInputTsKey.disabled = disabled;
        elSelectTz.disabled = disabled;
        elSelectEncoding.disabled = disabled;
        btnReset.disabled = disabled;
        btnClearFile.disabled = disabled;
        updateImportButtonState();
    }

    function updateRecoveryButtons() {
        if (failedBatches.length > 0 && !isBusy) {
            const failedPts = failedBatches.reduce((acc, f) => acc + f.task.pointCount, 0);
            btnRetryDlq.style.display = 'inline-flex';
            elBtnRetryDlqLabel.textContent = `Reenviar Lotes c/ Falha (${failedBatches.length} lotes / ${failedPts} pts)`;
            btnDlqCsv.style.display = 'inline-flex';
            elBtnDlqCsvLabel.textContent = `Baixar Falhas (.CSV)`;
        } else {
            btnRetryDlq.style.display = 'none';
            btnDlqCsv.style.display = 'none';
        }
    }

    // =========================================================================
    // EXPORTAÇÕES (MODELO CSV INTELIGENTE, RETIDOS, DLQ E AUDITORIA)
    // =========================================================================
    function downloadDynamicCSVTemplate() {
        let sampleCSV = '';
        let filename = '';
        const isAsset = currentEntityType === 'ASSET';

        if (currentMode === 'single-entity') {
            let cols = isAsset ? ['cota', 'vazao', 'temperatura'] : ['s1d1', 's1d2', 'bateria'];
            let targetSuffix = isAsset ? 'sensor' : 'datalogger';

            if (selectedEntity) {
                targetSuffix = selectedEntity.name.replace(/[^a-zA-Z0-9_-]/g, '_');
                if (selectedEntity.existingKeys.length > 0) {
                    cols = selectedEntity.existingKeys.slice(0, 8);
                }
            }

            const row1 = cols.map((_, idx) => (10 + idx * 5.25).toFixed(2).replace('.', ',')).join(';');
            const row2 = cols.map((_, idx) => (10.5 + idx * 5.25).toFixed(2).replace('.', ',')).join(';');

            sampleCSV = [
                `Data_Hora;${cols.join(';')}`,
                `01/09/2026 08:00;${row1}`,
                `01/09/2026 14:00;${row2}`
            ].join('\r\n');
            filename = `modelo_tabular_${targetSuffix}_telix.csv`;
        } else {
            const filtered = getFilteredEntities();
            const names = filtered.length > 0
                ? filtered.slice(0, 8).map(e => e.name)
                : (isAsset ? ['PZ-01', 'PZ-02', 'PZ-03'] : ['DL-01', 'DL-02']);

            const row1 = names.map((_, idx) => (100 + idx * 2.1).toFixed(2).replace('.', ',')).join(';');
            const row2 = names.map((_, idx) => (100.4 + idx * 2.1).toFixed(2).replace('.', ',')).join(';');

            sampleCSV = [
                `Data_Hora;${names.join(';')}`,
                `01/09/2026 08:00;${row1}`,
                `01/09/2026 14:00;${row2}`
            ].join('\r\n');
            filename = `modelo_matriz_${isAsset ? 'sensores' : 'dataloggers'}_telix.csv`;
        }

        const blob = new Blob(['\uFEFF' + sampleCSV], { type: 'text/csv;charset=utf-8;' });
        triggerBrowserDownload(blob, filename);
        addLog(`Modelo CSV "${filename}" baixado com sucesso.`, 'info');
    }

    function exportRetainedOutliersCSV() {
        if (!parsedState || parsedState.retainedItems.length === 0) return;
        const lines = ['Linha_Planilha;Data_Hora;Timestamp_ms;Coluna;Valor_Lido;Incluido_Manualmente;Motivo_Retencao'];
        parsedState.retainedItems.forEach(it => {
            lines.push([
                it.rowNumber,
                it.dateStr,
                it.ts || '',
                it.colName,
                it.rawVal,
                it.forceInclude ? 'SIM' : 'NAO',
                it.reason
            ].map(sanitizeCsvCell).join(';'));
        });
        const safeName = parsedState.fileName.replace(/\.[^/.]+$/, '');
        const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
        triggerBrowserDownload(blob, `retidos_outliers_${safeName}.csv`);
    }

    function exportFailedDlqCSV() {
        if (failedBatches.length === 0) return;
        const lines = ['Equipamento;Tipo_Entidade;Data_Hora;Timestamp_ms;Chave;Valor;Motivo_Falha_HTTP'];
        failedBatches.forEach(fb => {
            fb.task.chunk.forEach(pt => {
                Object.entries(pt.values).forEach(([k, v]) => {
                    lines.push([
                        fb.task.label,
                        fb.task.entity.entityType,
                        formatDateTimeBR(pt.ts),
                        pt.ts,
                        k,
                        v,
                        fb.errorMsg
                    ].map(sanitizeCsvCell).join(';'));
                });
            });
        });
        const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
        triggerBrowserDownload(blob, `falhas_http_telix_importer.csv`);
    }

    function downloadAuditReportTxt() {
        if (!parsedState) return;
        const st = parsedState;
        const isMulti = currentMode === 'multi-entity';
        const tsKey = (elInputTsKey.value || '').trim();
        const activeNameMap = entityByNameMap[currentEntityType] || new Map();

        const reportLines = [
            '=======================================================================',
            '       RELATÓRIO DE AUDITORIA DE IMPORTAÇÃO - TELIX DATA IMPORTER      ',
            '=======================================================================',
            `Data da Operação   : ${new Date().toLocaleString('pt-BR')}`,
            `Arquivo Origem     : ${st.fileName}`,
            `Tipo de Equipamento: ${currentEntityType === 'ASSET' ? 'Sensores (ASSET)' : 'Dataloggers (DEVICE)'}`,
            `Modo de Operação   : ${isMulti ? 'Matriz (Múltiplos Equipamentos x 1 Chave)' : 'Tabular (1 Equipamento Alvo x Múltiplas Chaves)'}`,
            `Alvo / Variável    : ${isMulti ? 'Chave: ' + tsKey : (selectedEntity ? selectedEntity.name + ' (' + selectedEntity.id + ')' : '-')}`,
            `Pontos Aprovados   : ${st.validPointsCount} (incluindo ${st.recoveredOutliersCount} outlier(s) recuperado(s))`,
            `Outliers Retidos   : ${st.retainedOutliersCount}`,
            `Erros / Vazias     : ${st.invalidCellsCount} erro(s) / ${st.emptyCellsCount} vazia(s)`,
            '-----------------------------------------------------------------------',
            '1. DIAGNÓSTICO DAS COLUNAS DO CABEÇALHO:'
        ];

        st.colNames.forEach(name => {
            if (isMulti) {
                const ent = activeNameMap.get(name.toLowerCase());
                if (ent) reportLines.push(`  [LOCALIZADO] ${name} (ID: ${ent.id}) -> ${st.countPerColumn[name] || 0} leituras`);
                else reportLines.push(`  [NÃO EXISTE] ${name} -> Não cadastrado como ${currentEntityType} (ignorado)`);
            } else {
                const l = columnLimits[name] || { min: '', max: '' };
                const limStr = (l.min !== '' || l.max !== '') ? ` | Limites: [${l.min || '-∞'} a ${l.max || '+∞'}]` : '';
                if (st.validKeySyntax[name]) reportLines.push(`  [CHAVE VÁLIDA] ${name} -> ${st.countPerColumn[name] || 0} leituras${limStr}`);
                else reportLines.push(`  [CHAVE INVÁLIDA] ${name} -> Contém espaços em branco`);
            }
        });

        reportLines.push('-----------------------------------------------------------------------');
        reportLines.push('2. LOG COMPLETO DE EXECUÇÃO E AUDITORIA HTTP:');
        auditLogs.forEach(l => reportLines.push(`  ${l}`));
        reportLines.push('=======================================================================');

        const blob = new Blob([reportLines.join('\r\n')], { type: 'text/plain;charset=utf-8;' });
        const safeName = st.fileName.replace(/\.[^/.]+$/, '');
        triggerBrowserDownload(blob, `auditoria_telix_importer_${safeName}.txt`);
    }

    // =========================================================================
    // ABAS, FULLSCREEN E RESET
    // =========================================================================
    function switchBottomTab(tab) {
        activeBottomTab = tab;
        btnTabChart.classList.toggle('ti-tab-active', tab === 'chart');
        btnTabData.classList.toggle('ti-tab-active', tab === 'data');
        btnTabTerm.classList.toggle('ti-tab-active', tab === 'term');

        elPaneChart.style.display = tab === 'chart' ? 'flex' : 'none';
        elPaneData.style.display = tab === 'data' ? 'flex' : 'none';
        elPaneTerm.style.display = tab === 'term' ? 'flex' : 'none';

        elChartActions.style.display = tab === 'chart' ? 'flex' : 'none';
        elDataActions.style.display = tab === 'data' ? 'flex' : 'none';
        elTermActions.style.display = tab === 'term' ? 'flex' : 'none';

        if (tab === 'chart') {
            requestAnimationFrame(() => renderLiveChart());
        } else if (tab === 'term') {
            unreadTermAlerts = 0;
            elTermBadge.style.display = 'none';
            elTerminal.scrollTop = elTerminal.scrollHeight;
        }
    }

    function setMonitorFullscreen(enable) {
        isMonitorFullscreen = Boolean(enable);
        const btnHtml = isMonitorFullscreen
            ? `${ICONS.collapse}<span>Minimizar (Esc)</span>`
            : `${ICONS.expand}<span>Expandir</span>`;

        if (isMonitorFullscreen) {
            elMonitorSection.classList.add('ti-monitor-fullscreen');
            elCard.scrollTop = 0;
            elCard.style.overflowY = 'hidden';
        } else {
            elMonitorSection.classList.remove('ti-monitor-fullscreen');
            elCard.style.overflowY = 'auto';
        }

        btnExpandChart.innerHTML = btnHtml;
        btnExpandData.innerHTML = btnHtml;
        btnExpandTerm.innerHTML = btnHtml;

        if (activeBottomTab === 'chart') {
            requestAnimationFrame(() => renderLiveChart());
        }
    }

    function clearLoadedFileOnly() {
        if (isBusy) return;
        currentFile = null;
        rawFileContent = null;
        parsedState = null;
        forcedOutlierState.clear();
        failedBatches = [];
        updateRecoveryButtons();

        elDropZone.classList.remove('has-file');
        elDropTitle.innerHTML = 'Arraste e solte sua planilha <b>.CSV</b> aqui ou <u>clique para selecionar do computador</u>';
        elFilePill.style.display = 'none';
        btnClearFile.style.display = 'none';
        btnAuditLog.style.display = 'none';
        elDiagnosticsPanel.style.display = 'none';
        elProgressArea.style.display = 'none';
        elOutlierBadge.style.display = 'none';
        elDataBadge.style.display = 'none';
        btnExportDiscards.style.display = 'none';
        elOutliersContainer.innerHTML = '<div class="ti-outlier-placeholder">Carregue uma planilha CSV para configurar limites Mín / Máx (visualizados em tempo real no gráfico).</div>';
        elDiscardSection.style.display = 'none';
        elPreviewTbody.innerHTML = '<tr><td class="ti-cell-empty" style="text-align:center; padding: 18px;">Nenhuma planilha carregada no momento.</td></tr>';

        chartState.csvSeries = {};
        chartState.csvOutlierSeries = {};
        if (selectedEntity && selectedEntity.existingKeys.length > 0 && currentMode === 'single-entity') {
            setupChartSeriesList(selectedEntity.existingKeys, true);
        } else {
            chartState.availableSeries = [];
            chartState.selectedSeries = [];
            renderChartSeriesChips();
        }

        updateContextBanner();
        refreshDatabaseOverlaySeries();
        updateImportButtonState();
    }

    function resetAll() {
        if (isBusy) return;
        try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
        if (isMonitorFullscreen) setMonitorFullscreen(false);

        elSelectTz.value = '-3';
        elSelectEncoding.value = 'UTF-8';
        elTypeSelect.value = 'ALL';
        elSearchInput.value = '';
        elInputTsKey.value = settings.defaultTimeseriesKey || '';
        globalLimits = {
            min: (settings.defaultMinVal !== undefined && settings.defaultMinVal !== null) ? String(settings.defaultMinVal) : '',
            max: (settings.defaultMaxVal !== undefined && settings.defaultMaxVal !== null) ? String(settings.defaultMaxVal) : ''
        };
        columnLimits = {};

        clearLoadedFileOnly();
        renderEntitySelectDropdown();
        addLog('Consulta e preferências restauradas para o estado inicial.', 'info');
    }

    // =========================================================================
    // BINDINGS DE EVENTOS
    // =========================================================================
    function bindEvents() {
        btnTabAsset.addEventListener('click', () => {
            if (isBusy || currentEntityType === 'ASSET') return;
            currentEntityType = 'ASSET';
            selectedEntity = null;
            savePrefs();
            populateTypeFilterDropdown();
            renderEntitySelectDropdown();
            updateModeAndEntityUI();
            if (rawFileContent && currentFile) analyzeCSVContent(rawFileContent, currentFile.name, true);
        });

        btnTabDevice.addEventListener('click', () => {
            if (isBusy || currentEntityType === 'DEVICE') return;
            currentEntityType = 'DEVICE';
            selectedEntity = null;
            savePrefs();
            populateTypeFilterDropdown();
            renderEntitySelectDropdown();
            updateModeAndEntityUI();
            if (rawFileContent && currentFile) analyzeCSVContent(rawFileContent, currentFile.name, true);
        });

        btnTabSingle.addEventListener('click', () => {
            if (isBusy || currentMode === 'single-entity') return;
            currentMode = 'single-entity';
            savePrefs();
            updateModeAndEntityUI();
            onEntitySelected();
            if (rawFileContent && currentFile) analyzeCSVContent(rawFileContent, currentFile.name, true);
        });

        btnTabMulti.addEventListener('click', () => {
            if (isBusy || currentMode === 'multi-entity') return;
            currentMode = 'multi-entity';
            savePrefs();
            updateModeAndEntityUI();
            onEntitySelected();
            if (rawFileContent && currentFile) analyzeCSVContent(rawFileContent, currentFile.name, true);
        });

        elTypeSelect.addEventListener('change', () => {
            renderEntitySelectDropdown();
            updateContextBanner();
        });
        elSearchInput.addEventListener('input', renderEntitySelectDropdown);
        elEntitySelect.addEventListener('change', () => {
            onEntitySelected();
            updateModeAndEntityUI();
            if (rawFileContent && currentFile) analyzeCSVContent(rawFileContent, currentFile.name, false);
        });

        const debouncedKeyRefresh = debounce(() => {
            refreshDatabaseOverlaySeries();
        }, 400);

        elInputTsKey.addEventListener('input', () => {
            updateContextBanner();
            updateImportButtonState();
            debouncedKeyRefresh();
        });

        elSelectTz.addEventListener('change', () => {
            savePrefs();
            if (rawFileContent && currentFile) analyzeCSVContent(rawFileContent, currentFile.name, false);
        });

        elSelectEncoding.addEventListener('change', () => {
            savePrefs();
            if (currentFile) processSelectedFile(currentFile, false);
        });

        elDropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (!isBusy) elDropZone.classList.add('dragover');
        });
        elDropZone.addEventListener('dragleave', () => elDropZone.classList.remove('dragover'));
        elDropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            elDropZone.classList.remove('dragover');
            if (!isBusy && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                columnLimits = {};
                processSelectedFile(e.dataTransfer.files[0], true);
            }
        });
        elDropZone.addEventListener('click', () => {
            if (!isBusy) fileInput.click();
        });
        fileInput.addEventListener('change', () => {
            if (fileInput.files && fileInput.files.length > 0) {
                columnLimits = {};
                processSelectedFile(fileInput.files[0], true);
                fileInput.value = '';
            }
        });

        elChkAllOutliers.addEventListener('change', () => {
            if (!parsedState || isBusy) return;
            const checkState = elChkAllOutliers.checked;
            parsedState.retainedItems.forEach(it => {
                if (it.canRecover) forcedOutlierState.set(it.uid, checkState);
            });
            if (rawFileContent && currentFile) {
                analyzeCSVContent(rawFileContent, currentFile.name, false);
            }
        });

        btnTemplate.addEventListener('click', downloadDynamicCSVTemplate);
        btnImport.addEventListener('click', openConfirmationModal);
        btnClearFile.addEventListener('click', clearLoadedFileOnly);
        btnReset.addEventListener('click', resetAll);
        btnStop.addEventListener('click', () => {
            if (isBusy) {
                cancelRequested = true;
                btnStop.disabled = true;
                addLog('Sinal de parada enviado. Aguardando término dos lotes HTTP em andamento...', 'warn');
            }
        });

        btnRetryDlq.addEventListener('click', () => executeBatchImport('RETRY_DLQ'));
        btnDlqCsv.addEventListener('click', exportFailedDlqCSV);
        btnAuditLog.addEventListener('click', downloadAuditReportTxt);
        btnExportDiscards.addEventListener('click', exportRetainedOutliersCSV);

        btnModalCancel.addEventListener('click', closeConfirmationModal);
        elModalOverlay.addEventListener('click', (e) => {
            if (e.target === elModalOverlay) closeConfirmationModal();
        });
        btnModalConfirm.addEventListener('click', () => {
            const fn = pendingModalAction;
            closeConfirmationModal();
            if (typeof fn === 'function') fn();
        });

        btnTabChart.addEventListener('click', () => switchBottomTab('chart'));
        btnTabData.addEventListener('click', () => switchBottomTab('data'));
        btnTabTerm.addEventListener('click', () => switchBottomTab('term'));

        btnExpandChart.addEventListener('click', () => setMonitorFullscreen(!isMonitorFullscreen));
        btnExpandData.addEventListener('click', () => setMonitorFullscreen(!isMonitorFullscreen));
        btnExpandTerm.addEventListener('click', () => setMonitorFullscreen(!isMonitorFullscreen));
        btnClearTerm.addEventListener('click', () => { elTerminal.innerHTML = ''; });

        elChkDbOverlay.addEventListener('change', () => refreshDatabaseOverlaySeries());
        elChkShowOutliers.addEventListener('change', () => {
            renderChartLegend();
            renderLiveChart();
        });
        elChkIndepScale.addEventListener('change', () => {
            renderChartLegend();
            renderLiveChart();
        });
        btnRefreshDb.addEventListener('click', () => refreshDatabaseOverlaySeries());

        elCanvas.addEventListener('mousemove', (e) => {
            const rect = elCanvas.getBoundingClientRect();
            chartState.hoverX = e.clientX - rect.left;
            renderLiveChart();
        });
        elCanvas.addEventListener('mouseleave', () => {
            chartState.hoverX = null;
            elChartTooltip.style.display = 'none';
            renderLiveChart();
        });
    }

    // Inicialização
    initSettingsAndPrefs();
    bindEvents();
    updateModeAndEntityUI();
    renderLiveChart();
    loadEntitiesForType('ASSET');
    loadEntitiesForType('DEVICE');
};
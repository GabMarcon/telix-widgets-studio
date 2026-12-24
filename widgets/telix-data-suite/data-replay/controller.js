self.onInit = function() {
    const $el = self.ctx.$container[0];
    const http = self.ctx.http;

    // Biblioteca Interna de Ícones Vetoriais SVG (Zero Emojis)
    const ICONS = {
        alert: '<svg class="ts-svg" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        alertLg: '<svg class="ts-svg ts-svg-lg" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        shield: '<svg class="ts-svg" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
        syncLg: '<svg class="ts-svg ts-svg-lg" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
        check: '<svg class="ts-svg" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        checkXl: '<svg class="ts-svg ts-svg-xl" style="opacity:1; color:#16a34a;" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        auditXl: '<svg class="ts-svg ts-svg-xl" viewBox="0 0 24 24"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
        error: '<svg class="ts-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        info: '<svg class="ts-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
        search: '<svg class="ts-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
        clock: '<svg class="ts-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
        expand: '<svg class="ts-svg" viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
        collapse: '<svg class="ts-svg" viewBox="0 0 24 24"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>'
    };

    const SERIES_COLORS = ['#0073bd', '#16a34a', '#d97706', '#9333ea', '#e11d48', '#0891b2', '#4f46e5', '#65a30d'];
    const AUDIT_NONE = '__NONE__';

    // Referências de UI
    const elCard = $el.querySelector('.ts-widget-card');
    const elTypeSelect = $el.querySelector('#ts-asset-type');
    const elSearchInput = $el.querySelector('#ts-asset-search');
    const elAssetSelect = $el.querySelector('#ts-asset-select');
    const elRelationBox = $el.querySelector('#ts-relation-box');
    const elStartDate = $el.querySelector('#ts-start-date');
    const elEndDate = $el.querySelector('#ts-end-date');
    const elEps = $el.querySelector('#ts-eps');
    const elQualityFilter = $el.querySelector('#ts-quality-filter');
    const elFilterHint = $el.querySelector('#ts-filter-hint');

    const btnPreview = $el.querySelector('#ts-btn-preview');
    const btnStart = $el.querySelector('#ts-btn-start');
    const elBtnStartLabel = $el.querySelector('#ts-btn-start-label');
    const btnStop = $el.querySelector('#ts-btn-stop');
    const btnReset = $el.querySelector('#ts-btn-reset');
    const btnRetryAudit = $el.querySelector('#ts-btn-retry-audit');
    const elBtnRetryAuditLabel = $el.querySelector('#ts-btn-retry-audit-label');
    const btnRetryDlq = $el.querySelector('#ts-btn-retry-dlq');
    const elBtnRetryDlqLabel = $el.querySelector('#ts-btn-retry-dlq-label');
    const btnDlq = $el.querySelector('#ts-btn-dlq');
    const elBtnDlqLabel = $el.querySelector('#ts-btn-dlq-label');
    const btnClear = $el.querySelector('#ts-btn-clear');

    // Painel de Preview e Tabela de Descartes
    const elPreviewPanel = $el.querySelector('#ts-preview-panel');
    const elKpiTotal = $el.querySelector('#ts-kpi-total');
    const elKpiReady = $el.querySelector('#ts-kpi-ready');
    const elKpiDiscarded = $el.querySelector('#ts-kpi-discarded');
    const elKpiProfile = $el.querySelector('#ts-kpi-profile');
    const elDiscardSection = $el.querySelector('#ts-discard-section');
    const elDiscardTbody = $el.querySelector('#ts-discard-tbody');
    const elChkAllDisc = $el.querySelector('#ts-chk-all-disc');
    const elThD1 = $el.querySelector('#ts-th-d1');
    const elThD2 = $el.querySelector('#ts-th-d2');
    const btnExportDisc = $el.querySelector('#ts-btn-export-disc');

    const elProgressArea = $el.querySelector('#ts-progress-area');
    const elProgressText = $el.querySelector('#ts-progress-text');
    const elEtaText = $el.querySelector('#ts-eta-text');
    const elProgressFill = $el.querySelector('#ts-progress-bar-fill');

    // Monitoramento: Abas, Gráfico, Auditoria e Terminal
    const elMonitorSection = $el.querySelector('#ts-monitor-section');
    const btnTabChart = $el.querySelector('#ts-tab-chart');
    const btnTabAudit = $el.querySelector('#ts-tab-audit');
    const btnTabTerminal = $el.querySelector('#ts-tab-terminal');
    const elLivePill = $el.querySelector('#ts-live-pill');
    const elAuditBadge = $el.querySelector('#ts-audit-badge');
    const elTermBadge = $el.querySelector('#ts-term-badge');

    const elChartHeaderActions = $el.querySelector('#ts-chart-header-actions');
    const elAuditHeaderActions = $el.querySelector('#ts-audit-header-actions');
    const elTermHeaderActions = $el.querySelector('#ts-term-header-actions');
    const elPaneChart = $el.querySelector('#ts-pane-chart');
    const elPaneAudit = $el.querySelector('#ts-pane-audit');
    const elPaneTerminal = $el.querySelector('#ts-pane-terminal');
    const elTerminal = $el.querySelector('#ts-terminal');

    const elChkBaseline = $el.querySelector('#ts-chk-baseline');
    const elChkIndepScale = $el.querySelector('#ts-chk-indep-scale');
    const btnRefreshChart = $el.querySelector('#ts-btn-refresh-chart');
    const btnExpandChart = $el.querySelector('#ts-btn-expand-chart');
    const btnExpandTerm = $el.querySelector('#ts-btn-expand-term');
    const elChartKeysChips = $el.querySelector('#ts-chart-keys-chips');
    const elChartMeta = $el.querySelector('#ts-chart-meta');
    const elCanvasContainer = $el.querySelector('#ts-canvas-container');
    const elCanvas = $el.querySelector('#ts-live-canvas');
    const elChartEmpty = $el.querySelector('#ts-chart-empty');
    const elChartEmptyText = $el.querySelector('#ts-chart-empty-text');
    const elChartTooltip = $el.querySelector('#ts-chart-tooltip');
    const elChartLegend = $el.querySelector('#ts-chart-legend');

    // Auditoria Pós-Reinjeção (Variável Escolhida — Antes × Depois)
    const elAuditKeySelect = $el.querySelector('#ts-audit-key-select');
    const elChkUnchangedFail = $el.querySelector('#ts-chk-unchanged-fail');
    const btnAuditRecheck = $el.querySelector('#ts-btn-audit-recheck');
    const btnAuditRetry = $el.querySelector('#ts-btn-audit-retry');
    const elBtnAuditRetryLabel = $el.querySelector('#ts-btn-audit-retry-label');
    const btnAuditExport = $el.querySelector('#ts-btn-audit-export');
    const btnExpandAudit = $el.querySelector('#ts-btn-expand-audit');
    const elAuditBanner = $el.querySelector('#ts-audit-banner');
    const elAuditTableWrap = $el.querySelector('#ts-audit-table-wrap');
    const elAuditThBefore = $el.querySelector('#ts-audit-th-before');
    const elAuditThAfter = $el.querySelector('#ts-audit-th-after');
    const elAuditTbody = $el.querySelector('#ts-audit-tbody');
    const elAuditEmpty = $el.querySelector('#ts-audit-empty');
    const elAuditEmptyIcon = $el.querySelector('#ts-audit-empty-icon');
    const elAuditEmptyText = $el.querySelector('#ts-audit-empty-text');

    // Modal de Confirmação
    const elModalOverlay = $el.querySelector('#ts-confirm-overlay');
    const elModalIcon = $el.querySelector('#ts-modal-icon');
    const elModalTitle = $el.querySelector('#ts-modal-title');
    const elModalBody = $el.querySelector('#ts-modal-body');
    const btnModalCancel = $el.querySelector('#ts-modal-cancel');
    const btnModalConfirm = $el.querySelector('#ts-modal-confirm');

    // Estado interno
    let allAssets = [];
    let currentMapping = null;
    let previewState = { rawTotal: 0, validPayloads: [], discardedItems: [], hasActiveD2: false };
    let failedRecords = [];
    let divergentRecords = [];

    // Estado da Auditoria (Snapshot "Antes" congelado entre reenvios)
    let auditState = {
        selectedKey: AUDIT_NONE,
        auditKey: AUDIT_NONE,
        baselineMap: new Map(),
        evaluatedMap: new Map(),
        hasRun: false,
        updatedCount: 0,
        missingCount: 0,
        unchangedCount: 0,
        assetFoundTotal: 0,
        lastEpsUsed: 5
    };

    let isBusy = false;
    let cancelRequested = false;
    let isDestroyed = false;
    let pendingConfirmAction = null;
    let assetSelectSeq = 0;
    let chartReqSeq = 0;

    // Estado das Abas e Gráfico
    let activeTab = 'chart';
    let unreadAlerts = 0;
    let isMonitorFullscreen = false;
    let chartState = {
        availableKeys: [],
        selectedKeys: [],
        colorMap: {},
        baselineData: null,
        currentData: {},
        isAggregated: false,
        lastUpdated: null,
        replayCursorTs: null,
        hoverX: null,
        pollingActive: false,
        pollTimer: null
    };

    let resizeObs = null;
    if (typeof ResizeObserver !== 'undefined') {
        resizeObs = new ResizeObserver(() => {
            if (activeTab === 'chart') renderLiveChart();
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
        stopChartPolling();
        if (resizeObs) resizeObs.disconnect();
        document.removeEventListener('keydown', onKeyDownHandler);
    };

    // Helpers
    function toNum(v) {
        if (v === undefined || v === null || v === '') return null;
        const s = String(v).trim().replace(',', '.');
        if (s === '' || s.toLowerCase() === 'nan') return null;
        const n = Number(s);
        return isFinite(n) ? n : null;
    }

    function escapeHtml(str) {
        return String(str === undefined || str === null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function sanitizeCsvCell(val) {
        if (val === undefined || val === null) return '';
        const str = String(val);
        if (str.includes(';') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    }

    function apiGet(url) {
        return new Promise((resolve, reject) => {
            http.get(url).subscribe({ next: resolve, error: reject });
        });
    }

    function apiPost(url, payload) {
        return new Promise((resolve, reject) => {
            http.post(url, payload).subscribe({ next: resolve, error: reject });
        });
    }

    function sleep(ms) {
        return new Promise(r => setTimeout(r, ms));
    }

    function addLog(msg, level = 'info') {
        if (isDestroyed) return;
        const time = new Date().toLocaleTimeString('pt-BR');
        const div = document.createElement('div');
        div.className = `ts-log-row log-${level}`;

        let iconSvg = ICONS.info;
        if (level === 'ok') iconSvg = ICONS.check;
        else if (level === 'warn') iconSvg = ICONS.alert;
        else if (level === 'err') iconSvg = ICONS.error;
        else if (level === 'head') iconSvg = ICONS.search;

        const spanText = document.createElement('span');
        spanText.textContent = `[${time}] ${msg}`;

        div.innerHTML = iconSvg;
        div.appendChild(spanText);

        elTerminal.appendChild(div);
        elTerminal.scrollTop = elTerminal.scrollHeight;
        if (elTerminal.children.length > 250) {
            elTerminal.removeChild(elTerminal.firstChild);
        }

        if (activeTab !== 'terminal' && (level === 'warn' || level === 'err')) {
            unreadAlerts++;
            elTermBadge.textContent = unreadAlerts > 99 ? '99+' : String(unreadAlerts);
            elTermBadge.style.display = 'inline-block';
        }
    }

    function switchBottomTab(tab) {
        activeTab = tab;
        btnTabChart.classList.toggle('ts-tab-active', tab === 'chart');
        btnTabAudit.classList.toggle('ts-tab-active', tab === 'audit');
        btnTabTerminal.classList.toggle('ts-tab-active', tab === 'terminal');

        elPaneChart.style.display = tab === 'chart' ? 'flex' : 'none';
        elPaneAudit.style.display = tab === 'audit' ? 'flex' : 'none';
        elPaneTerminal.style.display = tab === 'terminal' ? 'flex' : 'none';

        elChartHeaderActions.style.display = tab === 'chart' ? 'flex' : 'none';
        elAuditHeaderActions.style.display = tab === 'audit' ? 'flex' : 'none';
        elTermHeaderActions.style.display = tab === 'terminal' ? 'flex' : 'none';

        if (tab === 'chart') {
            requestAnimationFrame(() => renderLiveChart());
        } else if (tab === 'terminal') {
            unreadAlerts = 0;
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
            elMonitorSection.classList.add('ts-monitor-fullscreen');
            elCard.scrollTop = 0;
            elCard.style.overflowY = 'hidden';
        } else {
            elMonitorSection.classList.remove('ts-monitor-fullscreen');
            elCard.style.overflowY = 'auto';
        }

        btnExpandChart.innerHTML = btnHtml;
        btnExpandAudit.innerHTML = btnHtml;
        if (btnExpandTerm) btnExpandTerm.innerHTML = btnHtml;

        if (activeTab === 'chart') {
            requestAnimationFrame(() => renderLiveChart());
        }
    }

    function formatEta(seconds) {
        if (!isFinite(seconds) || seconds < 0) return 'Calculando...';
        const s = Math.round(seconds);
        if (s < 60) return `~${s}s`;
        const m = Math.floor(s / 60);
        return `~${m}m ${s % 60}s`;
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

    function formatAuditVal(val, present) {
        if (!present || val === null || val === undefined || val === '') return '(ausente)';
        if (typeof val === 'number' && isFinite(val)) return formatNum(val);
        return String(val);
    }

    function downloadCsvFile(filename, content) {
        const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function setControlsDisabled(disabled) {
        isBusy = disabled;
        elTypeSelect.disabled = disabled;
        elSearchInput.disabled = disabled;
        elAssetSelect.disabled = disabled;
        elStartDate.disabled = disabled;
        elEndDate.disabled = disabled;
        elEps.disabled = disabled;
        elQualityFilter.disabled = disabled;
        btnReset.disabled = disabled;
        elAuditKeySelect.disabled = disabled || chartState.availableKeys.length === 0;
        elChkUnchangedFail.disabled = disabled;

        if (elChkAllDisc) {
            const anyRec = previewState.discardedItems.some(d => d.canRecover);
            elChkAllDisc.disabled = disabled || !anyRec;
        }

        const rowCheckboxes = elDiscardTbody.querySelectorAll('input[type="checkbox"]');
        rowCheckboxes.forEach((chk, idx) => {
            const item = previewState.discardedItems[idx];
            chk.disabled = disabled || !(item && item.canRecover);
        });

        updateRecoveryButtons();
    }

    function updateFilterHintStyle() {
        if (elQualityFilter.checked) {
            elFilterHint.className = 'ts-filter-hint ts-hint-active';
            elFilterHint.innerHTML = `${ICONS.shield}<span>Protegido: Leituras espúrias ficarão retidas para revisão.</span>`;
        } else {
            elFilterHint.className = 'ts-filter-hint ts-hint-inactive';
            elFilterHint.innerHTML = `${ICONS.alert}<span>Modo Bruto: Todas as leituras válidas serão reinjetadas.</span>`;
        }
    }

    function initDefaultDates() {
        const now = new Date();
        const past = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const toLocalISO = (d) => {
            const offset = d.getTimezoneOffset() * 60000;
            return new Date(d.getTime() - offset).toISOString().slice(0, 16);
        };
        elEndDate.value = toLocalISO(now);
        elStartDate.value = toLocalISO(past);
    }

    function resetPreviewState() {
        previewState = { rawTotal: 0, validPayloads: [], discardedItems: [], hasActiveD2: false };
        elPreviewPanel.style.display = 'none';
        elDiscardSection.style.display = 'none';
        elDiscardTbody.innerHTML = '';
        btnStart.disabled = true;
        elBtnStartLabel.textContent = '2. Confirmar e Reinjetar (0)';
    }

    function resetAuditRunOnly() {
        divergentRecords = [];
        auditState.auditKey = auditState.selectedKey;
        auditState.baselineMap = new Map();
        auditState.evaluatedMap = new Map();
        auditState.hasRun = false;
        auditState.updatedCount = 0;
        auditState.missingCount = 0;
        auditState.unchangedCount = 0;
        auditState.assetFoundTotal = 0;
        renderAuditPanel();
        updateRecoveryButtons();
    }

    function resetAuditFull() {
        auditState.selectedKey = AUDIT_NONE;
        elAuditKeySelect.innerHTML = '<option value="">Selecione um sensor...</option>';
        elAuditKeySelect.disabled = true;
        resetAuditRunOnly();
    }

    function populateAuditKeySelect(keys) {
        elAuditKeySelect.innerHTML = '';
        if (!keys || keys.length === 0) {
            elAuditKeySelect.innerHTML = `<option value="${AUDIT_NONE}">Sem variáveis disponíveis</option>`;
            elAuditKeySelect.disabled = true;
            auditState.selectedKey = AUDIT_NONE;
            return;
        }

        const preferred = keys.find(k => !/^dado[12]$/i.test(k)) || keys[0];
        keys.forEach(k => {
            const opt = document.createElement('option');
            opt.value = k;
            opt.textContent = k;
            elAuditKeySelect.appendChild(opt);
        });

        const optNone = document.createElement('option');
        optNone.value = AUDIT_NONE;
        optNone.textContent = '-- Desativar auditoria --';
        elAuditKeySelect.appendChild(optNone);

        auditState.selectedKey = preferred;
        elAuditKeySelect.value = preferred;
        elAuditKeySelect.disabled = isBusy;
    }

    function resetChartState(clearKeys = true) {
        stopChartPolling();
        chartReqSeq++;
        if (clearKeys) {
            chartState.availableKeys = [];
            chartState.selectedKeys = [];
            chartState.colorMap = {};
            elChartKeysChips.innerHTML = '<span class="ts-chips-placeholder">Selecione um sensor acima para carregar as variáveis.</span>';
        }
        chartState.baselineData = null;
        chartState.currentData = {};
        chartState.isAggregated = false;
        chartState.lastUpdated = null;
        chartState.replayCursorTs = null;
        chartState.hoverX = null;
        elChartMeta.textContent = '';
        elChartTooltip.style.display = 'none';
        renderChartLegend();
        renderLiveChart();
    }

    function resetOperationOnly() {
        if (isBusy) return;
        if (isMonitorFullscreen) setMonitorFullscreen(false);
        assetSelectSeq++;
        currentMapping = null;
        failedRecords = [];
        resetPreviewState();
        resetAuditFull();
        resetChartState(true);
        updateRecoveryButtons();

        elTypeSelect.value = 'ALL';
        elSearchInput.value = '';
        elEps.value = '5';
        elQualityFilter.checked = true;
        elChkUnchangedFail.checked = true;
        updateFilterHintStyle();
        initDefaultDates();

        elProgressArea.style.display = 'none';
        elProgressFill.style.width = '0%';
        elProgressText.textContent = '0 / 0 pacotes (0%)';
        elEtaText.textContent = 'ETA: Calculando...';

        renderAssetDropdown();
        addLog('Consulta resetada. Pronto para selecionar um novo sensor.', 'info');
    }

    function updateRecoveryButtons() {
        const hasAuditRun = auditState.hasRun && auditState.auditKey && auditState.auditKey !== AUDIT_NONE && auditState.evaluatedMap.size > 0;
        btnAuditRecheck.style.display = (hasAuditRun && !isBusy) ? 'inline-flex' : 'none';
        btnAuditRecheck.disabled = isBusy || !hasAuditRun;

        if (divergentRecords.length > 0 && !isBusy) {
            btnRetryAudit.style.display = 'inline-flex';
            elBtnRetryAuditLabel.textContent = `Reenviar Divergentes (${divergentRecords.length})`;
            btnAuditRetry.style.display = 'inline-flex';
            btnAuditRetry.disabled = false;
            elBtnAuditRetryLabel.textContent = `Reenviar Divergentes (${divergentRecords.length})`;
            btnAuditExport.style.display = 'inline-flex';
        } else {
            btnRetryAudit.style.display = 'none';
            btnAuditRetry.style.display = 'none';
            btnAuditRetry.disabled = true;
            btnAuditExport.style.display = 'none';
        }

        if (failedRecords.length > 0 && !isBusy) {
            btnRetryDlq.style.display = 'inline-flex';
            elBtnRetryDlqLabel.textContent = `Reenviar Falhas HTTP (${failedRecords.length})`;
            btnDlq.style.display = 'inline-flex';
            elBtnDlqLabel.textContent = `Falhas CSV (${failedRecords.length})`;
        } else {
            btnRetryDlq.style.display = 'none';
            btnDlq.style.display = 'none';
        }
    }

    // =========================================================================
    // HELPER UNIFICADO DE EXTRAÇÃO PAGINADA INDEPENDENTE POR CHAVE (5.000/lote)
    // =========================================================================
    async function fetchEntityTelemetryIndependent(entityType, entityId, keys, startTs, endTs, logProgress = false) {
        const mergedByTs = new Map();
        const perKeyMap = {};
        keys.forEach(k => { perKeyMap[k] = new Map(); });

        const LIMIT_PER_KEY = 5000;
        const MAX_PAGES_PER_KEY = 20;
        let anyKeyHitSafetyLimit = false;
        let totalPoints = 0;

        for (const k of keys) {
            let currentStart = startTs;
            let pageCount = 0;
            let keyTotal = 0;

            while (currentStart <= endTs && pageCount < MAX_PAGES_PER_KEY && !isDestroyed) {
                pageCount++;
                const url = `/api/plugins/telemetry/${entityType}/${entityId}/values/timeseries?keys=${encodeURIComponent(k)}&startTs=${currentStart}&endTs=${endTs}&limit=${LIMIT_PER_KEY}&agg=NONE&orderBy=ASC`;
                const data = await apiGet(url);
                const arr = (data && Array.isArray(data[k])) ? data[k] : [];

                if (arr.length === 0) break;

                let maxTsInBatch = -1;
                arr.forEach(pt => {
                    const ts = Number(pt.ts);
                    if (!isFinite(ts)) return;
                    if (ts > maxTsInBatch) maxTsInBatch = ts;
                    if (!mergedByTs.has(ts)) mergedByTs.set(ts, {});
                    mergedByTs.get(ts)[k] = pt.value;
                    perKeyMap[k].set(ts, pt.value);
                    keyTotal++;
                    totalPoints++;
                });

                if (arr.length < LIMIT_PER_KEY || maxTsInBatch < currentStart) break;
                if (pageCount >= MAX_PAGES_PER_KEY) {
                    anyKeyHitSafetyLimit = true;
                    break;
                }
                currentStart = maxTsInBatch + 1;
            }

            if (logProgress && keyTotal > 0) {
                addLog(`Chave ${k}: ${keyTotal} pontos extraídos (${pageCount} lote(s)).`, 'info');
            }
        }

        if (logProgress && anyKeyHitSafetyLimit) {
            addLog(`Aviso: Limite de segurança de ${MAX_PAGES_PER_KEY * LIMIT_PER_KEY} leituras por chave atingido. Divida o período em janelas menores.`, 'warn');
        }

        const sortedTimestamps = Array.from(mergedByTs.keys()).sort((a, b) => a - b);
        const payloads = sortedTimestamps.map(ts => ({ ts, values: mergedByTs.get(ts) }));

        return { payloads, perKeyMap, totalPoints, anyKeyHitSafetyLimit };
    }

    // =========================================================================
    // MOTOR DE AUDITORIA PÓS-REINJEÇÃO (VARIÁVEL ESCOLHIDA — ANTES × DEPOIS)
    // =========================================================================
    async function evaluatePayloadsAgainstAsset(payloads, auditKey) {
        if (!currentMapping || !payloads || payloads.length === 0 || !auditKey || auditKey === AUDIT_NONE) {
            return { results: [], assetFoundTotal: 0 };
        }

        let minTs = Infinity;
        let maxTs = -Infinity;
        payloads.forEach(p => {
            if (p.ts < minTs) minTs = p.ts;
            if (p.ts > maxTs) maxTs = p.ts;
        });

        const { perKeyMap, totalPoints } = await fetchEntityTelemetryIndependent(
            'ASSET',
            currentMapping.assetId,
            [auditKey],
            Math.max(0, minTs - 1),
            maxTs + 1,
            false
        );

        const afterMap = perKeyMap[auditKey] || new Map();
        const TOL = 1e-6;
        const results = [];

        payloads.forEach(pkt => {
            const hadBefore = auditState.baselineMap.has(pkt.ts);
            const rawBefore = hadBefore ? auditState.baselineMap.get(pkt.ts) : null;
            const numBefore = toNum(rawBefore);

            const hasAfter = afterMap.has(pkt.ts);
            const rawAfter = hasAfter ? afterMap.get(pkt.ts) : null;
            const numAfter = toNum(rawAfter);

            const hasValidAfter = hasAfter && (numAfter !== null || (rawAfter !== null && rawAfter !== undefined && String(rawAfter).trim() !== ''));

            let status = 'ATUALIZADO';
            let reason = 'Valor recalculado com sucesso';

            if (!hasValidAfter) {
                status = 'AUSENTE';
                reason = `Leitura não gravada em "${auditKey}" (possível timeout/falha na Rule Chain)`;
            } else if (hadBefore) {
                const isSame = (numBefore !== null && numAfter !== null)
                    ? (Math.abs(numAfter - numBefore) <= TOL)
                    : (String(rawAfter).trim() === String(rawBefore).trim());

                if (isSame) {
                    status = 'INALTERADO';
                    reason = `Valor em "${auditKey}" permaneceu idêntico ao snapshot anterior (suspeita de timeout)`;
                } else {
                    status = 'ATUALIZADO';
                    reason = 'Valor recalculado e alterado com sucesso';
                }
            } else {
                status = 'ATUALIZADO';
                reason = 'Nova leitura gravada com sucesso';
            }

            results.push({
                ts: pkt.ts,
                dateStr: formatDateTimeBR(pkt.ts),
                payload: pkt,
                hadBefore,
                valBefore: numBefore !== null ? numBefore : rawBefore,
                hasAfter: hasValidAfter,
                valAfter: numAfter !== null ? numAfter : rawAfter,
                status,
                reason
            });
        });

        return { results, assetFoundTotal: totalPoints };
    }

    function syncAuditDerivedState() {
        const includeUnchanged = elChkUnchangedFail.checked;
        let updatedCount = 0;
        let missingCount = 0;
        let unchangedCount = 0;
        const issues = [];

        auditState.evaluatedMap.forEach(item => {
            if (item.status === 'AUSENTE') {
                missingCount++;
                issues.push(item);
            } else if (item.status === 'INALTERADO') {
                unchangedCount++;
                if (includeUnchanged) issues.push(item);
            } else {
                updatedCount++;
            }
        });

        issues.sort((a, b) => a.ts - b.ts);
        divergentRecords = issues;
        auditState.updatedCount = updatedCount;
        auditState.missingCount = missingCount;
        auditState.unchangedCount = unchangedCount;

        renderAuditPanel();
        updateRecoveryButtons();
    }

    function renderAuditPanel() {
        const keyLabel = (auditState.auditKey && auditState.auditKey !== AUDIT_NONE)
            ? auditState.auditKey
            : ((auditState.selectedKey && auditState.selectedKey !== AUDIT_NONE) ? auditState.selectedKey : 'Variável');

        elAuditThBefore.textContent = `${keyLabel} (Antes)`;
        elAuditThAfter.textContent = `${keyLabel} (Depois)`;
        elAuditTbody.innerHTML = '';

        if (!auditState.hasRun || !auditState.auditKey || auditState.auditKey === AUDIT_NONE) {
            elAuditBadge.style.display = 'none';
            elAuditBanner.style.display = 'none';
            elAuditTableWrap.style.display = 'none';
            elAuditEmpty.style.display = 'flex';
            elAuditEmpty.className = 'ts-audit-empty';
            elAuditEmptyIcon.innerHTML = ICONS.auditXl;
            elAuditEmptyText.textContent = 'Escolha uma variável calculada acima. Antes de reinjetar, o widget congela os valores originais e, ao final, destaca o que ficou ausente ou inalterado.';
            return;
        }

        const totalChecked = auditState.evaluatedMap.size;
        const includeUnchanged = elChkUnchangedFail.checked;

        if (divergentRecords.length === 0) {
            elAuditBadge.style.display = 'inline-block';
            elAuditBadge.className = 'ts-audit-badge ts-audit-badge-ok';
            elAuditBadge.textContent = 'OK';

            const ignoredNote = (!includeUnchanged && auditState.unchangedCount > 0)
                ? ` (${auditState.unchangedCount} inalterado(s) ignorado(s) pelo filtro)`
                : '';

            elAuditBanner.style.display = 'flex';
            elAuditBanner.className = 'ts-audit-banner ts-audit-banner-ok';
            elAuditBanner.innerHTML = `
                <span class="ts-rel-content">${ICONS.check}<span><b>Auditoria aprovada em <code>${escapeHtml(auditState.auditKey)}</code>:</b> ${auditState.updatedCount} atualizado(s) de ${totalChecked} verificado(s), 0 ausente(s)${escapeHtml(ignoredNote)}.</span></span>
            `;

            elAuditTableWrap.style.display = 'none';
            elAuditEmpty.style.display = 'flex';
            elAuditEmpty.className = 'ts-audit-empty ts-audit-empty-ok';
            elAuditEmptyIcon.innerHTML = ICONS.checkXl;
            elAuditEmptyText.textContent = `Nenhuma falha detectada em "${auditState.auditKey}" (${totalChecked} leitura(s) auditada(s)).`;
            return;
        }

        const hasMissing = auditState.missingCount > 0;
        elAuditBadge.style.display = 'inline-block';
        elAuditBadge.className = `ts-audit-badge ${hasMissing ? 'ts-audit-badge-err' : 'ts-audit-badge-warn'}`;
        elAuditBadge.textContent = divergentRecords.length > 99 ? '99+' : String(divergentRecords.length);

        const activeUnchanged = includeUnchanged ? auditState.unchangedCount : 0;
        elAuditBanner.style.display = 'flex';
        elAuditBanner.className = `ts-audit-banner ${hasMissing ? 'ts-audit-banner-err' : 'ts-audit-banner-warn'}`;
        elAuditBanner.innerHTML = `
            <span class="ts-rel-content">${ICONS.alert}<span><b>${divergentRecords.length} ponto(s) pendente(s) em <code>${escapeHtml(auditState.auditKey)}</code>:</b> ${auditState.missingCount} ausente(s) • ${activeUnchanged} inalterado(s) • ${auditState.updatedCount} atualizado(s) (de ${totalChecked}).</span></span>
        `;

        elAuditEmpty.style.display = 'none';
        elAuditTableWrap.style.display = 'block';

        const MAX_RENDER_ROWS = 500;
        const rowsToShow = divergentRecords.slice(0, MAX_RENDER_ROWS);

        rowsToShow.forEach(item => {
            const tr = document.createElement('tr');

            const tdDate = document.createElement('td');
            tdDate.textContent = item.dateStr;

            const tdStatus = document.createElement('td');
            const pillClass = item.status === 'AUSENTE' ? 'ts-status-missing' : 'ts-status-unchanged';
            tdStatus.innerHTML = `<span class="ts-status-pill ${pillClass}">${escapeHtml(item.status)}</span>`;

            const tdBefore = document.createElement('td');
            tdBefore.textContent = formatAuditVal(item.valBefore, item.hadBefore);

            const tdAfter = document.createElement('td');
            tdAfter.textContent = formatAuditVal(item.valAfter, item.hasAfter);

            const tdReason = document.createElement('td');
            tdReason.textContent = item.reason;

            tr.appendChild(tdDate);
            tr.appendChild(tdStatus);
            tr.appendChild(tdBefore);
            tr.appendChild(tdAfter);
            tr.appendChild(tdReason);
            elAuditTbody.appendChild(tr);
        });

        if (divergentRecords.length > MAX_RENDER_ROWS) {
            const trMore = document.createElement('tr');
            const tdMore = document.createElement('td');
            tdMore.colSpan = 5;
            tdMore.style.textAlign = 'center';
            tdMore.style.fontStyle = 'italic';
            tdMore.style.color = '#64748b';
            tdMore.textContent = `Exibindo os primeiros ${MAX_RENDER_ROWS} de ${divergentRecords.length} pontos. Use "Exportar CSV" para ver todos ou clique em "Reenviar Divergentes".`;
            trMore.appendChild(tdMore);
            elAuditTbody.appendChild(trMore);
        }
    }

    async function runManualAuditRecheck() {
        if (isBusy || !currentMapping || !auditState.hasRun || !auditState.auditKey || auditState.auditKey === AUDIT_NONE) return;
        const allPayloads = Array.from(auditState.evaluatedMap.values()).map(v => v.payload).sort((a, b) => a.ts - b.ts);
        if (allPayloads.length === 0) return;

        setControlsDisabled(true);
        btnPreview.disabled = true;
        btnStart.disabled = true;
        addLog(`Re-auditando ${allPayloads.length} leitura(s) em "${auditState.auditKey}" contra o snapshot original...`, 'head');

        try {
            const [res] = await Promise.all([
                evaluatePayloadsAgainstAsset(allPayloads, auditState.auditKey),
                refreshChartData(false)
            ]);
            if (isDestroyed) return;

            res.results.forEach(r => auditState.evaluatedMap.set(r.ts, r));
            auditState.assetFoundTotal = res.assetFoundTotal;
            syncAuditDerivedState();

            if (divergentRecords.length === 0) {
                addLog(`Re-auditoria concluída: nenhuma pendência restante em "${auditState.auditKey}".`, 'ok');
            } else {
                addLog(`Re-auditoria concluída: ${divergentRecords.length} ponto(s) ainda pendente(s) (${auditState.missingCount} ausente(s), ${auditState.unchangedCount} inalterado(s)).`, 'warn');
            }
        } catch (err) {
            addLog(`Erro na re-auditoria: ${err.message || JSON.stringify(err)}`, 'err');
        }

        setControlsDisabled(false);
        btnPreview.disabled = false;
        updatePreviewCounters();
    }

    function getRecommendedSafeEps(lastEps, count) {
        if (lastEps >= 20) return 5;
        if (lastEps >= 10) return count <= 40 ? 2 : 5;
        if (lastEps >= 5) return 2;
        return 1;
    }

    // =========================================================================
    // MOTOR DO GRÁFICO AO VIVO (ASSET TIMESERIES + CANVAS HIDPI)
    // =========================================================================
    async function loadAssetTimeseriesKeys(assetId, selectSeq) {
        resetChartState(true);
        resetAuditFull();
        elChartKeysChips.innerHTML = '<span class="ts-chips-placeholder">Carregando variáveis do sensor...</span>';

        try {
            const rawKeys = await apiGet(`/api/plugins/telemetry/ASSET/${assetId}/keys/timeseries`);
            if (isDestroyed || selectSeq !== assetSelectSeq || !currentMapping || currentMapping.assetId !== assetId) return;

            const keys = Array.isArray(rawKeys) ? rawKeys.sort() : [];
            chartState.availableKeys = keys;
            chartState.colorMap = {};
            keys.forEach((k, idx) => {
                chartState.colorMap[k] = SERIES_COLORS[idx % SERIES_COLORS.length];
            });

            populateAuditKeySelect(keys);
            renderAuditPanel();

            if (keys.length === 0) {
                elChartKeysChips.innerHTML = '<span class="ts-chips-placeholder">Nenhuma série temporal encontrada neste sensor.</span>';
                renderLiveChart();
                return;
            }

            const preferredKey = keys.find(k => !/^dado[12]$/i.test(k)) || keys[0];
            chartState.selectedKeys = [preferredKey];
            renderKeyChips();
            await refreshChartData(false);
        } catch (err) {
            if (selectSeq !== assetSelectSeq) return;
            elChartKeysChips.innerHTML = '<span class="ts-chips-placeholder">Não foi possível listar variáveis do sensor.</span>';
            renderLiveChart();
        }
    }

    function renderKeyChips() {
        elChartKeysChips.innerHTML = '';
        if (chartState.availableKeys.length === 0) {
            elChartKeysChips.innerHTML = '<span class="ts-chips-placeholder">Nenhuma variável disponível.</span>';
            return;
        }

        chartState.availableKeys.forEach(k => {
            const isActive = chartState.selectedKeys.includes(k);
            const color = chartState.colorMap[k] || SERIES_COLORS[0];
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `ts-key-chip${isActive ? ' ts-chip-active' : ''}`;
            btn.style.setProperty('--chip-color', color);
            btn.innerHTML = `<span class="ts-chip-dot"></span><span>${escapeHtml(k)}</span>`;
            btn.title = isActive ? `Clique para ocultar "${k}"` : `Clique para plotar "${k}"`;

            btn.addEventListener('click', async () => {
                const idx = chartState.selectedKeys.indexOf(k);
                if (idx >= 0) chartState.selectedKeys.splice(idx, 1);
                else chartState.selectedKeys.push(k);
                renderKeyChips();
                await refreshChartData(false);
            });
            elChartKeysChips.appendChild(btn);
        });
    }

    async function fetchAssetChartSeries(assetId, keys, startTs, endTs) {
        if (!keys.length || isNaN(startTs) || isNaN(endTs) || startTs >= endTs) {
            return { data: {}, isAggregated: false };
        }

        const RAW_LIMIT = 1500;
        const keysEnc = keys.map(encodeURIComponent).join(',');
        const urlRaw = `/api/plugins/telemetry/ASSET/${assetId}/values/timeseries?keys=${keysEnc}&startTs=${startTs}&endTs=${endTs}&agg=NONE&limit=${RAW_LIMIT}&orderBy=ASC`;

        let raw = await apiGet(urlRaw);
        let aggregatedUsed = false;

        const anyHitRawLimit = keys.some(k => raw && Array.isArray(raw[k]) && raw[k].length >= RAW_LIMIT);
        if (anyHitRawLimit) {
            const spanMs = endTs - startTs;
            const interval = Math.max(1000, Math.floor(spanMs / 400));
            try {
                const urlAgg = `/api/plugins/telemetry/ASSET/${assetId}/values/timeseries?keys=${keysEnc}&startTs=${startTs}&endTs=${endTs}&interval=${interval}&agg=AVG&limit=1000&orderBy=ASC`;
                const aggRes = await apiGet(urlAgg);
                if (aggRes && Object.keys(aggRes).length > 0) {
                    raw = aggRes;
                    aggregatedUsed = true;
                }
            } catch (e) {}
        }

        const parsed = {};
        keys.forEach(k => {
            const arr = (raw && Array.isArray(raw[k])) ? raw[k] : [];
            const pts = [];
            arr.forEach(pt => {
                const ts = Number(pt.ts);
                const val = toNum(pt.value);
                if (isFinite(ts) && val !== null) pts.push({ ts, val });
            });
            pts.sort((a, b) => a.ts - b.ts);
            parsed[k] = pts;
        });

        return { data: parsed, isAggregated: aggregatedUsed };
    }

    async function refreshChartData(captureAsBaseline = false) {
        if (!currentMapping || isDestroyed) return null;
        const keys = chartState.selectedKeys.slice();
        if (keys.length === 0) {
            chartState.currentData = {};
            renderChartLegend();
            renderLiveChart();
            return null;
        }

        const startTs = new Date(elStartDate.value).getTime();
        const endTs = new Date(elEndDate.value).getTime();
        if (isNaN(startTs) || isNaN(endTs) || startTs >= endTs) {
            renderLiveChart();
            return null;
        }

        const reqSeq = ++chartReqSeq;
        const targetAssetId = currentMapping.assetId;

        try {
            const { data, isAggregated } = await fetchAssetChartSeries(targetAssetId, keys, startTs, endTs);
            if (reqSeq !== chartReqSeq || isDestroyed || !currentMapping || currentMapping.assetId !== targetAssetId) {
                return null;
            }

            chartState.currentData = data;
            chartState.isAggregated = isAggregated;
            chartState.lastUpdated = new Date();

            if (captureAsBaseline) {
                const snap = {};
                Object.keys(data).forEach(k => {
                    snap[k] = data[k].map(p => ({ ts: p.ts, val: p.val }));
                });
                chartState.baselineData = snap;
            }

            const totalPts = Object.values(data).reduce((acc, arr) => acc + arr.length, 0);
            const aggLabel = isAggregated ? 'Média (AVG)' : 'Valores exatos';
            elChartMeta.textContent = `${totalPts} pts (${aggLabel}) • Atualizado ${chartState.lastUpdated.toLocaleTimeString('pt-BR')}`;

            renderChartLegend();
            renderLiveChart();
            return true;
        } catch (err) {
            if (reqSeq === chartReqSeq) elChartMeta.textContent = 'Erro ao atualizar série do sensor';
            return null;
        }
    }

    function startChartPolling() {
        stopChartPolling();
        chartState.pollingActive = true;
        elLivePill.style.display = 'inline-flex';

        async function tick() {
            if (!chartState.pollingActive || isDestroyed) return;
            await refreshChartData(false);
            if (chartState.pollingActive && !isDestroyed) {
                chartState.pollTimer = setTimeout(tick, 2500);
            }
        }
        chartState.pollTimer = setTimeout(tick, 1800);
    }

    function stopChartPolling() {
        chartState.pollingActive = false;
        if (chartState.pollTimer) {
            clearTimeout(chartState.pollTimer);
            chartState.pollTimer = null;
        }
        elLivePill.style.display = 'none';
    }

    function renderChartLegend() {
        const keys = chartState.selectedKeys;
        if (!currentMapping || keys.length === 0) {
            elChartLegend.innerHTML = '<span>Nenhuma variável selecionada.</span>';
            return;
        }

        const itemsHtml = keys.map(k => {
            const color = chartState.colorMap[k] || SERIES_COLORS[0];
            return `<span class="ts-legend-item"><span class="ts-legend-line" style="background:${color};"></span><span>${escapeHtml(k)} (Atual)</span></span>`;
        }).join('');

        const baselineHtml = (chartState.baselineData && elChkBaseline.checked)
            ? `<span class="ts-legend-item" style="color:#64748b;"><span class="ts-legend-dashed"></span><span>Antes da reinjeção</span></span>`
            : '';

        const scaleHint = (elChkIndepScale.checked && keys.length > 1)
            ? '<span style="color:#0073bd; font-weight:600;">Eixo Y normalizado (0%–100%)</span>'
            : '<span>Passe o mouse sobre o gráfico para inspecionar valores</span>';

        elChartLegend.innerHTML = `<div class="ts-legend-items">${itemsHtml}${baselineHtml}</div><div>${scaleHint}</div>`;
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

        if (!currentMapping) {
            elChartEmpty.style.display = 'flex';
            elChartEmptyText.textContent = 'Selecione um sensor para visualizar a série temporal calculada.';
            return;
        }

        const keys = chartState.selectedKeys;
        if (keys.length === 0) {
            elChartEmpty.style.display = 'flex';
            elChartEmptyText.textContent = 'Clique em uma ou mais variáveis acima para plotar o gráfico.';
            return;
        }

        const showBase = Boolean(chartState.baselineData && elChkBaseline.checked);
        const useIndep = Boolean(elChkIndepScale.checked && keys.length > 1);

        let hasAnyPoint = false;
        const startTs = new Date(elStartDate.value).getTime();
        const endTs = new Date(elEndDate.value).getTime();

        let minTs = isFinite(startTs) ? startTs : Infinity;
        let maxTs = isFinite(endTs) ? endTs : -Infinity;
        let globalMinY = Infinity;
        let globalMaxY = -Infinity;
        const perKeyBounds = {};

        keys.forEach(k => {
            let kMin = Infinity;
            let kMax = -Infinity;
            const curArr = chartState.currentData[k] || [];
            const baseArr = (showBase && chartState.baselineData && chartState.baselineData[k]) ? chartState.baselineData[k] : [];

            [curArr, baseArr].forEach(arr => {
                arr.forEach(p => {
                    hasAnyPoint = true;
                    if (p.ts < minTs) minTs = p.ts;
                    if (p.ts > maxTs) maxTs = p.ts;
                    if (p.val < kMin) kMin = p.val;
                    if (p.val > kMax) kMax = p.val;
                    if (p.val < globalMinY) globalMinY = p.val;
                    if (p.val > globalMaxY) globalMaxY = p.val;
                });
            });

            if (isFinite(kMin) && isFinite(kMax)) {
                const padVal = kMin === kMax ? (Math.abs(kMin) * 0.1 || 1) : (kMax - kMin) * 0.08;
                perKeyBounds[k] = { min: kMin - padVal, max: kMax + padVal };
            }
        });

        if (!hasAnyPoint) {
            elChartEmpty.style.display = 'flex';
            elChartEmptyText.textContent = 'Sem leituras calculadas no período para as variáveis selecionadas.';
            return;
        }

        elChartEmpty.style.display = 'none';

        if (minTs >= maxTs) {
            minTs -= 60000;
            maxTs += 60000;
        }

        const gPad = globalMinY === globalMaxY ? (Math.abs(globalMinY) * 0.1 || 1) : (globalMaxY - globalMinY) * 0.08;
        globalMinY -= gPad;
        globalMaxY += gPad;

        const isCompact = height < 170;
        const pad = isCompact
            ? { top: 14, right: 14, bottom: 22, left: 50 }
            : { top: 18, right: 18, bottom: 28, left: 58 };
        const plotW = Math.max(10, width - pad.left - pad.right);
        const plotH = Math.max(10, height - pad.top - pad.bottom);

        const xOf = (ts) => pad.left + ((ts - minTs) / (maxTs - minTs)) * plotW;
        const yOf = (val, key) => {
            if (useIndep && perKeyBounds[key]) {
                const b = perKeyBounds[key];
                return pad.top + plotH - ((val - b.min) / (b.max - b.min)) * plotH;
            }
            return pad.top + plotH - ((val - globalMinY) / (globalMaxY - globalMinY)) * plotH;
        };

        // 1. Grade horizontal e eixo Y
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

        // 2. Grade vertical e eixo X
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

        // 3. Curvas Baseline ("Antes" - tracejadas)
        if (showBase) {
            keys.forEach(k => {
                const arr = (chartState.baselineData && chartState.baselineData[k]) ? chartState.baselineData[k] : [];
                if (arr.length === 0) return;
                const color = keys.length === 1 ? '#94a3b8' : (chartState.colorMap[k] || '#94a3b8');

                ctx.save();
                ctx.strokeStyle = color;
                ctx.globalAlpha = keys.length === 1 ? 0.85 : 0.42;
                ctx.lineWidth = 1.6;
                ctx.setLineDash([5, 4]);
                ctx.beginPath();
                arr.forEach((p, idx) => {
                    const x = xOf(p.ts);
                    const y = yOf(p.val, k);
                    if (idx === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                });
                ctx.stroke();
                ctx.restore();
            });
        }

        // 4. Curvas Atuais (sólidas)
        keys.forEach(k => {
            const arr = chartState.currentData[k] || [];
            if (arr.length === 0) return;
            const color = chartState.colorMap[k] || SERIES_COLORS[0];

            if (keys.length === 1 && arr.length > 1) {
                ctx.save();
                const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
                grad.addColorStop(0, 'rgba(0, 115, 189, 0.14)');
                grad.addColorStop(1, 'rgba(0, 115, 189, 0.01)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                arr.forEach((p, idx) => {
                    const x = xOf(p.ts);
                    const y = yOf(p.val, k);
                    if (idx === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                });
                ctx.lineTo(xOf(arr[arr.length - 1].ts), pad.top + plotH);
                ctx.lineTo(xOf(arr[0].ts), pad.top + plotH);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }

            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.setLineDash([]);
            ctx.beginPath();
            arr.forEach((p, idx) => {
                const x = xOf(p.ts);
                const y = yOf(p.val, k);
                if (idx === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.stroke();

            if (arr.length <= 45) {
                ctx.fillStyle = color;
                arr.forEach(p => {
                    ctx.beginPath();
                    ctx.arc(xOf(p.ts), yOf(p.val, k), 2.5, 0, Math.PI * 2);
                    ctx.fill();
                });
            }
            ctx.restore();
        });

        // 5. Cursor de Progresso
        if (chartState.replayCursorTs !== null && chartState.replayCursorTs >= minTs && chartState.replayCursorTs <= maxTs) {
            const cx = xOf(chartState.replayCursorTs);
            ctx.save();
            ctx.strokeStyle = '#d97706';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(cx, pad.top);
            ctx.lineTo(cx, pad.top + plotH);
            ctx.stroke();

            ctx.setLineDash([]);
            ctx.fillStyle = '#d97706';
            const tagW = 74;
            const tagX = Math.max(pad.left, Math.min(cx - tagW / 2, pad.left + plotW - tagW));
            ctx.fillRect(tagX, 1, tagW, 13);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 9px Roboto, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('REINJETANDO', tagX + tagW / 2, 7.5);
            ctx.restore();
        }

        // 6. Crosshair e Tooltip
        if (chartState.hoverX !== null && chartState.hoverX >= pad.left && chartState.hoverX <= pad.left + plotW) {
            const hoverTs = minTs + ((chartState.hoverX - pad.left) / plotW) * spanMs;

            let snapTs = hoverTs;
            let minDist = Infinity;
            keys.forEach(k => {
                const pt = findNearestPoint(chartState.currentData[k], hoverTs);
                if (pt) {
                    const dist = Math.abs(pt.ts - hoverTs);
                    if (dist < minDist) {
                        minDist = dist;
                        snapTs = pt.ts;
                    }
                }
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

            const baseMatchTolMs = chartState.isAggregated ? Math.max(2000, Math.floor(spanMs / 250)) : 1000;

            let ttRows = '';
            keys.forEach(k => {
                const color = chartState.colorMap[k] || SERIES_COLORS[0];
                const curPt = findNearestPoint(chartState.currentData[k], snapTs);
                let basePt = null;
                if (showBase && chartState.baselineData && chartState.baselineData[k]) {
                    const cand = findNearestPoint(chartState.baselineData[k], snapTs);
                    if (cand && Math.abs(cand.ts - snapTs) <= baseMatchTolMs) basePt = cand;
                }

                if (curPt) {
                    ctx.save();
                    ctx.fillStyle = '#ffffff';
                    ctx.strokeStyle = color;
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(xOf(curPt.ts), yOf(curPt.val, k), 4, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                    ctx.restore();
                }

                if (basePt) {
                    ctx.save();
                    ctx.fillStyle = '#94a3b8';
                    ctx.beginPath();
                    ctx.arc(xOf(basePt.ts), yOf(basePt.val, k), 3, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                }

                let valHtml = curPt ? `<b>${formatNum(curPt.val)}</b>` : '--';
                if (basePt) {
                    valHtml += `<span class="ts-tt-sub">(Antes: ${formatNum(basePt.val)})</span>`;
                    if (curPt) {
                        const diff = curPt.val - basePt.val;
                        if (Math.abs(diff) > 1e-6) {
                            const sign = diff > 0 ? '+' : '';
                            const cls = diff > 0 ? 'ts-tt-delta-pos' : 'ts-tt-delta-neg';
                            valHtml += `<span class="${cls}">Δ ${sign}${formatNum(diff)}</span>`;
                        }
                    }
                }

                ttRows += `<div class="ts-tt-row"><span class="ts-tt-key"><span class="ts-chip-dot" style="background:${color};"></span>${escapeHtml(k)}</span><span class="ts-tt-vals">${valHtml}</span></div>`;
            });

            elChartTooltip.innerHTML = `<div class="ts-tt-time">${formatDateTimeBR(snapTs)}</div>${ttRows}`;
            elChartTooltip.style.display = 'block';

            const ttW = elChartTooltip.offsetWidth || 200;
            const ttH = elChartTooltip.offsetHeight || 60;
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
    // 1. CARREGAMENTO DE SENSORES (ASSETS)
    // =========================================================================
    async function loadAssets() {
        try {
            const user = self.ctx.currentUser;

            if (user && user.authority === 'SYS_ADMIN') {
                addLog('Bloqueado: Administradores de Sistema (SYS_ADMIN) não possuem sensores ou telemetria. Faça login como Administrador do Tenant ou Cliente para usar esta ferramenta.', 'err');
                elRelationBox.className = 'ts-relation-box ts-invalid';
                elRelationBox.innerHTML = `<span class="ts-rel-content">${ICONS.error}<span>Acesso negado para SYS_ADMIN. Mude de conta.</span></span>`;
                elAssetSelect.innerHTML = '<option value="">Indisponível para esta conta</option>';
                btnReset.disabled = true;
                return;
            }

            addLog('Carregando lista de sensores do servidor...', 'info');
            let page = 0;
            let hasNext = true;
            allAssets = [];

            while (hasNext && page < 20 && !isDestroyed) {
                const baseUrl = (user && user.authority === 'CUSTOMER_USER')
                    ? `/api/customer/${user.customerId}/assets?pageSize=500&page=${page}`
                    : `/api/tenant/assets?pageSize=500&page=${page}`;

                const res = await apiGet(baseUrl);
                if (res && res.data) {
                    allAssets = allAssets.concat(res.data);
                    hasNext = res.hasNext;
                    page++;
                } else {
                    hasNext = false;
                }
            }

            if (isDestroyed) return;
            allAssets.sort((a, b) => a.name.localeCompare(b.name));

            const types = [...new Set(allAssets.map(a => a.type))].sort();
            elTypeSelect.innerHTML = '<option value="ALL">Todos os Tipos (' + allAssets.length + ')</option>';
            types.forEach(t => {
                const opt = document.createElement('option');
                opt.value = t;
                opt.textContent = t;
                elTypeSelect.appendChild(opt);
            });

            renderAssetDropdown();
            addLog(`${allAssets.length} sensores carregados com sucesso.`, 'ok');
        } catch (err) {
            addLog(`Erro ao carregar sensores: ${err.message || JSON.stringify(err)}`, 'err');
        }
    }

    function renderAssetDropdown() {
        if (isBusy) return;
        const selectedType = elTypeSelect.value;
        const query = (elSearchInput.value || '').trim().toLowerCase();

        const filtered = allAssets.filter(a => {
            const matchType = (selectedType === 'ALL' || a.type === selectedType);
            const matchText = (!query || a.name.toLowerCase().includes(query));
            return matchType && matchText;
        });

        elAssetSelect.innerHTML = '';
        if (filtered.length === 0) {
            elAssetSelect.innerHTML = '<option value="">Nenhum sensor encontrado</option>';
            onAssetSelected();
            return;
        }

        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = `-- Selecione um sensor (${filtered.length} disponíveis) --`;
        elAssetSelect.appendChild(placeholder);

        filtered.forEach(a => {
            const opt = document.createElement('option');
            opt.value = a.id.id;
            opt.textContent = `${a.name} [${a.type}]`;
            elAssetSelect.appendChild(opt);
        });

        onAssetSelected();
    }

    // 2. Rastreio Reverso + Busca Automática do Access Token do Datalogger
    async function onAssetSelected() {
        if (isBusy) return;
        const seq = ++assetSelectSeq;
        const assetId = elAssetSelect.value;
        currentMapping = null;
        btnPreview.disabled = true;
        failedRecords = [];
        resetPreviewState();
        resetAuditFull();
        resetChartState(true);
        updateRecoveryButtons();

        if (!assetId) {
            elRelationBox.className = 'ts-relation-box ts-neutral';
            elRelationBox.textContent = 'Selecione um sensor acima para rastrear o Datalogger (Originador) e o canal vinculado.';
            return;
        }

        const assetObj = allAssets.find(a => a.id.id === assetId);
        if (!assetObj) return;

        elRelationBox.className = 'ts-relation-box ts-neutral';
        elRelationBox.innerHTML = `<span class="ts-rel-content">${ICONS.clock}<span>Rastreando relação (sensor1..4) e credenciais do Datalogger...</span></span>`;

        try {
            const relations = await apiGet(`/api/relations/info?toId=${assetId}&toType=ASSET`);
            if (seq !== assetSelectSeq || isDestroyed) return;

            const sensorRel = (relations || []).find(r =>
                r.from && r.from.entityType === 'DEVICE' && /^sensor[1-4]$/i.test(r.type)
            );

            if (!sensorRel) {
                elRelationBox.className = 'ts-relation-box ts-invalid';
                elRelationBox.innerHTML = `<span class="ts-rel-content">${ICONS.error}<span>Nenhuma relação "sensor1..4" partindo de um Datalogger (Device) foi encontrada para o sensor "${escapeHtml(assetObj.name)}".</span></span>`;
                addLog(`Sensor ${assetObj.name} não possui relação sensor1..4 vinculada a um Datalogger.`, 'warn');
                return;
            }

            const channelNum = sensorRel.type.replace(/sensor/i, '');
            const keys = [`s${channelNum}d1`, `s${channelNum}d2`];
            const deviceId = sensorRel.from.id;
            const deviceName = sensorRel.fromName || deviceId;

            const creds = await apiGet(`/api/device/${deviceId}/credentials`);
            if (seq !== assetSelectSeq || isDestroyed) return;

            if (!creds || !creds.credentialsId) {
                elRelationBox.className = 'ts-relation-box ts-invalid';
                elRelationBox.innerHTML = `<span class="ts-rel-content">${ICONS.error}<span>Não foi possível obter o Access Token do Datalogger "${escapeHtml(deviceName)}".</span></span>`;
                addLog(`Erro: Credenciais do Datalogger ${deviceName} não encontradas.`, 'err');
                return;
            }

            const deviceToken = creds.credentialsId;

            currentMapping = {
                assetId,
                assetName: assetObj.name,
                deviceId,
                deviceName,
                deviceToken,
                relationType: sensorRel.type,
                channel: channelNum,
                keys
            };

            elRelationBox.className = 'ts-relation-box ts-valid';
            elRelationBox.innerHTML = `<span class="ts-rel-content">${ICONS.check}<span><b>Originador (Datalogger):</b> ${escapeHtml(deviceName)} (Token: <code>${escapeHtml(deviceToken)}</code>) &nbsp;|&nbsp; <b>Relação:</b> ${escapeHtml(sensorRel.type)} (Canal ${escapeHtml(channelNum)}) &nbsp;|&nbsp; <b>Chaves:</b> ${escapeHtml(keys.join(', '))}</span></span>`;
            btnPreview.disabled = false;
            addLog(`Vínculo identificado: Sensor ${assetObj.name} <-- (${sensorRel.type}) -- Datalogger ${deviceName} [Token: ${deviceToken}]`, 'ok');

            loadAssetTimeseriesKeys(assetId, seq);
        } catch (err) {
            if (seq !== assetSelectSeq || isDestroyed) return;
            elRelationBox.className = 'ts-relation-box ts-invalid';
            elRelationBox.innerHTML = `<span class="ts-rel-content">${ICONS.error}<span>Erro ao consultar relações ou credenciais na API.</span></span>`;
            addLog(`Falha ao consultar relações/token: ${err.message || JSON.stringify(err)}`, 'err');
        }
    }

    // 3. Filtro de Qualidade
    function analyzeQualityRules(rawPayloads, k1, k2, useFilter) {
        let hasActiveD2 = false;
        rawPayloads.forEach(p => {
            const v2 = toNum(p.values[k2]);
            if (v2 !== null && v2 >= 0) hasActiveD2 = true;
        });

        const validPayloads = [];
        const discardedItems = [];

        rawPayloads.forEach(p => {
            const v1 = toNum(p.values[k1]);
            const v2 = toNum(p.values[k2]);

            const cleanValues = {};
            if (v1 !== null) cleanValues[k1] = v1;
            if (v2 !== null) cleanValues[k2] = v2;

            const bothEmpty = (v1 === null && v2 === null);
            let reason = null;

            if (bothEmpty) {
                reason = `Ambos os dados (${k1} e ${k2}) estão vazios [Irrecuperável]`;
            } else if (useFilter) {
                if (v1 === null) reason = `Dado primário (${k1}) vazio ou inválido`;
                else if (v2 !== null && v2 < 0) reason = `Segundo dado (${k2}) negativo (${v2})`;
                else if (hasActiveD2 && v2 === null) reason = `Segundo dado (${k2}) vazio em canal duplo`;
            }

            if (reason) {
                discardedItems.push({
                    ts: p.ts,
                    dateStr: formatDateTimeBR(p.ts),
                    rawD1: v1 !== null ? String(v1) : '(vazio)',
                    rawD2: v2 !== null ? String(v2) : '(vazio)',
                    cleanValues,
                    reason,
                    canRecover: !bothEmpty && Object.keys(cleanValues).length > 0,
                    forceInclude: false
                });
            } else if (Object.keys(cleanValues).length > 0) {
                validPayloads.push({ ts: p.ts, values: cleanValues });
            }
        });

        return { validPayloads, discardedItems, hasActiveD2 };
    }

    function updatePreviewCounters() {
        const recoverable = previewState.discardedItems.filter(d => d.canRecover);
        const manuallyIncluded = recoverable.filter(d => d.forceInclude).length;
        const totalReady = previewState.validPayloads.length + manuallyIncluded;
        const totalRemainingDiscarded = previewState.discardedItems.length - manuallyIncluded;

        elKpiTotal.textContent = previewState.rawTotal;
        elKpiReady.textContent = totalReady;
        elKpiDiscarded.textContent = totalRemainingDiscarded;
        elKpiProfile.textContent = previewState.hasActiveD2 ? 'Canal Duplo (d1 + d2)' : 'Canal Simples (d1)';

        if (elChkAllDisc) {
            elChkAllDisc.disabled = isBusy || recoverable.length === 0;
            elChkAllDisc.checked = recoverable.length > 0 && manuallyIncluded === recoverable.length;
        }

        btnStart.disabled = (totalReady === 0 || isBusy);
        elBtnStartLabel.textContent = `2. Confirmar e Reinjetar (${totalReady})`;
    }

    function renderDiscardedTable() {
        const [k1, k2] = currentMapping.keys;
        elThD1.textContent = k1;
        elThD2.textContent = k2;
        elDiscardTbody.innerHTML = '';
        elChkAllDisc.checked = false;

        if (previewState.discardedItems.length === 0) {
            elDiscardSection.style.display = 'none';
            return;
        }

        const anyRecoverable = previewState.discardedItems.some(d => d.canRecover);
        elChkAllDisc.disabled = !anyRecoverable;
        elDiscardSection.style.display = 'flex';

        previewState.discardedItems.forEach((item) => {
            const tr = document.createElement('tr');
            if (!item.canRecover) tr.className = 'ts-row-locked';
            else if (item.forceInclude) tr.className = 'ts-row-included';

            const tdChk = document.createElement('td');
            tdChk.style.textAlign = 'center';
            const chk = document.createElement('input');
            chk.type = 'checkbox';
            chk.checked = item.forceInclude;
            chk.disabled = !item.canRecover;
            chk.title = item.canRecover
                ? 'Marque para forçar a reinjeção desta medida junto com as válidas'
                : 'Medida bloqueada: ambos os dados (d1 e d2) estão vazios';

            if (item.canRecover) {
                chk.addEventListener('change', () => {
                    item.forceInclude = chk.checked;
                    tr.className = item.forceInclude ? 'ts-row-included' : '';
                    updatePreviewCounters();
                });
            }
            tdChk.appendChild(chk);

            const tdDate = document.createElement('td');
            tdDate.textContent = item.dateStr;
            const tdD1 = document.createElement('td');
            tdD1.textContent = item.rawD1;
            const tdD2 = document.createElement('td');
            tdD2.textContent = item.rawD2;
            const tdReason = document.createElement('td');
            tdReason.textContent = item.reason;

            tr.appendChild(tdChk);
            tr.appendChild(tdDate);
            tr.appendChild(tdD1);
            tr.appendChild(tdD2);
            tr.appendChild(tdReason);
            elDiscardTbody.appendChild(tr);
        });
    }

    // 4. Etapa 1: Analisar Período (Preview)
    async function runPreviewAnalysis() {
        if (!currentMapping || isBusy) return;

        const startTs = new Date(elStartDate.value).getTime();
        const endTs = new Date(elEndDate.value).getTime();

        if (isNaN(startTs) || isNaN(endTs) || startTs >= endTs) {
            addLog('Período inválido. Verifique se a Data Inicial é menor que a Data Final.', 'err');
            return;
        }

        const [k1, k2] = currentMapping.keys;
        const useFilter = elQualityFilter.checked;

        setControlsDisabled(true);
        btnPreview.disabled = true;
        btnStart.disabled = true;
        failedRecords = [];
        resetPreviewState();
        resetAuditRunOnly();
        chartState.baselineData = null;

        addLog(`Analisando histórico do Datalogger ${currentMapping.deviceName} [${k1}, ${k2}]...`, 'head');

        try {
            const [extractRes] = await Promise.all([
                fetchEntityTelemetryIndependent('DEVICE', currentMapping.deviceId, currentMapping.keys, startTs, endTs, true),
                refreshChartData(false)
            ]);

            if (isDestroyed) return;
            const rawPayloads = extractRes.payloads || [];

            if (rawPayloads.length === 0) {
                addLog('Nenhuma leitura encontrada no Datalogger para este canal no período informado.', 'warn');
                setControlsDisabled(false);
                btnPreview.disabled = false;
                return;
            }

            const { validPayloads, discardedItems, hasActiveD2 } = analyzeQualityRules(rawPayloads, k1, k2, useFilter);

            previewState = { rawTotal: rawPayloads.length, validPayloads, discardedItems, hasActiveD2 };
            elPreviewPanel.style.display = 'flex';
            renderDiscardedTable();

            if (!useFilter) {
                addLog(`Análise concluída (Modo Bruto): ${rawPayloads.length} leituras encontradas | ${validPayloads.length} liberadas.`, 'ok');
            } else {
                addLog(
                    `Análise concluída: ${rawPayloads.length} leituras encontradas | ${validPayloads.length} válidas | ${discardedItems.length} retidas pelo filtro.`,
                    discardedItems.length > 0 ? 'warn' : 'ok'
                );
            }

            if (discardedItems.length > 0) {
                addLog('Revise a tabela amarela acima caso queira selecionar e incluir alguma leitura retida antes de reinjetar.', 'info');
            }
        } catch (err) {
            addLog(`Erro durante a análise do período: ${err.message || JSON.stringify(err)}`, 'err');
        }

        setControlsDisabled(false);
        btnPreview.disabled = false;
        updatePreviewCounters();
    }

    // 5. Modais de Confirmação
    function openConfirmationModal(title, htmlContent, onConfirmCallback, iconSvg = ICONS.alertLg) {
        elModalIcon.innerHTML = iconSvg;
        elModalTitle.textContent = title;
        elModalBody.innerHTML = htmlContent;
        pendingConfirmAction = onConfirmCallback;
        elModalOverlay.style.display = 'flex';
    }

    function closeConfirmationModal() {
        elModalOverlay.style.display = 'none';
        pendingConfirmAction = null;
    }

    function requestStartReprocessing() {
        if (!currentMapping || isBusy) return;

        const recoveredPayloads = previewState.discardedItems
            .filter(d => d.canRecover && d.forceInclude)
            .map(d => ({ ts: d.ts, values: d.cleanValues }));

        const finalPayloads = previewState.validPayloads
            .concat(recoveredPayloads)
            .sort((a, b) => a.ts - b.ts);

        if (finalPayloads.length === 0) {
            addLog('Nenhum pacote selecionado para reinjeção.', 'warn');
            return;
        }

        const startStr = formatDateTimeBR(new Date(elStartDate.value).getTime());
        const endStr = formatDateTimeBR(new Date(elEndDate.value).getTime());
        const targetEps = Number(elEps.value) || 5;

        let auditOptionsHtml = '';
        if (chartState.availableKeys.length > 0) {
            auditOptionsHtml = chartState.availableKeys.map(k => {
                const sel = k === auditState.selectedKey ? ' selected' : '';
                return `<option value="${escapeHtml(k)}"${sel}>${escapeHtml(k)}</option>`;
            }).join('');
            auditOptionsHtml += `<option value="${AUDIT_NONE}"${auditState.selectedKey === AUDIT_NONE ? ' selected' : ''}>-- Desativar auditoria --</option>`;
        } else {
            auditOptionsHtml = `<option value="${AUDIT_NONE}" selected>Sem variáveis no sensor (auditoria desativada)</option>`;
        }

        const summaryHtml = `
            Confirme os dados da reinjeção e escolha a <b>variável do sensor</b> que será auditada (Antes × Depois):
            <div class="ts-modal-summary">
                <div><b>Sensor:</b> ${escapeHtml(currentMapping.assetName)}</div>
                <div><b>Originador (Datalogger):</b> ${escapeHtml(currentMapping.deviceName)} (Token: <code>${escapeHtml(currentMapping.deviceToken)}</code>)</div>
                <div><b>Canal / Chaves:</b> ${escapeHtml(currentMapping.relationType)} (${escapeHtml(currentMapping.keys.join(', '))})</div>
                <div><b>Período:</b> ${escapeHtml(startStr)} até ${escapeHtml(endStr)}</div>
                <div><b>Total a Reinjetar:</b> <b>${finalPayloads.length} pacotes</b> (${previewState.validPayloads.length} válidos + ${recoveredPayloads.length} manuais) a ${targetEps} req/s</div>
            </div>
            <div class="ts-modal-audit-box">
                <div class="ts-modal-field-row">
                    <label for="ts-modal-audit-key">Variável para Auditoria (Antes × Depois):</label>
                    <select id="ts-modal-audit-key" class="ts-input" style="min-width: 185px;">${auditOptionsHtml}</select>
                </div>
                <label class="ts-checkbox-label">
                    <input type="checkbox" id="ts-modal-unchanged-fail"${elChkUnchangedFail.checked ? ' checked' : ''}>
                    <span>Considerar pontos inalterados como falha (recalibração)</span>
                </label>
            </div>
        `;

        openConfirmationModal(
            'Confirmar Reinjeção na Rule Chain',
            summaryHtml,
            () => {
                const keyEl = elModalBody.querySelector('#ts-modal-audit-key');
                const chkEl = elModalBody.querySelector('#ts-modal-unchanged-fail');
                const chosenKey = keyEl ? keyEl.value : auditState.selectedKey;
                const chosenUnchanged = chkEl ? chkEl.checked : elChkUnchangedFail.checked;

                auditState.selectedKey = chosenKey;
                if (Array.from(elAuditKeySelect.options).some(o => o.value === chosenKey)) {
                    elAuditKeySelect.value = chosenKey;
                }
                elChkUnchangedFail.checked = chosenUnchanged;

                executeBatchInjection(finalPayloads, 'FULL', targetEps, chosenKey);
            },
            ICONS.alertLg
        );
    }

    function requestRetryDivergentOnly() {
        if (!currentMapping || isBusy || divergentRecords.length === 0) return;

        const retryPayloads = divergentRecords.map(r => r.payload).sort((a, b) => a.ts - b.ts);
        const recEps = getRecommendedSafeEps(auditState.lastEpsUsed, retryPayloads.length);

        const epsLabels = {
            1: '1 req/s (Sequencial)',
            2: '2 req/s (Muito Seguro)',
            5: '5 req/s (Seguro)',
            10: '10 req/s (Padrão)',
            20: '20 req/s (Rápido)'
        };
        const epsOptions = [1, 2, 5, 10, 20].map(v => {
            const recTag = v === recEps ? ' — Recomendado' : '';
            return `<option value="${v}"${v === recEps ? ' selected' : ''}>${epsLabels[v]}${recTag}</option>`;
        }).join('');

        const activeUnchanged = elChkUnchangedFail.checked ? auditState.unchangedCount : 0;

        const summaryHtml = `
            Deseja reenviar os <b>${retryPayloads.length} ponto(s)</b> pendentes em <code>${escapeHtml(auditState.auditKey)}</code> e reauditar contra o <b>snapshot original</b>?
            <div class="ts-modal-summary">
                <div><b>Sensor:</b> ${escapeHtml(currentMapping.assetName)}</div>
                <div><b>Variável Auditada:</b> <code>${escapeHtml(auditState.auditKey)}</code> (snapshot original preservado)</div>
                <div><b>Pontos a Reenviar:</b> <b>${retryPayloads.length}</b> (${auditState.missingCount} ausente(s), ${activeUnchanged} inalterado(s))</div>
            </div>
            <div class="ts-modal-eps-box">
                <label for="ts-modal-retry-eps">Velocidade segura para reenvio:</label>
                <select id="ts-modal-retry-eps" class="ts-input">${epsOptions}</select>
            </div>
        `;

        openConfirmationModal(
            'Reenviar Pontos Divergentes (Rule Chain)',
            summaryHtml,
            () => {
                const epsEl = elModalBody.querySelector('#ts-modal-retry-eps');
                const chosenEps = epsEl ? (Number(epsEl.value) || recEps) : recEps;
                executeBatchInjection(retryPayloads, 'RETRY_AUDIT', chosenEps);
            },
            ICONS.syncLg
        );
    }

    function requestRetryFailedOnly() {
        if (!currentMapping || isBusy || failedRecords.length === 0) return;

        const retryPayloads = failedRecords.map(r => r.payload).sort((a, b) => a.ts - b.ts);
        const recEps = getRecommendedSafeEps(Number(elEps.value) || 5, retryPayloads.length);

        const summaryHtml = `
            Deseja reenviar exclusivamente os <b>${retryPayloads.length} pacote(s)</b> que falharam com erro HTTP na última execução?
            <div class="ts-modal-summary">
                <div><b>Sensor:</b> ${escapeHtml(currentMapping.assetName)}</div>
                <div><b>Originador (Datalogger):</b> ${escapeHtml(currentMapping.deviceName)} (Token: <code>${escapeHtml(currentMapping.deviceToken)}</code>)</div>
                <div><b>Pacotes Pendentes (Falha HTTP):</b> <b>${retryPayloads.length}</b> (a ${recEps} req/s)</div>
            </div>
        `;

        openConfirmationModal(
            'Confirmar Reenvio de Falhas HTTP',
            summaryHtml,
            () => executeBatchInjection(retryPayloads, 'RETRY_HTTP', recEps),
            ICONS.syncLg
        );
    }

    // 6. Motor Único de Injeção + Snapshot Antes + Gráfico ao Vivo + Auditoria Final
    async function executeBatchInjection(payloadsToSend, mode, overrideEps = null, auditKeyOverride = undefined) {
        if (!currentMapping || isBusy || payloadsToSend.length === 0) return;

        const targetEps = Number(overrideEps) || Number(elEps.value) || 5;
        const activeAuditKey = (mode === 'FULL')
            ? (auditKeyOverride !== undefined ? auditKeyOverride : auditState.selectedKey)
            : auditState.auditKey;

        setControlsDisabled(true);
        cancelRequested = false;

        if (mode === 'FULL') {
            failedRecords = [];
            divergentRecords = [];
            auditState.auditKey = activeAuditKey;
            auditState.baselineMap = new Map();
            auditState.evaluatedMap = new Map();
            auditState.hasRun = false;
            auditState.updatedCount = 0;
            auditState.missingCount = 0;
            auditState.unchangedCount = 0;
            renderAuditPanel();
        } else if (mode === 'RETRY_HTTP') {
            failedRecords = [];
        }
        updateRecoveryButtons();

        btnPreview.disabled = true;
        btnStart.disabled = true;
        btnStop.disabled = false;
        elProgressArea.style.display = 'block';
        elProgressFill.style.width = '0%';
        elProgressText.textContent = `Preparando envio (${payloadsToSend.length} pacotes)...`;
        elEtaText.textContent = 'Aguarde...';

        switchBottomTab('chart');

        // Na reinjeção FULL, congela o snapshot exato "Antes" da variável escolhida ANTES do 1º POST
        if (mode === 'FULL' && activeAuditKey && activeAuditKey !== AUDIT_NONE) {
            let minTs = Infinity;
            let maxTs = -Infinity;
            payloadsToSend.forEach(p => {
                if (p.ts < minTs) minTs = p.ts;
                if (p.ts > maxTs) maxTs = p.ts;
            });

            elProgressText.textContent = `Capturando snapshot "Antes" de "${activeAuditKey}"...`;
            try {
                const snapRes = await fetchEntityTelemetryIndependent(
                    'ASSET',
                    currentMapping.assetId,
                    [activeAuditKey],
                    Math.max(0, minTs - 1),
                    maxTs + 1,
                    false
                );
                if (isDestroyed) return;
                auditState.baselineMap = snapRes.perKeyMap[activeAuditKey] || new Map();
                addLog(`Snapshot "Antes" congelado para "${activeAuditKey}": ${auditState.baselineMap.size} leitura(s) encontrada(s) antes da reinjeção.`, 'info');
            } catch (snapErr) {
                addLog(`Aviso: falha ao capturar snapshot "Antes" de "${activeAuditKey}" (${snapErr.message || 'erro'}). Auditoria seguirá com base vazia.`, 'warn');
                auditState.baselineMap = new Map();
            }
        }

        if (cancelRequested || isDestroyed) {
            btnStop.disabled = true;
            setControlsDisabled(false);
            btnPreview.disabled = false;
            updatePreviewCounters();
            elProgressText.textContent = 'Operação cancelada antes do início do envio.';
            elEtaText.textContent = 'Cancelado';
            return;
        }

        if (mode === 'FULL' || !chartState.baselineData) {
            await refreshChartData(true);
        }
        startChartPolling();

        const modeLabels = {
            FULL: 'REINJEÇÃO COMPLETA',
            RETRY_HTTP: 'REENVIO DE FALHAS HTTP',
            RETRY_AUDIT: 'REENVIO DE DIVERGENTES (AUDITORIA)'
        };
        const modeLabel = modeLabels[mode] || 'REINJEÇÃO';

        addLog(
            `--- Iniciando ${modeLabel} [is_replay: true]: Originador DEVICE (${currentMapping.deviceName} / Token: ${currentMapping.deviceToken}) -> Sensor ${currentMapping.assetName} (${payloadsToSend.length} pacotes a ${targetEps} req/s) ---`,
            'head'
        );

        const postUrl = `/api/v1/${encodeURIComponent(currentMapping.deviceToken)}/telemetry`;
        const minCycleMs = 1000 / targetEps;
        const startTime = Date.now();
        let successCount = 0;
        let errorCount = 0;
        const sentPayloads = [];
        const newHttpFailures = [];

        for (let i = 0; i < payloadsToSend.length; i++) {
            if (cancelRequested || isDestroyed) {
                addLog(`Operação interrompida pelo usuário no pacote ${i} de ${payloadsToSend.length}.`, 'warn');
                break;
            }

            const cycleStart = Date.now();
            const pkt = payloadsToSend[i];
            const payloadToPost = {
                ts: pkt.ts,
                values: {
                    ...pkt.values,
                    is_replay: true
                }
            };
            chartState.replayCursorTs = pkt.ts;

            let sentOk = false;
            let lastErrMsg = '';

            for (let attempt = 0; attempt < 3; attempt++) {
                if (cancelRequested || isDestroyed) break;
                try {
                    await apiPost(postUrl, payloadToPost);
                    sentOk = true;
                    break;
                } catch (postErr) {
                    const status = postErr && postErr.status ? `HTTP_${postErr.status}` : 'TIMEOUT_OU_REDE';
                    lastErrMsg = status;
                    if (attempt < 2 && !cancelRequested && !isDestroyed) {
                        await sleep(2000);
                    }
                }
            }

            if (sentOk) {
                successCount++;
                sentPayloads.push(pkt);
            } else if (cancelRequested || isDestroyed) {
                addLog(`Operação interrompida pelo usuário no pacote ${i + 1} de ${payloadsToSend.length}.`, 'warn');
                break;
            } else {
                errorCount++;
                newHttpFailures.push({ payload: payloadToPost, errorMsg: lastErrMsg });
                addLog(`Falha HTTP ao reinjetar ts=${pkt.ts} (${formatDateTimeBR(pkt.ts)}): ${lastErrMsg}`, 'err');
            }

            const done = i + 1;
            const pct = ((done / payloadsToSend.length) * 100).toFixed(1);
            const elapsedSec = (Date.now() - startTime) / 1000;
            const speed = done / (elapsedSec || 1);
            const etaSec = (payloadsToSend.length - done) / (speed || 1);

            elProgressFill.style.width = `${pct}%`;
            elProgressText.textContent = `${done} / ${payloadsToSend.length} pacotes (${pct}%)`;
            elEtaText.textContent = `ETA: ${formatEta(etaSec)}`;

            const cycleElapsed = Date.now() - cycleStart;
            if (cycleElapsed < minCycleMs && !cancelRequested && !isDestroyed) {
                await sleep(minCycleMs - cycleElapsed);
            }
        }

        chartState.replayCursorTs = null;
        btnStop.disabled = true;
        stopChartPolling();

        if (isDestroyed) return;

        // Consolida falhas HTTP
        if (mode === 'RETRY_AUDIT') {
            const existingMap = new Map(failedRecords.map(r => [r.payload.ts, r]));
            newHttpFailures.forEach(r => existingMap.set(r.payload.ts, r));
            failedRecords = Array.from(existingMap.values()).sort((a, b) => a.payload.ts - b.payload.ts);
        } else {
            failedRecords = newHttpFailures;
        }

        // Auditoria Pós-Reinjeção (Antes × Depois na variável escolhida)
        if (sentPayloads.length > 0 && !isDestroyed) {
            elProgressText.textContent = 'Aguardando Rule Chain gravar leituras finais (2,5s)...';
            elEtaText.textContent = activeAuditKey && activeAuditKey !== AUDIT_NONE ? `Auditando ${activeAuditKey}` : 'Atualizando gráfico';
            await sleep(2500);

            if (isDestroyed) return;
            await refreshChartData(false);

            if (activeAuditKey && activeAuditKey !== AUDIT_NONE) {
                elProgressText.textContent = `Auditando ${sentPayloads.length} pacote(s) em "${activeAuditKey}"...`;
                try {
                    let auditRes = await evaluatePayloadsAgainstAsset(sentPayloads, activeAuditKey);
                    const includeUnchanged = elChkUnchangedFail.checked;
                    const countPending = (list) => list.filter(r => r.status === 'AUSENTE' || (includeUnchanged && r.status === 'INALTERADO')).length;

                    if (!isDestroyed && countPending(auditRes.results) > 0) {
                        elProgressText.textContent = `Aguardando estabilização final da Rule Chain (${countPending(auditRes.results)} pendente(s))...`;
                        await sleep(2000);
                        if (!isDestroyed) {
                            auditRes = await evaluatePayloadsAgainstAsset(sentPayloads, activeAuditKey);
                            await refreshChartData(false);
                        }
                    }

                    if (isDestroyed) return;

                    auditRes.results.forEach(r => auditState.evaluatedMap.set(r.ts, r));
                    auditState.hasRun = true;
                    auditState.assetFoundTotal = auditRes.assetFoundTotal;
                    auditState.lastEpsUsed = targetEps;
                    syncAuditDerivedState();

                    if (divergentRecords.length === 0) {
                        addLog(
                            `Auditoria "${activeAuditKey}" aprovada: ${auditState.updatedCount}/${auditState.evaluatedMap.size} leitura(s) atualizada(s), 0 pendente(s).`,
                            'ok'
                        );
                    } else {
                        addLog(
                            `Auditoria "${activeAuditKey}" detectou ${divergentRecords.length} pendência(s) (${auditState.missingCount} ausente(s), ${auditState.unchangedCount} inalterado(s)). Use "Reenviar Divergentes" em velocidade mais segura.`,
                            'warn'
                        );
                        switchBottomTab('audit');
                    }
                } catch (auditErr) {
                    addLog(`Não foi possível concluir a auditoria de "${activeAuditKey}": ${auditErr.message || JSON.stringify(auditErr)}`, 'err');
                }
            }
        }

        if (isDestroyed) return;

        const auditStatusLabel = (auditState.hasRun && activeAuditKey && activeAuditKey !== AUDIT_NONE)
            ? (divergentRecords.length === 0 ? ` | Auditoria (${activeAuditKey}): OK` : ` | Auditoria (${activeAuditKey}): ${divergentRecords.length} pendente(s)`)
            : '';
        elProgressText.textContent = `Concluído: ${successCount} enviado(s) | ${errorCount} falha(s) HTTP${auditStatusLabel}`;
        elEtaText.textContent = 'Finalizado';

        if (failedRecords.length > 0) {
            addLog(
                `${failedRecords.length} pacote(s) falharam com erro HTTP após 3 tentativas. Clique em "Reenviar Falhas HTTP" ou baixe o CSV.`,
                'warn'
            );
        }

        addLog(
            `${modeLabel} finalizado! Sucessos HTTP: ${successCount} | Falhas HTTP: ${errorCount} | Pendentes Auditoria: ${divergentRecords.length}`,
            (errorCount === 0 && divergentRecords.length === 0) ? 'ok' : 'warn'
        );

        setControlsDisabled(false);
        btnPreview.disabled = false;
        updatePreviewCounters();
        updateRecoveryButtons();
    }

    // Exportações CSV
    function exportFailedDlqCsv() {
        if (!failedRecords.length || !currentMapping) return;
        const lines = ['PAYLOAD_JSON;MOTIVO_ERRO'];
        failedRecords.forEach(item => {
            lines.push(`${sanitizeCsvCell(JSON.stringify(item.payload))};${sanitizeCsvCell(item.errorMsg)}`);
        });
        const filename = `${currentMapping.deviceName}_${currentMapping.assetName}_FALHAS_HTTP.csv`;
        downloadCsvFile(filename, lines.join('\n'));
        addLog(`Arquivo de falhas HTTP "${filename}" baixado com sucesso.`, 'ok');
    }

    function exportAuditCsv() {
        if (!divergentRecords.length || !currentMapping) return;
        const keyName = auditState.auditKey || 'variavel';
        const lines = [`Data/Hora;Timestamp (ms);Variavel Auditada;Status;Valor Antes;Valor Depois;Diagnostico`];
        divergentRecords.forEach(item => {
            const cols = [
                item.dateStr,
                item.ts,
                keyName,
                item.status,
                formatAuditVal(item.valBefore, item.hadBefore),
                formatAuditVal(item.valAfter, item.hasAfter),
                item.reason
            ];
            lines.push(cols.map(sanitizeCsvCell).join(';'));
        });
        const filename = `${currentMapping.deviceName}_${currentMapping.assetName}_AUDITORIA_${keyName}.csv`;
        downloadCsvFile(filename, lines.join('\n'));
        addLog(`Relatório de auditoria "${filename}" baixado com sucesso.`, 'ok');
    }

    function exportDiscardedCsv() {
        if (!previewState.discardedItems.length || !currentMapping) return;
        const [k1, k2] = currentMapping.keys;
        const lines = [`Data/Hora;Timestamp (ms);Canal;Colunas Afetadas;Valor Primario (${k1});Valor Secundario (${k2});Incluido Manualmente;Motivo do Descarte`];
        previewState.discardedItems.forEach(d => {
            const cols = [d.dateStr, d.ts, `Canal ${currentMapping.channel}`, `${k1} / ${k2}`, d.rawD1, d.rawD2, d.forceInclude ? 'SIM' : 'NAO', d.reason];
            lines.push(cols.map(sanitizeCsvCell).join(';'));
        });
        const filename = `${currentMapping.deviceName}_${currentMapping.assetName}_DESCARTADOS.csv`;
        downloadCsvFile(filename, lines.join('\n'));
        addLog(`Relatório de descartes "${filename}" baixado com sucesso.`, 'ok');
    }

    // Eventos da Interface
    elTypeSelect.addEventListener('change', renderAssetDropdown);
    elSearchInput.addEventListener('input', renderAssetDropdown);
    elAssetSelect.addEventListener('change', onAssetSelected);

    const onDateChanged = () => {
        resetPreviewState();
        resetAuditRunOnly();
        chartState.baselineData = null;
        if (currentMapping && chartState.selectedKeys.length > 0) {
            refreshChartData(false);
        }
    };
    elStartDate.addEventListener('change', onDateChanged);
    elEndDate.addEventListener('change', onDateChanged);

    elQualityFilter.addEventListener('change', () => {
        updateFilterHintStyle();
        resetPreviewState();
        resetAuditRunOnly();
    });

    elAuditKeySelect.addEventListener('change', () => {
        if (isBusy) return;
        auditState.selectedKey = elAuditKeySelect.value || AUDIT_NONE;
        resetAuditRunOnly();
    });

    elChkUnchangedFail.addEventListener('change', () => {
        if (auditState.hasRun) {
            syncAuditDerivedState();
        }
    });

    elChkAllDisc.addEventListener('change', () => {
        if (isBusy) return;
        const checkState = elChkAllDisc.checked;
        const rows = elDiscardTbody.querySelectorAll('tr');

        previewState.discardedItems.forEach((d, idx) => {
            if (!d.canRecover) return;
            d.forceInclude = checkState;
            const tr = rows[idx];
            if (tr) {
                const chk = tr.querySelector('input[type="checkbox"]');
                if (chk) chk.checked = checkState;
                tr.className = checkState ? 'ts-row-included' : '';
            }
        });
        updatePreviewCounters();
    });

    // Eventos das Abas, Gráfico e Auditoria
    btnTabChart.addEventListener('click', () => switchBottomTab('chart'));
    btnTabAudit.addEventListener('click', () => switchBottomTab('audit'));
    btnTabTerminal.addEventListener('click', () => switchBottomTab('terminal'));
    btnExpandChart.addEventListener('click', () => setMonitorFullscreen(!isMonitorFullscreen));
    btnExpandAudit.addEventListener('click', () => setMonitorFullscreen(!isMonitorFullscreen));
    if (btnExpandTerm) {
        btnExpandTerm.addEventListener('click', () => setMonitorFullscreen(!isMonitorFullscreen));
    }
    btnRefreshChart.addEventListener('click', () => refreshChartData(false));

    btnAuditRecheck.addEventListener('click', runManualAuditRecheck);
    btnRetryAudit.addEventListener('click', requestRetryDivergentOnly);
    btnAuditRetry.addEventListener('click', requestRetryDivergentOnly);
    btnAuditExport.addEventListener('click', exportAuditCsv);

    elChkBaseline.addEventListener('change', () => {
        renderChartLegend();
        renderLiveChart();
    });

    elChkIndepScale.addEventListener('change', () => {
        renderChartLegend();
        renderLiveChart();
    });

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

    btnPreview.addEventListener('click', runPreviewAnalysis);
    btnStart.addEventListener('click', requestStartReprocessing);
    btnReset.addEventListener('click', resetOperationOnly);
    btnRetryDlq.addEventListener('click', requestRetryFailedOnly);
    btnDlq.addEventListener('click', exportFailedDlqCsv);
    btnExportDisc.addEventListener('click', exportDiscardedCsv);

    btnModalCancel.addEventListener('click', closeConfirmationModal);
    btnModalConfirm.addEventListener('click', () => {
        const action = pendingConfirmAction;
        closeConfirmationModal();
        if (typeof action === 'function') action();
    });

    btnStop.addEventListener('click', () => {
        if (isBusy) {
            cancelRequested = true;
            btnStop.disabled = true;
            addLog('Sinal de parada enviado. Aguardando conclusão da operação atual...', 'warn');
        }
    });

    btnClear.addEventListener('click', () => {
        elTerminal.innerHTML = '';
    });

    // Inicialização
    updateFilterHintStyle();
    initDefaultDates();
    renderAuditPanel();
    renderLiveChart();
    loadAssets();
};
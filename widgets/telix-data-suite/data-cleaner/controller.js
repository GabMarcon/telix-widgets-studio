self.onInit = function() {
    const $el = self.ctx.$container[0];
    const http = self.ctx.http;

    // Biblioteca Interna de Ícones Vetoriais SVG (Zero Emojis)
    const ICONS = {
        alert: '<svg class="ts-svg" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        calendar: '<svg class="ts-svg" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
        sync: '<svg class="ts-svg" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
        lock: '<svg class="ts-svg" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
        link: '<svg class="ts-svg" viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
        cpu: '<svg class="ts-svg" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>',
        sensor: '<svg class="ts-svg" viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
        arrowRight: '<svg class="ts-svg" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
        check: '<svg class="ts-svg" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        error: '<svg class="ts-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        info: '<svg class="ts-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
        search: '<svg class="ts-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
        trash: '<svg class="ts-svg" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
        clock: '<svg class="ts-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
        expand: '<svg class="ts-svg" viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
        collapse: '<svg class="ts-svg" viewBox="0 0 24 24"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
        auditXl: '<svg class="ts-svg ts-svg-xl" viewBox="0 0 24 24"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>'
    };

    const SERIES_COLORS = ['#0073bd', '#16a34a', '#d97706', '#9333ea', '#e11d48', '#0891b2', '#4f46e5', '#65a30d'];

    // Referências de UI Principais
    const elCard = $el.querySelector('.ts-widget-card');
    const elKindSelect = $el.querySelector('#ts-entity-kind');
    const elTypeSelect = $el.querySelector('#ts-entity-type');
    const elSearchInput = $el.querySelector('#ts-entity-search');
    const elEntitySelect = $el.querySelector('#ts-entity-select');
    const elRelationBox = $el.querySelector('#ts-relation-box');

    const elStartDate = $el.querySelector('#ts-start-date');
    const elEndDate = $el.querySelector('#ts-end-date');
    const elDeleteAllHistory = $el.querySelector('#ts-delete-all-history');
    const elAllHistoryBox = $el.querySelector('#ts-all-history-box');
    const elAllHistoryHint = $el.querySelector('#ts-all-history-hint');
    const elRewriteLatest = $el.querySelector('#ts-rewrite-latest');
    const elLatestHint = $el.querySelector('#ts-latest-hint');

    const btnMap = $el.querySelector('#ts-btn-map');
    const btnDelete = $el.querySelector('#ts-btn-delete');
    const elBtnDeleteLabel = $el.querySelector('#ts-btn-delete-label');
    const btnBackup = $el.querySelector('#ts-btn-backup');
    const btnReset = $el.querySelector('#ts-btn-reset');
    const btnRetryPending = $el.querySelector('#ts-btn-retry-pending');
    const elBtnRetryPendingLabel = $el.querySelector('#ts-btn-retry-pending-label');
    const btnClear = $el.querySelector('#ts-btn-clear');

    // Painel de Chaves, Modo Expandido da Tabela e KPIs
    const elPreviewPanel = $el.querySelector('#ts-preview-panel');
    const elKpiTotalKeys = $el.querySelector('#ts-kpi-total-keys');
    const elKpiSelectedKeys = $el.querySelector('#ts-kpi-selected-keys');
    const elKpiPoints = $el.querySelector('#ts-kpi-points');
    const elKpiMode = $el.querySelector('#ts-kpi-mode');

    const elKeysSection = $el.querySelector('#ts-keys-section');
    const elFsToolbar = $el.querySelector('#ts-fs-toolbar');
    const elFsEntityLabel = $el.querySelector('#ts-fs-entity-label');
    const elFsSummaryPill = $el.querySelector('#ts-fs-summary-pill');
    const btnFsBackup = $el.querySelector('#ts-btn-fs-backup');
    const btnFsDelete = $el.querySelector('#ts-btn-fs-delete');
    const elBtnFsDeleteLabel = $el.querySelector('#ts-btn-fs-delete-label');
    const btnFsClose = $el.querySelector('#ts-btn-fs-close');
    const btnExpandTable = $el.querySelector('#ts-btn-expand-table');

    const elKeysTbody = $el.querySelector('#ts-keys-tbody');
    const elChkAllKeys = $el.querySelector('#ts-chk-all-keys');
    const btnSelNonEmpty = $el.querySelector('#ts-btn-sel-nonempty');
    const btnSelAll = $el.querySelector('#ts-btn-sel-all');
    const btnSelNone = $el.querySelector('#ts-btn-sel-none');

    const elProgressArea = $el.querySelector('#ts-progress-area');
    const elProgressText = $el.querySelector('#ts-progress-text');
    const elProgressSub = $el.querySelector('#ts-progress-sub');
    const elProgressFill = $el.querySelector('#ts-progress-bar-fill');

    // Monitoramento: Abas, Gráfico, Auditoria e Terminal
    const elMonitorSection = $el.querySelector('#ts-monitor-section');
    const btnTabChart = $el.querySelector('#ts-tab-chart');
    const btnTabAudit = $el.querySelector('#ts-tab-audit');
    const btnTabTerminal = $el.querySelector('#ts-tab-terminal');
    const elAuditBadge = $el.querySelector('#ts-audit-badge');
    const elTermBadge = $el.querySelector('#ts-term-badge');

    const elChartHeaderActions = $el.querySelector('#ts-chart-header-actions');
    const elAuditHeaderActions = $el.querySelector('#ts-audit-header-actions');
    const elTermHeaderActions = $el.querySelector('#ts-term-header-actions');
    const elPaneChart = $el.querySelector('#ts-pane-chart');
    const elPaneAudit = $el.querySelector('#ts-pane-audit');
    const elPaneTerminal = $el.querySelector('#ts-pane-terminal');
    const elTerminal = $el.querySelector('#ts-terminal');

    const elChkContextMargin = $el.querySelector('#ts-chk-context-margin');
    const elChkBaseline = $el.querySelector('#ts-chk-baseline');
    const elChkIndepScale = $el.querySelector('#ts-chk-indep-scale');
    const btnRefreshChart = $el.querySelector('#ts-btn-refresh-chart');
    const btnExpandChart = $el.querySelector('#ts-btn-expand-chart');
    const btnExpandAudit = $el.querySelector('#ts-btn-expand-audit');
    const btnExpandTerm = $el.querySelector('#ts-btn-expand-term');

    const elChartKeysChips = $el.querySelector('#ts-chart-keys-chips');
    const elChartMeta = $el.querySelector('#ts-chart-meta');
    const elCanvasContainer = $el.querySelector('#ts-canvas-container');
    const elCanvas = $el.querySelector('#ts-live-canvas');
    const elChartEmpty = $el.querySelector('#ts-chart-empty');
    const elChartEmptyText = $el.querySelector('#ts-chart-empty-text');
    const elChartTooltip = $el.querySelector('#ts-chart-tooltip');
    const elChartLegend = $el.querySelector('#ts-chart-legend');

    // Auditoria Pós-Exclusão
    const btnAuditRecheck = $el.querySelector('#ts-btn-audit-recheck');
    const btnAuditRetry = $el.querySelector('#ts-btn-audit-retry');
    const elBtnAuditRetryLabel = $el.querySelector('#ts-btn-audit-retry-label');
    const btnAuditExport = $el.querySelector('#ts-btn-audit-export');
    const elAuditBanner = $el.querySelector('#ts-audit-banner');
    const elAuditTableWrap = $el.querySelector('#ts-audit-table-wrap');
    const elAuditTbody = $el.querySelector('#ts-audit-tbody');
    const elAuditEmpty = $el.querySelector('#ts-audit-empty');
    const elAuditEmptyIcon = $el.querySelector('#ts-audit-empty-icon');
    const elAuditEmptyText = $el.querySelector('#ts-audit-empty-text');

    // Modal de Confirmação
    const elModalOverlay = $el.querySelector('#ts-confirm-overlay');
    const elModalTitle = $el.querySelector('#ts-modal-title');
    const elModalBody = $el.querySelector('#ts-modal-body');
    const btnModalCancel = $el.querySelector('#ts-modal-cancel');
    const btnModalConfirm = $el.querySelector('#ts-modal-confirm');

    // Estado interno
    let allAssets = [];
    let allDevices = [];
    let currentEntity = null;
    let mappedKeys = [];
    let isBusy = false;
    let isDestroyed = false;
    let isTableFullscreen = false;
    let isMonitorFullscreen = false;
    let pendingConfirmAction = null;
    let entitySelectSeq = 0;
    let chartReqSeq = 0;

    // Estado das Abas e Gráfico
    let activeTab = 'chart';
    let unreadAlerts = 0;
    let chartState = {
        availableKeys: [],
        selectedKeys: [],
        colorMap: {},
        baselineData: null,
        currentData: {},
        isAggregated: false,
        lastUpdated: null,
        hoverX: null
    };

    // Estado da Auditoria Pós-Exclusão
    let auditState = {
        hasRun: false,
        isAllHistory: false,
        rewriteLatest: true,
        startTs: null,
        endTs: null,
        records: [],        // [{ key, countBefore, countAfter, latestBefore, latestAfter, status, reason, itemRef }]
        pendingItems: []    // Referências das variáveis que falharam ou deixaram pontos residuais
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
            if (elModalOverlay.style.display === 'flex') {
                closeConfirmationModal();
            } else if (isTableFullscreen) {
                setTableFullscreen(false);
            } else if (isMonitorFullscreen) {
                setMonitorFullscreen(false);
            }
        }
    }
    document.addEventListener('keydown', onKeyDownHandler);

    self.onDestroy = function() {
        isDestroyed = true;
        if (resizeObs) resizeObs.disconnect();
        document.removeEventListener('keydown', onKeyDownHandler);
    };

    // Helpers Gerais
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

    function formatNum(v) {
        if (v === null || v === undefined || !isFinite(v)) return '--';
        const abs = Math.abs(v);
        if (abs >= 10000) return String(Number(v.toFixed(1)));
        if (abs >= 100) return String(Number(v.toFixed(2)));
        if (abs >= 1) return String(Number(v.toFixed(3)));
        return String(Number(v.toFixed(4)));
    }

    function formatDateTimeBR(ts) {
        if (ts === null || ts === undefined || !isFinite(Number(ts))) return '--';
        return new Date(Number(ts)).toLocaleString('pt-BR', {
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

    function formatLatestCell(snap) {
        if (!snap || snap.ts === null || snap.ts === undefined) return '(Sem leitura)';
        const num = toNum(snap.val);
        const vStr = num !== null ? formatNum(num) : String(snap.val);
        return `${vStr} (${formatDateTimeBR(snap.ts)})`;
    }

    function sanitizeCsvCell(val) {
        if (val === undefined || val === null) return '';
        const str = String(val);
        if (str.includes(';') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    }

    function sanitizeFilename(name) {
        return String(name || 'equipamento').replace(/[^a-zA-Z0-9_-]/g, '_');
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

    function sleep(ms) {
        return new Promise(r => setTimeout(r, ms));
    }

    function apiGet(url) {
        return new Promise((resolve, reject) => {
            http.get(url).subscribe({ next: resolve, error: reject });
        });
    }

    function apiDelete(url) {
        return new Promise((resolve, reject) => {
            http.delete(url).subscribe({ next: resolve, error: reject });
        });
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

    // Controle de Abas e Modos Tela Cheia (Tabela e Monitoramento)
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

    function setTableFullscreen(enable) {
        if (enable && isMonitorFullscreen) setMonitorFullscreen(false);
        isTableFullscreen = Boolean(enable);
        if (isTableFullscreen) {
            elKeysSection.classList.add('ts-keys-fullscreen');
            elFsToolbar.style.display = 'flex';
            btnExpandTable.innerHTML = `${ICONS.collapse}<span>Minimizar Tabela</span>`;
            btnExpandTable.title = 'Voltar ao tamanho padrão (Atalho: tecla ESC)';
            elCard.scrollTop = 0;
            elCard.style.overflowY = 'hidden';
        } else {
            elKeysSection.classList.remove('ts-keys-fullscreen');
            elFsToolbar.style.display = 'none';
            btnExpandTable.innerHTML = `${ICONS.expand}<span>Expandir Tabela</span>`;
            btnExpandTable.title = 'Expande a tabela em tela cheia dentro do widget para visualizar todas as variáveis com conforto.';
            elCard.style.overflowY = 'auto';
        }
    }

    function setMonitorFullscreen(enable) {
        if (enable && isTableFullscreen) setTableFullscreen(false);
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
        btnExpandTerm.innerHTML = btnHtml;

        if (activeTab === 'chart') {
            requestAnimationFrame(() => renderLiveChart());
        }
    }

    // Sistema Anti-Corte Dinâmico para todos os balões de ajuda (?)
    function setupSmartTooltips() {
        const helpIcons = $el.querySelectorAll('.ts-help');
        helpIcons.forEach(icon => {
            icon.addEventListener('mouseenter', () => {
                if (!elCard) return;
                const cardRect = elCard.getBoundingClientRect();
                const iconRect = icon.getBoundingClientRect();
                const tooltipHalfWidth = 145;

                icon.classList.remove('ts-help-left', 'ts-help-right', 'ts-help-up');

                if ((iconRect.left - cardRect.left) < tooltipHalfWidth) {
                    icon.classList.add('ts-help-right');
                } else if ((cardRect.right - iconRect.right) < tooltipHalfWidth) {
                    icon.classList.add('ts-help-left');
                }

                if ((cardRect.bottom - iconRect.bottom) < 150) {
                    icon.classList.add('ts-help-up');
                }
            });
        });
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

    function setControlsDisabled(disabled) {
        isBusy = disabled;
        elKindSelect.disabled = disabled;
        elTypeSelect.disabled = disabled;
        elSearchInput.disabled = disabled;
        elEntitySelect.disabled = disabled;
        elDeleteAllHistory.disabled = disabled;
        elRewriteLatest.disabled = disabled;
        elStartDate.disabled = disabled || elDeleteAllHistory.checked;
        elEndDate.disabled = disabled || elDeleteAllHistory.checked;
        btnReset.disabled = disabled;
        btnBackup.disabled = disabled;
        if (btnFsBackup) btnFsBackup.disabled = disabled;

        const anyWithData = mappedKeys.some(k => k.hasData);
        if (elChkAllKeys) elChkAllKeys.disabled = disabled || !anyWithData;

        const rowChks = elKeysTbody.querySelectorAll('input[type="checkbox"]');
        rowChks.forEach((c, idx) => {
            const item = mappedKeys[idx];
            c.disabled = disabled || !(item && item.hasData);
        });

        updateAuditButtons();
    }

    function updateScopeAndLatestHints() {
        const isAll = elDeleteAllHistory.checked;
        elStartDate.disabled = isBusy || isAll;
        elEndDate.disabled = isBusy || isAll;

        if (isAll) {
            elAllHistoryBox.className = 'ts-filter-box ts-filter-box-danger';
            elAllHistoryHint.className = 'ts-filter-hint ts-hint-danger';
            elAllHistoryHint.innerHTML = `${ICONS.alert}<span>ATENÇÃO: Apagará 100% do histórico das variáveis marcadas!</span>`;
        } else {
            elAllHistoryBox.className = 'ts-filter-box';
            elAllHistoryHint.className = 'ts-filter-hint ts-hint-period';
            elAllHistoryHint.innerHTML = `${ICONS.calendar}<span>Por Período: Apaga apenas dentro das datas escolhidas.</span>`;
        }

        if (elRewriteLatest.checked) {
            elLatestHint.className = 'ts-filter-hint ts-hint-active';
            elLatestHint.innerHTML = `${ICONS.sync}<span>Automático: Painéis mostrarão a leitura válida anterior.</span>`;
        } else {
            elLatestHint.className = 'ts-filter-hint ts-hint-inactive';
            elLatestHint.innerHTML = `${ICONS.alert}<span>Desativado: O cartão de última leitura não será recalculado.</span>`;
        }
    }

    function resetAuditState() {
        auditState = {
            hasRun: false,
            isAllHistory: false,
            rewriteLatest: true,
            startTs: null,
            endTs: null,
            records: [],
            pendingItems: []
        };
        renderAuditPanel();
        updateAuditButtons();
    }

    function resetChartState(clearKeys = true) {
        chartReqSeq++;
        if (clearKeys) {
            chartState.availableKeys = [];
            chartState.selectedKeys = [];
            chartState.colorMap = {};
            elChartKeysChips.innerHTML = '<span class="ts-chips-placeholder">Selecione um equipamento acima para carregar as variáveis.</span>';
        }
        chartState.baselineData = null;
        chartState.currentData = {};
        chartState.isAggregated = false;
        chartState.lastUpdated = null;
        chartState.hoverX = null;
        elChartMeta.textContent = '';
        elChartTooltip.style.display = 'none';
        renderChartLegend();
        renderLiveChart();
    }

    function resetMappedState() {
        if (isTableFullscreen) setTableFullscreen(false);
        mappedKeys = [];
        elPreviewPanel.style.display = 'none';
        elKeysTbody.innerHTML = '';
        btnDelete.disabled = true;
        elBtnDeleteLabel.textContent = '2. Confirmar e Excluir (0 variáveis)';
        btnBackup.style.display = 'none';
        if (btnFsDelete) btnFsDelete.disabled = true;
        if (btnFsBackup) btnFsBackup.style.display = 'none';
    }

    function resetOperationOnly() {
        if (isBusy) return;
        if (isTableFullscreen) setTableFullscreen(false);
        if (isMonitorFullscreen) setMonitorFullscreen(false);
        entitySelectSeq++;
        currentEntity = null;
        resetMappedState();
        resetAuditState();
        resetChartState(true);

        elKindSelect.value = 'ASSET';
        elSearchInput.value = '';
        elDeleteAllHistory.checked = false;
        elRewriteLatest.checked = true;
        updateScopeAndLatestHints();
        initDefaultDates();

        elProgressArea.style.display = 'none';
        elProgressFill.style.width = '0%';

        populateTypeDropdown();
        renderEntityDropdown();
        addLog('Consulta resetada. Pronto para selecionar um equipamento.', 'info');
    }

    function updateAuditButtons() {
        const hasRun = auditState.hasRun && auditState.records.length > 0;
        btnAuditRecheck.style.display = (hasRun && !isBusy) ? 'inline-flex' : 'none';
        btnAuditExport.style.display = (hasRun && !isBusy) ? 'inline-flex' : 'none';

        const pendingCount = auditState.pendingItems.length;
        if (pendingCount > 0 && !isBusy) {
            btnRetryPending.style.display = 'inline-flex';
            elBtnRetryPendingLabel.textContent = `Re-executar Pendentes (${pendingCount})`;
            btnAuditRetry.style.display = 'inline-flex';
            elBtnAuditRetryLabel.textContent = `Re-executar Pendentes (${pendingCount})`;
        } else {
            btnRetryPending.style.display = 'none';
            btnAuditRetry.style.display = 'none';
        }
    }

    // =========================================================================
    // MOTOR DO GRÁFICO DE INSPEÇÃO (CANVAS HIDPI + ZONA DE EXCLUSÃO + BASELINE)
    // =========================================================================
    async function loadEntityTimeseriesKeysForChart(entityType, entityId, seq) {
        resetChartState(true);
        resetAuditState();
        elChartKeysChips.innerHTML = '<span class="ts-chips-placeholder">Carregando variáveis do equipamento...</span>';

        try {
            const rawKeys = await apiGet(`/api/plugins/telemetry/${entityType}/${entityId}/keys/timeseries`);
            if (isDestroyed || seq !== entitySelectSeq || !currentEntity || currentEntity.id !== entityId) return;

            const keys = Array.isArray(rawKeys) ? rawKeys.sort() : [];
            chartState.availableKeys = keys;
            chartState.colorMap = {};
            keys.forEach((k, idx) => {
                chartState.colorMap[k] = SERIES_COLORS[idx % SERIES_COLORS.length];
            });

            if (keys.length === 0) {
                elChartKeysChips.innerHTML = '<span class="ts-chips-placeholder">Nenhuma variável encontrada neste equipamento.</span>';
                renderLiveChart();
                return;
            }

            const preferredKey = keys.find(k => !/^dado[12]$/i.test(k)) || keys[0];
            chartState.selectedKeys = [preferredKey];
            renderKeyChips();
            await refreshChartData(false);
        } catch (err) {
            if (seq !== entitySelectSeq) return;
            elChartKeysChips.innerHTML = '<span class="ts-chips-placeholder">Não foi possível listar as variáveis do equipamento.</span>';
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
            btn.title = isActive ? `Clique para ocultar "${k}" do gráfico` : `Clique para plotar "${k}" no gráfico`;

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

    function getChartQueryWindow() {
        const isAllHistory = elDeleteAllHistory.checked;
        const startTs = new Date(elStartDate.value).getTime();
        const endTs = new Date(elEndDate.value).getTime();

        if (!isAllHistory && isFinite(startTs) && isFinite(endTs) && startTs < endTs) {
            const span = endTs - startTs;
            const pad = elChkContextMargin.checked ? Math.max(60000, Math.floor(span * 0.2)) : 0;
            return {
                queryStart: Math.max(0, startTs - pad),
                queryEnd: endTs + pad,
                delStart: startTs,
                delEnd: endTs,
                isAllHistory: false
            };
        }

        // Fallback caso Datas estejam inválidas ou no Modo Histórico Completo
        const now = Date.now();
        const fallbackStart = (isFinite(startTs) && isFinite(endTs) && startTs < endTs)
            ? startTs
            : (now - 30 * 24 * 60 * 60 * 1000);
        const fallbackEnd = (isFinite(startTs) && isFinite(endTs) && startTs < endTs)
            ? endTs
            : now;

        return {
            queryStart: fallbackStart,
            queryEnd: fallbackEnd,
            delStart: fallbackStart,
            delEnd: fallbackEnd,
            isAllHistory: true
        };
    }

    async function fetchEntityChartSeries(entityType, entityId, keys, startTs, endTs) {
        if (!keys.length || isNaN(startTs) || isNaN(endTs) || startTs >= endTs) {
            return { data: {}, isAggregated: false };
        }

        const RAW_LIMIT = 1500;
        const keysEnc = keys.map(encodeURIComponent).join(',');
        const urlRaw = `/api/plugins/telemetry/${entityType}/${entityId}/values/timeseries?keys=${keysEnc}&startTs=${startTs}&endTs=${endTs}&agg=NONE&limit=${RAW_LIMIT}&orderBy=ASC`;

        let raw = await apiGet(urlRaw);
        let aggregatedUsed = false;

        const anyHitRawLimit = keys.some(k => raw && Array.isArray(raw[k]) && raw[k].length >= RAW_LIMIT);
        if (anyHitRawLimit) {
            const spanMs = endTs - startTs;
            const interval = Math.max(1000, Math.floor(spanMs / 400));
            try {
                const urlAgg = `/api/plugins/telemetry/${entityType}/${entityId}/values/timeseries?keys=${keysEnc}&startTs=${startTs}&endTs=${endTs}&interval=${interval}&agg=AVG&limit=1000&orderBy=ASC`;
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
        if (!currentEntity || isDestroyed) return null;
        const keys = chartState.selectedKeys.slice();
        if (keys.length === 0) {
            chartState.currentData = {};
            renderChartLegend();
            renderLiveChart();
            return null;
        }

        const win = getChartQueryWindow();
        const reqSeq = ++chartReqSeq;
        const targetId = currentEntity.id;
        const targetType = currentEntity.entityType;

        try {
            const { data, isAggregated } = await fetchEntityChartSeries(targetType, targetId, keys, win.queryStart, win.queryEnd);
            if (reqSeq !== chartReqSeq || isDestroyed || !currentEntity || currentEntity.id !== targetId) {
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
            if (reqSeq === chartReqSeq) elChartMeta.textContent = 'Erro ao atualizar gráfico';
            return null;
        }
    }

    function renderChartLegend() {
        const keys = chartState.selectedKeys;
        if (!currentEntity || keys.length === 0) {
            elChartLegend.innerHTML = '<span>Nenhuma variável selecionada no gráfico.</span>';
            return;
        }

        const itemsHtml = keys.map(k => {
            const color = chartState.colorMap[k] || SERIES_COLORS[0];
            return `<span class="ts-legend-item"><span class="ts-legend-line" style="background:${color};"></span><span>${escapeHtml(k)} (Atual)</span></span>`;
        }).join('');

        const zoneHtml = `<span class="ts-legend-item" style="color:#b91c1c;"><span class="ts-legend-zone"></span><span>Zona de Exclusão</span></span>`;

        const baselineHtml = (chartState.baselineData && elChkBaseline.checked)
            ? `<span class="ts-legend-item" style="color:#64748b;"><span class="ts-legend-dashed"></span><span>Antes da exclusão (Removido)</span></span>`
            : '';

        const scaleHint = (elChkIndepScale.checked && keys.length > 1)
            ? '<span style="color:#0073bd; font-weight:600;">Eixo Y normalizado (0%–100%)</span>'
            : '<span>Passe o mouse sobre o gráfico para inspecionar as leituras</span>';

        elChartLegend.innerHTML = `<div class="ts-legend-items">${itemsHtml}${zoneHtml}${baselineHtml}</div><div>${scaleHint}</div>`;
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

        if (!currentEntity) {
            elChartEmpty.style.display = 'flex';
            elChartEmptyText.textContent = 'Selecione um Sensor ou Datalogger para inspecionar a série temporal e a Zona de Exclusão.';
            return;
        }

        const keys = chartState.selectedKeys;
        if (keys.length === 0) {
            elChartEmpty.style.display = 'flex';
            elChartEmptyText.textContent = 'Clique em uma ou mais variáveis acima (ou marque na tabela) para plotar o gráfico.';
            return;
        }

        const showBase = Boolean(chartState.baselineData && elChkBaseline.checked);
        const useIndep = Boolean(elChkIndepScale.checked && keys.length > 1);
        const win = getChartQueryWindow();

        let hasAnyPoint = false;
        let minTs = win.queryStart;
        let maxTs = win.queryEnd;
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
            elChartEmptyText.textContent = 'Nenhuma leitura encontrada nesta janela para as variáveis selecionadas.';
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
            ? { top: 16, right: 14, bottom: 22, left: 50 }
            : { top: 20, right: 18, bottom: 28, left: 58 };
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

        // 1. Sombreado da Zona de Exclusão
        const zStartX = Math.max(pad.left, Math.min(pad.left + plotW, xOf(win.delStart)));
        const zEndX = Math.max(pad.left, Math.min(pad.left + plotW, xOf(win.delEnd)));
        if (zEndX > zStartX) {
            ctx.save();
            ctx.fillStyle = 'rgba(220, 38, 38, 0.075)';
            ctx.fillRect(zStartX, pad.top, zEndX - zStartX, plotH);

            ctx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(zStartX, pad.top);
            ctx.lineTo(zStartX, pad.top + plotH);
            ctx.moveTo(zEndX, pad.top);
            ctx.lineTo(zEndX, pad.top + plotH);
            ctx.stroke();

            // Etiqueta no topo da Zona de Exclusão
            const tagText = win.isAllHistory ? 'ZONA DE EXCLUSÃO: HISTÓRICO TOTAL' : 'ZONA DE EXCLUSÃO';
            ctx.setLineDash([]);
            ctx.font = 'bold 9px Roboto, sans-serif';
            const tagW = Math.min(zEndX - zStartX, ctx.measureText(tagText).width + 12);
            if (tagW > 55) {
                const tagX = zStartX + ((zEndX - zStartX) - tagW) / 2;
                ctx.fillStyle = 'rgba(220, 38, 38, 0.85)';
                ctx.fillRect(tagX, 2, tagW, 12);
                ctx.fillStyle = '#ffffff';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(tagText, tagX + tagW / 2, 8);
            }
            ctx.restore();
        }

        // 2. Grade horizontal e eixo Y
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

        // 3. Grade vertical e eixo X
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

        // 4. Curvas Baseline ("Antes da Exclusão" - tracejadas)
        if (showBase) {
            keys.forEach(k => {
                const arr = (chartState.baselineData && chartState.baselineData[k]) ? chartState.baselineData[k] : [];
                if (arr.length === 0) return;
                const color = keys.length === 1 ? '#94a3b8' : (chartState.colorMap[k] || '#94a3b8');

                ctx.save();
                ctx.strokeStyle = color;
                ctx.globalAlpha = keys.length === 1 ? 0.85 : 0.45;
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

        // 5. Curvas Atuais (sólidas)
        keys.forEach(k => {
            const arr = chartState.currentData[k] || [];
            if (arr.length === 0) return;
            const color = chartState.colorMap[k] || SERIES_COLORS[0];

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

        // 6. Crosshair e Tooltip Interativo
        if (chartState.hoverX !== null && chartState.hoverX >= pad.left && chartState.hoverX <= pad.left + plotW) {
            const hoverTs = minTs + ((chartState.hoverX - pad.left) / plotW) * spanMs;

            let snapTs = hoverTs;
            let minDist = Infinity;
            keys.forEach(k => {
                const curPt = findNearestPoint(chartState.currentData[k], hoverTs);
                const basePt = (showBase && chartState.baselineData) ? findNearestPoint(chartState.baselineData[k], hoverTs) : null;
                [curPt, basePt].forEach(pt => {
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

            const matchTolMs = chartState.isAggregated ? Math.max(2000, Math.floor(spanMs / 250)) : 1000;
            const inPurgeZone = win.isAllHistory || (snapTs >= win.delStart && snapTs <= win.delEnd);

            let ttRows = '';
            keys.forEach(k => {
                const color = chartState.colorMap[k] || SERIES_COLORS[0];
                const curCand = findNearestPoint(chartState.currentData[k], snapTs);
                const curPt = (curCand && Math.abs(curCand.ts - snapTs) <= matchTolMs) ? curCand : null;

                let basePt = null;
                if (showBase && chartState.baselineData && chartState.baselineData[k]) {
                    const bCand = findNearestPoint(chartState.baselineData[k], snapTs);
                    if (bCand && Math.abs(bCand.ts - snapTs) <= matchTolMs) basePt = bCand;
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

                let valHtml = curPt ? `<b>${formatNum(curPt.val)}</b>` : '<span style="color:#94a3b8;">(vazio)</span>';
                if (basePt && !curPt) {
                    valHtml += `<span class="ts-tt-sub">[Removido: ${formatNum(basePt.val)}]</span>`;
                } else if (basePt && curPt) {
                    valHtml += `<span style="color:#94a3b8; font-size:10px; margin-left:4px;">(Antes: ${formatNum(basePt.val)})</span>`;
                }

                ttRows += `<div class="ts-tt-row"><span class="ts-tt-key"><span class="ts-chip-dot" style="background:${color};"></span>${escapeHtml(k)}</span><span class="ts-tt-vals">${valHtml}</span></div>`;
            });

            const zoneBadge = inPurgeZone ? '<span class="ts-tt-zone-tag">ALVO EXCLUSÃO</span>' : '';
            elChartTooltip.innerHTML = `<div class="ts-tt-time"><span>${formatDateTimeBR(snapTs)}</span>${zoneBadge}</div>${ttRows}`;
            elChartTooltip.style.display = 'block';

            const ttW = elChartTooltip.offsetWidth || 210;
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
    // MOTOR DE AUDITORIA PÓS-EXCLUSÃO (CONTAGEM ANTES×DEPOIS + ÚLTIMA LEITURA)
    // =========================================================================
    async function fetchLatestPointersMap(entityType, entityId, keys) {
        const map = {};
        if (!keys || keys.length === 0) return map;
        try {
            const url = `/api/plugins/telemetry/${entityType}/${entityId}/values/timeseries?keys=${keys.map(encodeURIComponent).join(',')}`;
            const res = (await apiGet(url)) || {};
            keys.forEach(k => {
                const arr = res[k] || [];
                if (arr.length > 0) {
                    map[k] = { ts: Number(arr[0].ts), val: arr[0].value };
                } else {
                    map[k] = null;
                }
            });
        } catch (e) {
            keys.forEach(k => { map[k] = null; });
        }
        return map;
    }

    async function countRemainingPointsForKey(entityType, entityId, key, isAllHistory, startTs, endTs) {
        if (isAllHistory) {
            const nowTs = Date.now();
            const url = `/api/plugins/telemetry/${entityType}/${entityId}/values/timeseries?keys=${encodeURIComponent(key)}&startTs=0&endTs=${nowTs}&limit=1&agg=NONE&orderBy=DESC`;
            const res = await apiGet(url);
            const arr = (res && Array.isArray(res[key])) ? res[key] : [];
            return { count: arr.length, limitReached: false };
        } else {
            const { points, limitReached } = await fetchPointsForPeriod(entityType, entityId, key, startTs, endTs);
            return { count: points.length, limitReached };
        }
    }

    function renderAuditPanel() {
        elAuditTbody.innerHTML = '';

        if (!auditState.hasRun || auditState.records.length === 0) {
            elAuditBadge.style.display = 'none';
            elAuditBanner.style.display = 'none';
            elAuditTableWrap.style.display = 'none';
            elAuditEmpty.style.display = 'flex';
            elAuditEmptyIcon.innerHTML = ICONS.auditXl;
            elAuditEmptyText.textContent = 'Antes de excluir, o widget congela a contagem e o valor da Última Leitura de cada variável. Após a limpeza, comprova aqui que os registros zeraram e mostra para qual valor o painel do equipamento voltou.';
            return;
        }

        elAuditEmpty.style.display = 'none';
        elAuditTableWrap.style.display = 'block';

        const totalVars = auditState.records.length;
        const cleanedVars = auditState.records.filter(r => r.status === 'EXPURGADO').length;
        const residualVars = auditState.records.filter(r => r.status === 'RESIDUAL').length;
        const errorVars = auditState.records.filter(r => r.status === 'FALHA_HTTP').length;
        const pendingTotal = residualVars + errorVars;

        if (pendingTotal === 0) {
            elAuditBadge.style.display = 'inline-block';
            elAuditBadge.className = 'ts-audit-badge ts-audit-badge-ok';
            elAuditBadge.textContent = 'OK';

            elAuditBanner.style.display = 'flex';
            elAuditBanner.className = 'ts-audit-banner ts-audit-banner-ok';
            elAuditBanner.innerHTML = `
                <span class="ts-rel-content">${ICONS.check}<span><b>Auditoria de Limpeza Aprovada:</b> ${cleanedVars} de ${totalVars} variável(is) 100% zerada(s) no escopo selecionado e ponteiros de Última Leitura conferidos.</span></span>
            `;
        } else {
            elAuditBadge.style.display = 'inline-block';
            elAuditBadge.className = `ts-audit-badge ${errorVars > 0 ? 'ts-audit-badge-err' : 'ts-audit-badge-warn'}`;
            elAuditBadge.textContent = String(pendingTotal);

            elAuditBanner.style.display = 'flex';
            elAuditBanner.className = `ts-audit-banner ${errorVars > 0 ? 'ts-audit-banner-err' : 'ts-audit-banner-warn'}`;
            elAuditBanner.innerHTML = `
                <span class="ts-rel-content">${ICONS.alert}<span><b>Atenção na Auditoria:</b> ${cleanedVars} limpa(s) • ${residualVars} com dados residuais • ${errorVars} com falha HTTP. Use "Re-executar Pendentes" ou "Re-auditar".</span></span>
            `;
        }

        auditState.records.forEach(rec => {
            const tr = document.createElement('tr');

            const tdKey = document.createElement('td');
            tdKey.innerHTML = `<code><b>${escapeHtml(rec.key)}</b></code>`;

            const tdStatus = document.createElement('td');
            let pillCls = 'ts-status-cleaned';
            if (rec.status === 'RESIDUAL') pillCls = 'ts-status-residual';
            else if (rec.status === 'FALHA_HTTP') pillCls = 'ts-status-error';
            tdStatus.innerHTML = `<span class="ts-status-pill ${pillCls}">${escapeHtml(rec.status)}</span>`;

            const tdCounts = document.createElement('td');
            tdCounts.innerHTML = `<b>${escapeHtml(String(rec.countBefore))}</b> &nbsp;➔&nbsp; <b style="color:${rec.countAfter === 0 ? '#15803d' : '#dc2626'};">${escapeHtml(String(rec.countAfter))}</b>`;

            const tdLatBefore = document.createElement('td');
            tdLatBefore.textContent = formatLatestCell(rec.latestBefore);

            const tdLatAfter = document.createElement('td');
            tdLatAfter.textContent = formatLatestCell(rec.latestAfter);

            const tdReason = document.createElement('td');
            tdReason.textContent = rec.reason;

            tr.appendChild(tdKey);
            tr.appendChild(tdStatus);
            tr.appendChild(tdCounts);
            tr.appendChild(tdLatBefore);
            tr.appendChild(tdLatAfter);
            tr.appendChild(tdReason);
            elAuditTbody.appendChild(tr);
        });
    }

    async function runManualAuditRecheck() {
        if (isBusy || !currentEntity || !auditState.hasRun || auditState.records.length === 0) return;

        setControlsDisabled(true);
        btnMap.disabled = true;
        btnDelete.disabled = true;
        addLog(`Re-auditando ${auditState.records.length} variável(is) no banco de dados...`, 'head');

        try {
            const keys = auditState.records.map(r => r.key);
            const latestAfterMap = await fetchLatestPointersMap(currentEntity.entityType, currentEntity.id, keys);
            const newPending = [];

            for (let i = 0; i < auditState.records.length; i++) {
                const rec = auditState.records[i];
                const rem = await countRemainingPointsForKey(
                    currentEntity.entityType,
                    currentEntity.id,
                    rec.key,
                    auditState.isAllHistory,
                    auditState.startTs,
                    auditState.endTs
                );

                rec.countAfter = rem.count;
                rec.latestAfter = latestAfterMap[rec.key] || null;

                if (rem.count === 0) {
                    rec.status = 'EXPURGADO';
                    rec.reason = evaluateLatestPointerDiagnostic(rec.latestBefore, rec.latestAfter, auditState.rewriteLatest);
                } else {
                    rec.status = 'RESIDUAL';
                    rec.reason = `Ainda restam ${rem.count}${rem.limitReached ? '+' : ''} leitura(s) no escopo`;
                    if (rec.itemRef) newPending.push(rec.itemRef);
                }
            }

            auditState.pendingItems = newPending;
            renderAuditPanel();
            await refreshChartData(false);

            if (newPending.length === 0) {
                addLog('Re-auditoria concluída: todas as variáveis auditadas estão 100% limpas.', 'ok');
            } else {
                addLog(`Re-auditoria concluída: ${newPending.length} variável(is) ainda possuem dados residuais.`, 'warn');
            }
        } catch (err) {
            addLog(`Erro durante a re-auditoria: ${err.message || JSON.stringify(err)}`, 'err');
        }

        setControlsDisabled(false);
        btnMap.disabled = false;
        updateSelectionCounters();
    }

    function evaluateLatestPointerDiagnostic(beforeSnap, afterSnap, rewriteLatest) {
        if (!afterSnap || afterSnap.ts === null) {
            return '100% limpo • Ponteiro de Última Leitura esvaziado (sem histórico restante)';
        }
        if (beforeSnap && beforeSnap.ts !== afterSnap.ts) {
            return `100% limpo • Painel atualizado para leitura de ${formatDateTimeBR(afterSnap.ts)}`;
        }
        if (beforeSnap && String(beforeSnap.val) !== String(afterSnap.val)) {
            return '100% limpo • Valor de Última Leitura atualizado no painel';
        }
        return rewriteLatest
            ? '100% limpo • Última Leitura preservada (fora da janela apagada)'
            : '100% limpo • Última Leitura mantida sem recálculo';
    }

    function exportAuditCsv() {
        if (!currentEntity || !auditState.hasRun || auditState.records.length === 0) return;
        const lines = ['Equipamento;Tipo;Variavel;Status;Leituras Antes;Leituras Depois;Ultima Leitura Antes;Nova Ultima Leitura Atual;Diagnostico'];
        auditState.records.forEach(r => {
            const cols = [
                currentEntity.name,
                currentEntity.entityType,
                r.key,
                r.status,
                r.countBefore,
                r.countAfter,
                formatLatestCell(r.latestBefore),
                formatLatestCell(r.latestAfter),
                r.reason
            ];
            lines.push(cols.map(sanitizeCsvCell).join(';'));
        });
        const safeName = sanitizeFilename(currentEntity.name);
        const filename = `AUDITORIA_LIMPEZA_${currentEntity.entityType}_${safeName}_${Date.now()}.csv`;
        downloadCsvFile(filename, lines.join('\n'));
        addLog(`Relatório de auditoria "${filename}" baixado com sucesso.`, 'ok');
    }

    // =========================================================================
    // 1. VERIFICAÇÃO ESTRITA DE PERMISSÃO (TENANT_ADMIN) + CATÁLOGO
    // =========================================================================
    async function loadAllEntities() {
        try {
            const user = self.ctx.currentUser;

            if (!user || user.authority !== 'TENANT_ADMIN') {
                const roleDetected = (user && user.authority) ? user.authority : 'DESCONHECIDO';
                setControlsDisabled(true);
                btnMap.disabled = true;
                btnDelete.disabled = true;
                elRelationBox.className = 'ts-relation-box ts-invalid';
                elRelationBox.innerHTML = `<span class="ts-rel-content">${ICONS.lock}<span><b>Acesso Restrito:</b> Esta ferramenta de exclusão é exclusiva para Administradores (TENANT_ADMIN). Seu perfil atual (${escapeHtml(roleDetected)}) não possui permissão.</span></span>`;
                elEntitySelect.innerHTML = '<option value="">Bloqueado para usuários comuns</option>';
                addLog(`Acesso negado: Usuário com perfil "${roleDetected}" tentou acessar o Telix Data Cleaner. Apenas TENANT_ADMIN é permitido.`, 'err');
                return;
            }

            addLog('Permissão de Administrador (TENANT_ADMIN) verificada. Carregando catálogo de Sensores e Dataloggers...', 'info');

            async function fetchPaginated(endpointBase) {
                let page = 0;
                let hasNext = true;
                let list = [];
                while (hasNext && page < 20 && !isDestroyed) {
                    const res = await apiGet(`${endpointBase}?pageSize=500&page=${page}`);
                    if (res && res.data) {
                        list = list.concat(res.data);
                        hasNext = res.hasNext;
                        page++;
                    } else {
                        hasNext = false;
                    }
                }
                return list.sort((a, b) => a.name.localeCompare(b.name));
            }

            const [assetsRes, devicesRes] = await Promise.all([
                fetchPaginated('/api/tenant/assets'),
                fetchPaginated('/api/tenant/devices')
            ]);

            if (isDestroyed) return;
            allAssets = assetsRes;
            allDevices = devicesRes;

            populateTypeDropdown();
            renderEntityDropdown();
            addLog(`Catálogo carregado: ${allAssets.length} sensores e ${allDevices.length} dataloggers disponíveis.`, 'ok');
        } catch (err) {
            addLog(`Erro ao carregar catálogo de equipamentos: ${err.message || JSON.stringify(err)}`, 'err');
        }
    }

    function getActiveCatalog() {
        return elKindSelect.value === 'DEVICE' ? allDevices : allAssets;
    }

    function populateTypeDropdown() {
        const list = getActiveCatalog();
        const kindLabel = elKindSelect.value === 'DEVICE' ? 'Dataloggers' : 'Sensores';
        const types = [...new Set(list.map(item => item.type))].sort();

        elTypeSelect.innerHTML = `<option value="ALL">Todos os Tipos de ${kindLabel} (${list.length})</option>`;
        types.forEach(t => {
            const opt = document.createElement('option');
            opt.value = t;
            opt.textContent = t;
            elTypeSelect.appendChild(opt);
        });
    }

    function renderEntityDropdown(preselectId = null) {
        if (isBusy) return;
        const list = getActiveCatalog();
        const selectedType = elTypeSelect.value;
        const query = (elSearchInput.value || '').trim().toLowerCase();
        const kindLabel = elKindSelect.value === 'DEVICE' ? 'datalogger' : 'sensor';

        const filtered = list.filter(item => {
            const matchType = (selectedType === 'ALL' || item.type === selectedType);
            const matchText = (!query || item.name.toLowerCase().includes(query));
            return matchType && matchText;
        });

        elEntitySelect.innerHTML = '';
        if (filtered.length === 0) {
            elEntitySelect.innerHTML = `<option value="">Nenhum ${kindLabel} encontrado</option>`;
            onEntitySelected();
            return;
        }

        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = `-- Selecione um ${kindLabel} (${filtered.length} disponíveis) --`;
        elEntitySelect.appendChild(placeholder);

        filtered.forEach(item => {
            const opt = document.createElement('option');
            opt.value = item.id.id;
            opt.textContent = `${item.name} [${item.type}]`;
            elEntitySelect.appendChild(opt);
        });

        if (preselectId && filtered.some(x => x.id.id === preselectId)) {
            elEntitySelect.value = preselectId;
        }
        onEntitySelected();
    }

    // 2. Atalho Cruzado Sensor <-> Datalogger
    function jumpToRelatedEntity(targetKind, targetId) {
        if (isBusy) return;
        elKindSelect.value = targetKind;
        elSearchInput.value = '';
        populateTypeDropdown();
        elTypeSelect.value = 'ALL';
        renderEntityDropdown(targetId);
    }

    async function onEntitySelected() {
        if (isBusy) return;
        const seq = ++entitySelectSeq;
        const entityId = elEntitySelect.value;
        const entityKind = elKindSelect.value;
        currentEntity = null;
        btnMap.disabled = true;
        resetMappedState();
        resetAuditState();
        resetChartState(true);

        if (!entityId) {
            elRelationBox.className = 'ts-relation-box ts-neutral';
            elRelationBox.textContent = 'Selecione um equipamento acima para visualizar seus vínculos (Sensor ↔ Datalogger) e inspecionar o gráfico.';
            return;
        }

        const list = getActiveCatalog();
        const obj = list.find(x => x.id.id === entityId);
        if (!obj) return;

        currentEntity = {
            id: entityId,
            name: obj.name,
            type: obj.type,
            entityType: entityKind
        };
        btnMap.disabled = false;

        // Carrega imediatamente as variáveis no Gráfico de Inspeção
        loadEntityTimeseriesKeysForChart(entityKind, entityId, seq);

        elRelationBox.className = 'ts-relation-box ts-neutral';
        elRelationBox.innerHTML = `<span class="ts-rel-content">${ICONS.clock}<span>Verificando vínculos entre Sensor e Datalogger...</span></span>`;

        try {
            if (entityKind === 'ASSET') {
                const relations = await apiGet(`/api/relations/info?toId=${entityId}&toType=ASSET`);
                if (seq !== entitySelectSeq || !currentEntity || currentEntity.id !== entityId) return;

                const sensorRel = (relations || []).find(r =>
                    r.from && r.from.entityType === 'DEVICE' && /^sensor[1-4]$/i.test(r.type)
                );

                if (sensorRel) {
                    const devId = sensorRel.from.id;
                    const devName = sensorRel.fromName || devId;
                    elRelationBox.className = 'ts-relation-box ts-valid';
                    elRelationBox.innerHTML = `
                        <span class="ts-rel-content">${ICONS.link}<span><b>Sensor Selecionado:</b> ${escapeHtml(obj.name)} &nbsp;|&nbsp; Conectado ao Datalogger <b>${escapeHtml(devName)}</b> na porta <code>${escapeHtml(sensorRel.type)}</code></span></span>
                        <button type="button" class="ts-jump-chip" id="ts-jump-dev" title="Mudar seleção para o Datalogger deste sensor">
                            <span>Ir para Datalogger ${escapeHtml(devName)}</span>
                            ${ICONS.arrowRight}
                        </button>
                    `;
                    const jumpBtn = elRelationBox.querySelector('#ts-jump-dev');
                    if (jumpBtn) jumpBtn.addEventListener('click', () => jumpToRelatedEntity('DEVICE', devId));
                } else {
                    elRelationBox.className = 'ts-relation-box ts-valid';
                    elRelationBox.innerHTML = `<span class="ts-rel-content">${ICONS.sensor}<span><b>Sensor Selecionado:</b> ${escapeHtml(obj.name)} [${escapeHtml(obj.type)}] (Sem vínculo sensor1..4 com Datalogger)</span></span>`;
                }
            } else {
                const relations = await apiGet(`/api/relations/info?fromId=${entityId}&fromType=DEVICE`);
                if (seq !== entitySelectSeq || !currentEntity || currentEntity.id !== entityId) return;

                const sensorRels = (relations || []).filter(r =>
                    r.to && r.to.entityType === 'ASSET' && /^sensor[1-4]$/i.test(r.type)
                ).sort((a, b) => a.type.localeCompare(b.type));

                if (sensorRels.length > 0) {
                    elRelationBox.className = 'ts-relation-box ts-valid';
                    const chipsHtml = sensorRels.map(r => {
                        const aId = r.to.id;
                        const aName = r.toName || aId;
                        return `<button type="button" class="ts-jump-chip" data-aid="${escapeHtml(aId)}" title="Mudar seleção para este sensor"><span>${escapeHtml(r.type)}: ${escapeHtml(aName)}</span>${ICONS.arrowRight}</button>`;
                    }).join(' ');
                    elRelationBox.innerHTML = `
                        <span class="ts-rel-content">${ICONS.cpu}<span><b>Datalogger Selecionado:</b> ${escapeHtml(obj.name)} &nbsp;|&nbsp; Sensores conectados:</span></span>
                        <div style="display:flex; gap:6px; flex-wrap:wrap;">${chipsHtml}</div>
                    `;
                    elRelationBox.querySelectorAll('.ts-jump-chip').forEach(btn => {
                        btn.addEventListener('click', () => jumpToRelatedEntity('ASSET', btn.getAttribute('data-aid')));
                    });
                } else {
                    elRelationBox.className = 'ts-relation-box ts-valid';
                    elRelationBox.innerHTML = `<span class="ts-rel-content">${ICONS.cpu}<span><b>Datalogger Selecionado:</b> ${escapeHtml(obj.name)} [${escapeHtml(obj.type)}] (Nenhum sensor vinculado nas portas sensor1..4)</span></span>`;
                }
            }
        } catch (err) {
            if (seq !== entitySelectSeq) return;
            elRelationBox.className = 'ts-relation-box ts-neutral';
            elRelationBox.textContent = `Equipamento selecionado: ${obj.name} [${obj.type}]`;
        }
    }

    // 3. Mapeamento das TimeSeries disponíveis e contagem no período
    async function fetchPointsForPeriod(entityType, entityId, key, startTs, endTs) {
        const points = [];
        let currentStart = startTs;
        const LIMIT = 5000;
        const MAX_PAGES = 10;
        let page = 0;
        let limitReached = false;

        while (currentStart <= endTs && page < MAX_PAGES && !isDestroyed) {
            page++;
            const url = `/api/plugins/telemetry/${entityType}/${entityId}/values/timeseries?keys=${encodeURIComponent(key)}&startTs=${currentStart}&endTs=${endTs}&limit=${LIMIT}&agg=NONE&orderBy=ASC`;
            const res = await apiGet(url);
            const arr = (res && res[key]) ? res[key] : [];
            if (arr.length === 0) break;

            let maxTs = -1;
            arr.forEach(pt => {
                const ts = Number(pt.ts);
                if (ts > maxTs) maxTs = ts;
                points.push({ ts: ts, value: pt.value });
            });

            if (arr.length < LIMIT || maxTs <= currentStart) {
                break;
            }
            if (page === MAX_PAGES) {
                limitReached = true;
            }
            currentStart = maxTs + 1;
        }

        return { points, limitReached };
    }

    async function runMapTelemetry(preserveAuditAndBaseline = false) {
        if (!currentEntity || isBusy) return;

        const isAllHistory = elDeleteAllHistory.checked;
        const startTs = new Date(elStartDate.value).getTime();
        const endTs = new Date(elEndDate.value).getTime();

        if (!isAllHistory && (isNaN(startTs) || isNaN(endTs) || startTs >= endTs)) {
            addLog('Período inválido. Verifique se a Data/Hora Inicial é menor que a Data/Hora Final.', 'err');
            return;
        }

        setControlsDisabled(true);
        btnMap.disabled = true;
        resetMappedState();
        if (!preserveAuditAndBaseline) {
            resetAuditState();
            chartState.baselineData = null;
        }

        const kindLabel = currentEntity.entityType === 'DEVICE' ? 'Datalogger' : 'Sensor';
        addLog(`Mapeando variáveis do ${kindLabel} "${currentEntity.name}"...`, 'head');

        try {
            const keysUrl = `/api/plugins/telemetry/${currentEntity.entityType}/${currentEntity.id}/keys/timeseries`;
            const rawKeys = await apiGet(keysUrl);
            const keysList = Array.isArray(rawKeys) ? rawKeys.sort() : [];

            if (keysList.length === 0) {
                addLog(`Nenhuma variável de telemetria encontrada para ${currentEntity.name}.`, 'warn');
                setControlsDisabled(false);
                btnMap.disabled = false;
                return;
            }

            const latestMap = await fetchLatestPointersMap(currentEntity.entityType, currentEntity.id, keysList);

            const tempResults = [];
            const BATCH_SIZE = 4;

            for (let i = 0; i < keysList.length; i += BATCH_SIZE) {
                if (isDestroyed) break;
                const chunk = keysList.slice(i, i + BATCH_SIZE);

                const chunkPromises = chunk.map(async (k) => {
                    const latestSnap = latestMap[k] || null;

                    if (isAllHistory) {
                        const nowTs = Date.now();
                        let firstTs = null;

                        try {
                            const firstUrl = `/api/plugins/telemetry/${currentEntity.entityType}/${currentEntity.id}/values/timeseries?keys=${encodeURIComponent(k)}&startTs=0&endTs=${nowTs}&limit=1&agg=NONE&orderBy=ASC`;
                            const firstRes = await apiGet(firstUrl);
                            const firstArr = (firstRes && firstRes[k]) ? firstRes[k] : [];
                            if (firstArr.length > 0) firstTs = Number(firstArr[0].ts);
                        } catch (e) {}

                        const hasData = (latestSnap !== null || firstTs !== null);
                        return {
                            key: k,
                            selected: hasData,
                            hasData: hasData,
                            count: hasData ? 'HISTÓRICO TOTAL' : 0,
                            firstTs: firstTs,
                            lastTs: latestSnap ? latestSnap.ts : null,
                            lastVal: latestSnap ? latestSnap.val : '--',
                            latestSnap: latestSnap,
                            points: [],
                            limitReached: false
                        };
                    } else {
                        const { points, limitReached } = await fetchPointsForPeriod(
                            currentEntity.entityType,
                            currentEntity.id,
                            k,
                            startTs,
                            endTs
                        );

                        const hasData = points.length > 0;
                        const firstPt = hasData ? points[0] : null;
                        const lastPt = hasData ? points[points.length - 1] : null;

                        return {
                            key: k,
                            selected: hasData,
                            hasData: hasData,
                            count: points.length,
                            firstTs: firstPt ? firstPt.ts : null,
                            lastTs: lastPt ? lastPt.ts : null,
                            lastVal: lastPt ? lastPt.value : '--',
                            latestSnap: latestSnap,
                            points: points,
                            limitReached: limitReached
                        };
                    }
                });

                const solvedChunk = await Promise.all(chunkPromises);
                tempResults.push(...solvedChunk);
            }

            if (isDestroyed) return;
            mappedKeys = tempResults;

            // Sincroniza lista de chaves do gráfico com o que foi descoberto
            chartState.availableKeys = keysList;
            keysList.forEach((k, idx) => {
                if (!chartState.colorMap[k]) {
                    chartState.colorMap[k] = SERIES_COLORS[idx % SERIES_COLORS.length];
                }
            });

            if (!preserveAuditAndBaseline) {
                const activeKeysWithData = mappedKeys.filter(m => m.hasData).map(m => m.key);
                if (activeKeysWithData.length > 0) {
                    chartState.selectedKeys = activeKeysWithData.slice(0, 4); // Plota até 4 variáveis com dados por padrão
                }
            }
            renderKeyChips();
            await refreshChartData(false);

            elPreviewPanel.style.display = 'flex';
            renderKeysTable();

            const withDataCount = mappedKeys.filter(m => m.hasData).length;
            addLog(`Mapeamento concluído: ${mappedKeys.length} variável(is) encontrada(s) (${withDataCount} com dados no escopo).`, 'ok');
        } catch (err) {
            addLog(`Erro ao mapear variáveis: ${err.message || JSON.stringify(err)}`, 'err');
        }

        setControlsDisabled(false);
        btnMap.disabled = false;
        updateSelectionCounters();
    }

    // Sincroniza seleção da tabela com as curvas exibidas no gráfico
    function syncChartSelectionFromTable() {
        const checkedKeys = mappedKeys.filter(k => k.selected && k.hasData).map(k => k.key);
        if (checkedKeys.length > 0) {
            chartState.selectedKeys = checkedKeys;
            renderKeyChips();
            refreshChartData(false);
        }
    }

    function renderKeysTable() {
        elKeysTbody.innerHTML = '';
        const isAllHistory = elDeleteAllHistory.checked;

        mappedKeys.forEach((item) => {
            const tr = document.createElement('tr');
            if (item.selected && item.hasData) {
                tr.className = 'ts-row-selected';
            } else if (!item.hasData) {
                tr.className = 'ts-row-empty';
            }

            const tdChk = document.createElement('td');
            tdChk.style.textAlign = 'center';
            const chk = document.createElement('input');
            chk.type = 'checkbox';
            chk.checked = item.selected && item.hasData;
            chk.disabled = isBusy || !item.hasData;
            chk.title = item.hasData
                ? 'Marque para incluir esta variável na exclusão (também exibe no gráfico abaixo)'
                : 'Variável sem dados neste período (não há nada para excluir)';

            if (item.hasData) {
                chk.addEventListener('change', () => {
                    item.selected = chk.checked;
                    tr.className = item.selected ? 'ts-row-selected' : '';
                    updateSelectionCounters();
                    syncChartSelectionFromTable();
                });
            }
            tdChk.appendChild(chk);

            const tdKey = document.createElement('td');
            const dotColor = chartState.colorMap[item.key] || '#94a3b8';
            tdKey.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;"><span class="ts-chip-dot" style="background:${dotColor};"></span><code><b>${escapeHtml(item.key)}</b></code></span>`;

            const tdCount = document.createElement('td');
            if (isAllHistory) {
                tdCount.innerHTML = item.hasData
                    ? `<span class="ts-count-pill ts-pill-all">${ICONS.alert}<span>Todo o Histórico</span></span>`
                    : `<span class="ts-count-pill ts-pill-empty">0 (Sem dados)</span>`;
            } else {
                const plus = item.limitReached ? '+' : '';
                tdCount.innerHTML = item.count > 0
                    ? `<span class="ts-count-pill ts-pill-hasdata">${item.count}${plus} leitura(s)</span>`
                    : `<span class="ts-count-pill ts-pill-empty">0 no período</span>`;
            }

            const tdFirst = document.createElement('td');
            tdFirst.textContent = formatDateTimeBR(item.firstTs);

            const tdLast = document.createElement('td');
            tdLast.textContent = formatDateTimeBR(item.lastTs);

            const tdVal = document.createElement('td');
            tdVal.textContent = item.lastVal !== undefined && item.lastVal !== null ? String(item.lastVal) : '--';

            tr.appendChild(tdChk);
            tr.appendChild(tdKey);
            tr.appendChild(tdCount);
            tr.appendChild(tdFirst);
            tr.appendChild(tdLast);
            tr.appendChild(tdVal);
            elKeysTbody.appendChild(tr);
        });
    }

    function updateSelectionCounters() {
        const isAllHistory = elDeleteAllHistory.checked;
        const keysWithData = mappedKeys.filter(k => k.hasData);
        const selectedList = mappedKeys.filter(k => k.selected && k.hasData);

        elKpiTotalKeys.textContent = mappedKeys.length;
        elKpiSelectedKeys.textContent = selectedList.length;

        let pointsLabel = '0';
        if (isAllHistory) {
            pointsLabel = selectedList.length > 0 ? '100% (Total)' : '0';
            elKpiPoints.textContent = pointsLabel;
            elKpiMode.innerHTML = `${ICONS.alert}<span>Histórico Completo</span>`;
        } else {
            const totalPts = selectedList.reduce((acc, item) => acc + (Number(item.count) || 0), 0);
            const anyLimit = selectedList.some(item => item.limitReached);
            pointsLabel = `${totalPts}${anyLimit ? '+' : ''}`;
            elKpiPoints.textContent = pointsLabel;
            elKpiMode.innerHTML = `${ICONS.calendar}<span>Por Período</span>`;
        }

        if (elChkAllKeys) {
            elChkAllKeys.disabled = isBusy || keysWithData.length === 0;
            elChkAllKeys.checked = keysWithData.length > 0 && selectedList.length === keysWithData.length;
        }

        const varWord = selectedList.length === 1 ? 'variável' : 'variáveis';
        const canDelete = (selectedList.length > 0 && !isBusy);

        btnDelete.disabled = !canDelete;
        elBtnDeleteLabel.textContent = `2. Confirmar e Excluir (${selectedList.length} ${varWord})`;

        const hasBackupPoints = !isAllHistory && selectedList.some(k => k.points && k.points.length > 0);
        btnBackup.style.display = hasBackupPoints ? 'inline-flex' : 'none';

        if (currentEntity) {
            const kindTag = currentEntity.entityType === 'DEVICE' ? 'Datalogger' : 'Sensor';
            elFsEntityLabel.textContent = `${kindTag}: ${currentEntity.name} [${currentEntity.type}]`;
        }
        elFsSummaryPill.textContent = `${selectedList.length} de ${mappedKeys.length} ${varWord} marcada(s)  |  Leituras a excluir: ${pointsLabel}`;
        btnFsDelete.disabled = !canDelete;
        elBtnFsDeleteLabel.textContent = `Confirmar e Excluir (${selectedList.length})`;
        btnFsBackup.style.display = hasBackupPoints ? 'inline-flex' : 'none';
    }

    function applyBulkSelection(mode) {
        if (isBusy || mappedKeys.length === 0) return;
        mappedKeys.forEach(item => {
            if (!item.hasData) {
                item.selected = false;
                return;
            }
            if (mode === 'ALL' || mode === 'NONEMPTY') item.selected = true;
            else if (mode === 'NONE') item.selected = false;
        });
        renderKeysTable();
        updateSelectionCounters();
        syncChartSelectionFromTable();
    }

    // 4. Exportação de Backup CSV antes da exclusão
    function exportPeriodBackupCsv() {
        if (!currentEntity || mappedKeys.length === 0) return;
        const selectedWithData = mappedKeys.filter(k => k.selected && k.hasData && k.points && k.points.length > 0);
        if (selectedWithData.length === 0) {
            addLog('Nenhuma leitura encontrada nas variáveis marcadas para gerar o backup CSV.', 'warn');
            return;
        }

        const tsMap = new Map();
        const keyNames = selectedWithData.map(k => k.key);

        selectedWithData.forEach(kObj => {
            kObj.points.forEach(pt => {
                if (!tsMap.has(pt.ts)) tsMap.set(pt.ts, {});
                tsMap.get(pt.ts)[kObj.key] = pt.value;
            });
        });

        const sortedTs = Array.from(tsMap.keys()).sort((a, b) => a - b);
        const header = ['Data/Hora', 'Timestamp (ms)', ...keyNames.map(sanitizeCsvCell)].join(';');
        const lines = [header];

        sortedTs.forEach(ts => {
            const rowMap = tsMap.get(ts);
            const cols = [
                sanitizeCsvCell(formatDateTimeBR(ts)),
                ts,
                ...keyNames.map(k => sanitizeCsvCell(rowMap[k]))
            ];
            lines.push(cols.join(';'));
        });

        const safeName = sanitizeFilename(currentEntity.name);
        const filename = `BACKUP_${currentEntity.entityType}_${safeName}_${Date.now()}.csv`;
        downloadCsvFile(filename, lines.join('\n'));
        addLog(`Backup preventivo "${filename}" baixado com sucesso (${sortedTs.length} linhas exportadas).`, 'ok');
    }

    // 5. Modal de Confirmação com Trava de Digitação "EXCLUIR"
    function openConfirmationModal(title, htmlContent, requireWord, onConfirmCallback) {
        elModalTitle.textContent = title;
        elModalBody.innerHTML = htmlContent;
        pendingConfirmAction = onConfirmCallback;
        elModalOverlay.style.display = 'flex';

        if (requireWord) {
            btnModalConfirm.disabled = true;
            const inputWord = elModalBody.querySelector('#ts-confirm-word-input');
            if (inputWord) {
                inputWord.value = '';
                setTimeout(() => inputWord.focus(), 50);
                inputWord.addEventListener('input', () => {
                    const typed = inputWord.value.trim().toUpperCase();
                    btnModalConfirm.disabled = (typed !== 'EXCLUIR');
                });
            }
        } else {
            btnModalConfirm.disabled = false;
        }
    }

    function closeConfirmationModal() {
        elModalOverlay.style.display = 'none';
        pendingConfirmAction = null;
    }

    function requestStartDeletion(itemsOverride = null) {
        if (!currentEntity || isBusy) return;
        const selectedList = Array.isArray(itemsOverride)
            ? itemsOverride
            : mappedKeys.filter(k => k.selected && k.hasData);

        if (selectedList.length === 0) return;

        const isAllHistory = elDeleteAllHistory.checked;
        const rewriteLatest = elRewriteLatest.checked;
        const kindLabel = currentEntity.entityType === 'DEVICE' ? 'Datalogger (Dados Brutos)' : 'Sensor (Dados Calculados)';
        const keysNames = selectedList.map(k => k.key).join(', ');

        let periodDesc = '';
        let pointsDesc = '';
        let bannerHtml = '';
        let confirmInputHtml = '';

        if (isAllHistory) {
            periodDesc = '<b style="color:#dc2626;">TODO O HISTÓRICO (Desde a 1ª leitura até hoje)</b>';
            pointsDesc = '<b>100% de todas as leituras já registradas nestas variáveis</b>';
            bannerHtml = `
                <div class="ts-modal-danger-banner">
                    ${ICONS.alert}
                    <span>ATENÇÃO: Você marcou "Excluir Todo o Histórico da Variável". Esta ação vai zerar completamente o histórico das variáveis selecionadas abaixo!</span>
                </div>
            `;
            confirmInputHtml = `
                <div class="ts-confirm-type-box">
                    <label for="ts-confirm-word-input">Por segurança, digite a palavra <code>EXCLUIR</code> abaixo para liberar o botão:</label>
                    <input type="text" id="ts-confirm-word-input" class="ts-input" style="width: 100%; box-sizing: border-box; border-color: #f87171;" placeholder="Digite EXCLUIR..." autocomplete="off">
                </div>
            `;
        } else {
            const startStr = formatDateTimeBR(new Date(elStartDate.value).getTime());
            const endStr = formatDateTimeBR(new Date(elEndDate.value).getTime());
            const totalPts = selectedList.reduce((acc, item) => acc + (Number(item.count) || 0), 0);
            const anyLimit = selectedList.some(item => item.limitReached);

            periodDesc = `${startStr} até ${endStr}`;
            pointsDesc = `<b>${totalPts}${anyLimit ? '+' : ''} leitura(s)</b>`;
        }

        const summaryHtml = `
            ${bannerHtml}
            Confira o resumo da limpeza antes de apagar os dados permanentemente:
            <div class="ts-modal-summary">
                <div><b>Onde:</b> ${escapeHtml(kindLabel)}</div>
                <div><b>Equipamento:</b> ${escapeHtml(currentEntity.name)} [${escapeHtml(currentEntity.type)}]</div>
                <div><b>Variáveis (${selectedList.length}):</b> <code>${escapeHtml(keysNames)}</code></div>
                <div><b>Período que será apagado:</b> ${periodDesc}</div>
                <div><b>Quantidade afetada:</b> ${pointsDesc}</div>
                <div><b>Atualizar "Última Leitura" do painel:</b> ${rewriteLatest ? 'Sim (Automático)' : 'Não'}</div>
                <div><b>Auditoria Pós-Exclusão:</b> Ativa (Compara Contagem Antes×Depois e Nova Última Leitura)</div>
            </div>
            ${confirmInputHtml}
        `;

        openConfirmationModal(
            isAllHistory ? 'CONFIRMAÇÃO CRÍTICA: Apagar Todo o Histórico' : 'Confirmar Exclusão de Leituras no Período',
            summaryHtml,
            isAllHistory,
            () => executeTelemetryDeletion(selectedList, isAllHistory, rewriteLatest)
        );
    }

    // 6. Motor de Exclusão + Snapshot Antes + Auditoria Pós-Exclusão + Comparação no Gráfico
    async function executeTelemetryDeletion(selectedList, isAllHistory, rewriteLatest) {
        if (!currentEntity || isBusy || selectedList.length === 0) return;

        if (isTableFullscreen) setTableFullscreen(false);

        setControlsDisabled(true);
        btnMap.disabled = true;
        btnDelete.disabled = true;
        elProgressArea.style.display = 'block';
        elProgressFill.style.width = '0%';
        elProgressText.textContent = 'Capturando snapshot "Antes" para o gráfico e auditoria...';
        elProgressSub.textContent = '0%';

        const startTs = new Date(elStartDate.value).getTime();
        const endTs = new Date(elEndDate.value).getTime();
        const modeLabel = isAllHistory ? 'HISTÓRICO COMPLETO' : 'POR PERÍODO';
        const targetKeys = selectedList.map(k => k.key);

        // Garante que as variáveis que serão apagadas estejam visíveis no gráfico e congela o Baseline "Antes"
        chartState.selectedKeys = targetKeys.slice(0, 6);
        renderKeyChips();
        await refreshChartData(true);

        // Captura o ponteiro de Última Leitura ("Antes") fresquinho antes do DELETE
        const latestBeforeMap = await fetchLatestPointersMap(currentEntity.entityType, currentEntity.id, targetKeys);

        addLog(
            `--- Iniciando EXCLUSÃO (${modeLabel}): ${currentEntity.entityType} "${currentEntity.name}" (${selectedList.length} variável(is)) ---`,
            'head'
        );

        let successCount = 0;
        let errorCount = 0;
        const httpErrorByKey = {};

        for (let i = 0; i < selectedList.length; i++) {
            if (isDestroyed) break;
            const item = selectedList[i];
            const keyEnc = encodeURIComponent(item.key);

            let deleteUrl = `/api/plugins/telemetry/${currentEntity.entityType}/${currentEntity.id}/timeseries/delete?keys=${keyEnc}&rewriteLatestIfDeleted=${rewriteLatest}`;
            if (isAllHistory) {
                deleteUrl += `&deleteAllDataForKeys=true`;
            } else {
                deleteUrl += `&startTs=${startTs}&endTs=${endTs}&deleteAllDataForKeys=false`;
            }

            elProgressText.textContent = `Limpando variável ${item.key} (${i + 1}/${selectedList.length})...`;

            try {
                await apiDelete(deleteUrl);
                successCount++;
                addLog(`Variável "${item.key}" limpa com sucesso (${isAllHistory ? 'Histórico Completo' : item.count + ' leituras removidas'}).`, 'ok');
            } catch (err) {
                errorCount++;
                const status = err && err.status ? `HTTP_${err.status}` : (err.message || 'ERRO_API');
                httpErrorByKey[item.key] = status;
                addLog(`Falha ao limpar variável "${item.key}": ${status}`, 'err');
            }

            const done = i + 1;
            const pct = ((done / selectedList.length) * 100).toFixed(0);
            elProgressFill.style.width = `${pct}%`;
            elProgressSub.textContent = `${pct}%`;
        }

        if (isDestroyed) return;

        // Aguarda breve estabilização do banco para auditar Contagem Depois e Nova Última Leitura
        elProgressText.textContent = 'Auditando limpeza no banco e conferindo ponteiros de Última Leitura...';
        await sleep(800);

        if (isDestroyed) return;

        const latestAfterMap = await fetchLatestPointersMap(currentEntity.entityType, currentEntity.id, targetKeys);
        const auditRecords = [];
        const pendingItems = [];

        for (let i = 0; i < selectedList.length; i++) {
            const item = selectedList[i];
            const k = item.key;
            const beforeCount = isAllHistory ? '100% (Total)' : `${item.count}${item.limitReached ? '+' : ''}`;
            const latBefore = latestBeforeMap[k] !== undefined ? latestBeforeMap[k] : (item.latestSnap || null);
            const latAfter = latestAfterMap[k] || null;

            if (httpErrorByKey[k]) {
                auditRecords.push({
                    key: k,
                    countBefore: beforeCount,
                    countAfter: 'Erro',
                    latestBefore: latBefore,
                    latestAfter: latAfter,
                    status: 'FALHA_HTTP',
                    reason: `Falha na requisição DELETE (${httpErrorByKey[k]})`,
                    itemRef: item
                });
                pendingItems.push(item);
                continue;
            }

            try {
                const rem = await countRemainingPointsForKey(
                    currentEntity.entityType,
                    currentEntity.id,
                    k,
                    isAllHistory,
                    startTs,
                    endTs
                );

                if (rem.count === 0) {
                    auditRecords.push({
                        key: k,
                        countBefore: beforeCount,
                        countAfter: 0,
                        latestBefore: latBefore,
                        latestAfter: latAfter,
                        status: 'EXPURGADO',
                        reason: evaluateLatestPointerDiagnostic(latBefore, latAfter, rewriteLatest),
                        itemRef: item
                    });
                } else {
                    auditRecords.push({
                        key: k,
                        countBefore: beforeCount,
                        countAfter: rem.count,
                        latestBefore: latBefore,
                        latestAfter: latAfter,
                        status: 'RESIDUAL',
                        reason: `Ainda restam ${rem.count}${rem.limitReached ? '+' : ''} leitura(s) no escopo`,
                        itemRef: item
                    });
                    pendingItems.push(item);
                }
            } catch (auditErr) {
                auditRecords.push({
                    key: k,
                    countBefore: beforeCount,
                    countAfter: '?',
                    latestBefore: latBefore,
                    latestAfter: latAfter,
                    status: 'RESIDUAL',
                    reason: 'Não foi possível confirmar contagem pós-exclusão',
                    itemRef: item
                });
                pendingItems.push(item);
            }
        }

        auditState = {
            hasRun: true,
            isAllHistory,
            rewriteLatest,
            startTs,
            endTs,
            records: auditRecords,
            pendingItems
        };
        renderAuditPanel();

        const auditSummaryLabel = pendingItems.length === 0 ? 'Auditoria: 100% Limpo (OK)' : `Auditoria: ${pendingItems.length} pendente(s)`;
        elProgressText.textContent = `Concluído (${successCount} sucesso(s) / ${errorCount} falha(s)) | ${auditSummaryLabel}`;

        addLog(
            `Processo finalizado! Variáveis limpas: ${successCount} | Falhas HTTP: ${errorCount} | Pendentes na Auditoria: ${pendingItems.length}`,
            (errorCount === 0 && pendingItems.length === 0) ? 'ok' : 'warn'
        );

        setControlsDisabled(false);
        btnMap.disabled = false;

        // Remapeia mantendo o Baseline "Antes" no gráfico e o relatório de Auditoria intacto
        await runMapTelemetry(true);

        // Abre a aba de Auditoria automaticamente se houver qualquer pendência, ou mantém visível
        switchBottomTab('audit');
    }

    // Eventos de Interface
    elKindSelect.addEventListener('change', () => {
        elSearchInput.value = '';
        populateTypeDropdown();
        renderEntityDropdown();
    });

    elTypeSelect.addEventListener('change', () => renderEntityDropdown());
    elSearchInput.addEventListener('input', () => renderEntityDropdown());
    elEntitySelect.addEventListener('change', onEntitySelected);

    const onDateOrScopeChanged = () => {
        resetMappedState();
        resetAuditState();
        chartState.baselineData = null;
        if (currentEntity && chartState.selectedKeys.length > 0) {
            refreshChartData(false);
        }
    };

    elStartDate.addEventListener('change', onDateOrScopeChanged);
    elEndDate.addEventListener('change', onDateOrScopeChanged);

    elDeleteAllHistory.addEventListener('change', () => {
        updateScopeAndLatestHints();
        onDateOrScopeChanged();
    });

    elRewriteLatest.addEventListener('change', updateScopeAndLatestHints);

    elChkAllKeys.addEventListener('change', () => {
        applyBulkSelection(elChkAllKeys.checked ? 'ALL' : 'NONE');
    });

    btnSelNonEmpty.addEventListener('click', () => applyBulkSelection('NONEMPTY'));
    btnSelAll.addEventListener('click', () => applyBulkSelection('ALL'));
    btnSelNone.addEventListener('click', () => applyBulkSelection('NONE'));

    // Eventos do Modo Expandido da Tabela
    btnExpandTable.addEventListener('click', () => setTableFullscreen(!isTableFullscreen));
    btnFsClose.addEventListener('click', () => setTableFullscreen(false));
    btnFsDelete.addEventListener('click', () => requestStartDeletion());
    btnFsBackup.addEventListener('click', exportPeriodBackupCsv);

    // Eventos das 3 Abas de Monitoramento (Gráfico, Auditoria e Terminal)
    btnTabChart.addEventListener('click', () => switchBottomTab('chart'));
    btnTabAudit.addEventListener('click', () => switchBottomTab('audit'));
    btnTabTerminal.addEventListener('click', () => switchBottomTab('terminal'));

    btnExpandChart.addEventListener('click', () => setMonitorFullscreen(!isMonitorFullscreen));
    btnExpandAudit.addEventListener('click', () => setMonitorFullscreen(!isMonitorFullscreen));
    btnExpandTerm.addEventListener('click', () => setMonitorFullscreen(!isMonitorFullscreen));

    btnRefreshChart.addEventListener('click', () => refreshChartData(false));
    elChkContextMargin.addEventListener('change', () => refreshChartData(false));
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

    // Eventos da Auditoria e Re-execução
    btnAuditRecheck.addEventListener('click', runManualAuditRecheck);
    btnAuditExport.addEventListener('click', exportAuditCsv);
    btnRetryPending.addEventListener('click', () => requestStartDeletion(auditState.pendingItems));
    btnAuditRetry.addEventListener('click', () => requestStartDeletion(auditState.pendingItems));

    btnMap.addEventListener('click', () => runMapTelemetry(false));
    btnDelete.addEventListener('click', () => requestStartDeletion());
    btnBackup.addEventListener('click', exportPeriodBackupCsv);
    btnReset.addEventListener('click', resetOperationOnly);

    btnModalCancel.addEventListener('click', closeConfirmationModal);
    btnModalConfirm.addEventListener('click', () => {
        if (btnModalConfirm.disabled) return;
        const action = pendingConfirmAction;
        closeConfirmationModal();
        if (typeof action === 'function') action();
    });

    btnClear.addEventListener('click', () => {
        elTerminal.innerHTML = '';
    });

    // Inicialização
    setupSmartTooltips();
    updateScopeAndLatestHints();
    initDefaultDates();
    renderAuditPanel();
    renderLiveChart();
    loadAllEntities();
};
// Demo data = design screen s05e: Nikomas PO SP27 season.xlsx, 52 orders, 318 lines, 3 open
function fmtNum(v) { return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function initData() {
    var tot = [1184.62, 962.10, 25.17, 2310.48, 418.90, 1720.35, 655.02, 3044.80, 288.64, 1199.00, 742.57, 1506.33, 96.40, 2871.15, 530.70, 1388.26];
    var lin = [3, 5, 3, 6, 4, 8, 2, 7, 3, 5, 4, 6, 1, 9, 3, 5];
    var open = { 'Q30061553': 6, 'Q30061566': 4, 'Q30061578': 2 };
    var rows = [], totalLines = 0, ready = 0, openN = 0;
    for (var k = 0; k < 52; k++) {
        var q = 'Q' + (30061550 + k);
        var isOpen = open.hasOwnProperty(q);
        var lines = isOpen ? open[q] : (k < 16 ? lin[k] : 7);
        var val = k < 16 ? tot[k] : tot[k % 16] + k;
        totalLines += lines;
        if (isOpen) { openN++; } else { ready++; }
        rows.push({
            orderNum: q, poNum: String(4000656723 + k * 34), lines: lines, shipTo: '2200311 Factory Pleret',
            statusKey: isOpen ? 'coats' : 'ready',
            statusText: isOpen ? 'Open · ' + lines + ' for Coats' : 'Ready for SAP',
            statusState: isOpen ? 'Warning' : 'Success',
            displayTotal: isOpen ? '—' : fmtNum(val), isOpen: isOpen, isReady: !isOpen
        });
    }
    rows.sort(function (a, b) {
        if (a.isOpen !== b.isOpen) return a.isOpen ? -1 : 1;
        return a.orderNum.localeCompare(b.orderNum);
    });
    modelOrders.setData({
        ITEMS: rows, ALL_ITEMS: rows,
        summary: { totalCount: rows.length, totalLines: totalLines, readyCount: ready, openCount: openN, selInfo: 'Open orders first · <strong>' + ready + ' selected</strong>' }
    });
}

function applyFilters() {
    var allItems = (modelOrders.getData() || {}).ALL_ITEMS || [];
    var statusFilter = segStatusFilter.getSelectedKey() || 'all';
    var searchVal = (txt_SearchOrders.getValue() || '').toLowerCase().trim();
    modelOrders.setProperty('/ITEMS', allItems.filter(function (item) {
        if (statusFilter !== 'all' && item.statusKey !== statusFilter) return false;
        if (searchVal) {
            return [item.orderNum, item.poNum, item.shipTo].some(function (v) { return (v || '').toLowerCase().indexOf(searchVal) !== -1; });
        }
        return true;
    }));
}

function updateSelInfo() {
    var n = tabOrders.getSelectedItems().length;
    modelOrders.setProperty('/summary/selInfo', 'Open orders first · <strong>' + n + ' selected</strong>');
}

function handleTableUpdateFinished() {
    if (typeof tabOrders === 'undefined') return;
    tabOrders.getItems().forEach(function (oItem) {
        var ctx = oItem.getBindingContext('Orders');
        var row = ctx && ctx.getObject();
        if (!row) return;
        tabOrders.setSelectedItem(oItem, !!row.isReady);
        if (row.isOpen) { oItem.addStyleClass('coatsRowOpen'); } else { oItem.removeStyleClass('coatsRowOpen'); }
    });
    updateSelInfo();
}

function handleTableSelectionChange(oEvent) {
    if (!oEvent) return;
    var items = oEvent.getParameter('selectAll') ? tabOrders.getItems() : (oEvent.getParameter('listItems') || []);
    items.forEach(function (oItem) {
        var ctx = oItem.getBindingContext('Orders');
        if (ctx && ctx.getObject() && ctx.getObject().isOpen) { tabOrders.setSelectedItem(oItem, false); }
    });
    updateSelInfo();
}

initData();
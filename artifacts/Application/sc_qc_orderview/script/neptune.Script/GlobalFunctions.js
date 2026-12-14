// Demo data = design screens s08b / s08c / s05c: Q30061552, PO 4000656791, rows 8-10 of Nikomas PO SP27 season.xlsx
var SCROWS = [
 ['4000656723','MJ030000666001','0.5mm RHENOPRINT P372 08124-1GS YS ONLY,3-4',36,'TPC0018-00030'],
 ['4000656723','MJ030000666002','0.5mm RHENOPRINT P372 08124-1GS YS ONLY,4.5-5.5',180,'TPC0018-00045'],
 ['4000656723','MJ030000666003','0.5mm RHENOPRINT P372 08124-1GS YS ONLY,6-7',264,'TPC0018-00060'],
 ['4000656757','MJ030003228001','1.4mm CTR RHENOPRINT P357 REC PN-208MS(JD MS QF-8H),8-9.5',598,'CTC0050-00080'],
 ['4000656757','MJ030003228002','1.4mm CTR RHENOPRINT P357 REC PN-208MS(JD MS QF-8H),7-7.5',96,'CTC0050-00070'],
 ['4000656757','MJ030003228005','1.4mm CTR RHENOPRINT P357 REC PN-208MS(JD MS QF-8H),14-15',78,'CTC0050-00140'],
 ['4000656757','MJ030003228006','1.4mm CTR RHENOPRINT P357 REC PN-208MS(JD MS QF-8H),12-13.5',150,'CTC0050-00120'],
 ['4000656757','MJ030003228007','1.4mm CTR RHENOPRINT P357 REC PN-208MS(JD MS QF-8H),10-11.5',612,'CTC0050-00100'],
 ['4000656791','MJ030004640007','1.2mm RHENOPRINT P357 REC SWB-1779MS(SP27-JA7873),5-6.5',24,'CTC0452-00050'],
 ['4000656791','MJ030004640008','1.2mm RHENOPRINT P357 REC SWB-1779MS(SP27-JA7873),7-8.5',72,'CTC0452-00070'],
 ['4000656791','MJ030004640009','1.2mm RHENOPRINT P357 REC SWB-1779MS(SP27-JA7873),9-10.5',72,'CTC0452-00090'],
 ['4000656822','MJ030004644003','1.2mm RHENOPRINT P357 REC SWB-1779WS(SP27-JA7873),11-12.5',58,null],
 ['4000656822','MJ030004644006','1.2mm RHENOPRINT P357 REC SWB-1779WS(SP27-JA7873),5-6.5',1435,null],
 ['4000656822','MJ030004644007','1.2mm RHENOPRINT P357 REC SWB-1779WS(SP27-JA7873),7-8.5',798,null]
];
var ORDER_ROWS = [8, 9, 10];
var PROD = ['RP357 NKREACTXELE 1.20 M5-6T W6T-8','RP357 NKREACTXELE 1.20 M7-8T W8T-10','RP357 NKREACTXELE 1.20 M9-10T W10T-12'];
var PRICE = 0.135;
var selLine = -1;
var fileFull = false;

function initData() {
    var lines = ORDER_ROWS.map(function (i, k) {
        var r = SCROWS[i];
        return { ln: String((k + 1) * 10), coats: r[4], your: r[1], desc: r[2].replace(/,(?=\S)/, ', '), row: i + 2, prod: PROD[k], qtyNum: r[3], qty: r[3].toLocaleString('en-US'), dlv: '0', bal: r[3].toLocaleString('en-US'), status: 'In Progress' };
    });
    // The whole file: every row, this order's rows highlighted, the rest dimmed
    var file = [{ rh: '1', a: 'PO No.', b: 'Your Material No.', c: 'Description', d: 'Qty', e: 'UoM', f: 'Required Date', cls: 'xlHd' }];
    SCROWS.forEach(function (r, i) {
        file.push({ rh: String(i + 2), a: r[0], b: r[1], c: r[2], d: String(r[3]), e: 'PAA', f: '11.12.2026', cls: ORDER_ROWS.indexOf(i) !== -1 ? 'xlHl' : 'xlDim' });
    });
    modelOv.setData({ LINES: lines, FILE: file, SEL: {} });
}

function styleXl() {
    if (typeof tabXl === 'undefined') return;
    tabXl.getItems().forEach(function (oItem) {
        var ctx = oItem.getBindingContext('Ov');
        var row = ctx && ctx.getObject();
        if (!row) return;
        ['xlHd', 'xlHl', 'xlDim'].forEach(function (c) { oItem.removeStyleClass(c); });
        oItem.addStyleClass(row.cls);
    });
}

function paneLayout() { return sap.ui.Device.system.phone ? 'MidColumnFullScreen' : 'TwoColumnsBeginExpanded'; }
// Sets the FCL layout; the 58/42 split class is only on while two columns show, so closing animates normally
function setPane(l) {
    if (l === 'TwoColumnsBeginExpanded') fcl.addStyleClass('sc2ov_split'); else fcl.removeStyleClass('sc2ov_split');
    fcl.setLayout(l);
}
function setFull(on) {
    fileFull = on;
    btnFileFull.setIcon(on ? 'sap-icon://exit-full-screen' : 'sap-icon://full-screen');
    btnFileFull.setTooltip(on ? 'Exit full screen' : 'Full screen');
}
// Original file full screen: the file takes the whole page, scroll both ways
function toggleFull() { setFull(!fileFull); setPane(fileFull ? 'MidColumnFullScreen' : paneLayout()); }

// Line detail (design s05c): takes the file pane's place in the same FCL mid column
function showLine(k) {
    var l = modelOv.getProperty('/LINES/' + k);
    if (!l) return;
    selLine = k;
    modelOv.setProperty('/SEL', { title: 'Line ' + l.ln, pos: (k + 1) + ' of ' + ORDER_ROWS.length, rowTxt: '· row ' + l.row + ' of your file',
        your: l.your, desc: l.desc, qtyTxt: l.qty + ' PAA · 11.12.2026', coats: l.coats, prod: l.prod,
        price: PRICE.toFixed(3) + ' USD / PAA', net: (l.qtyNum * PRICE).toFixed(2) + ' USD', rdd: '11.12.2026' });
    var it = tabLines.getItems()[k]; if (it) tabLines.setSelectedItem(it, true);
    btnFile.setPressed(false); setFull(false);
    vbFileCard.setVisible(false); vbLineCard.setVisible(true);
    setPane(paneLayout());
    vbAside.setVisible(false);
}
function stepLine(d) { var k = selLine + d; if (k < 0 || k >= ORDER_ROWS.length) return; showLine(k); }
function closeLine() { selLine = -1; tabLines.removeSelections(true); vbLineCard.setVisible(false); vbFileCard.setVisible(true); setPane('OneColumn'); vbAside.setVisible(true); }

// Original file: a second column of the FlexibleColumnLayout; on a phone the FCL shows it full screen
function showFile(on) {
    setFull(false);
    if (on) {
        selLine = -1; tabLines.removeSelections(true); vbLineCard.setVisible(false); vbFileCard.setVisible(true);
        setPane(paneLayout());
        vbAside.setVisible(false);
    } else {
        setPane('OneColumn');
        vbAside.setVisible(true);
    }
}

initData();
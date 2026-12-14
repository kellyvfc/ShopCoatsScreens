// Announcement types -> InfoLabel colorScheme (single shared source of truth)
var COATS_TYPE_SCHEME = {
    'Announcement': 8,
    'New feature': 6
};

function coatsBuildAnnouncements() {
    var items = [
        {
            id: 'A1',
            type: 'Announcement',
            pinned: true,
            sortDate: '2026-11-20',
            date: '20 Nov 2026',
            title: 'Holiday closure, Coats Rejo',
            text: '24-26 December. Orders placed then are confirmed on 29 December.',
            hasImage: false
        },
        {
            id: 'A2',
            type: 'New feature',
            pinned: false,
            sortDate: '2026-11-18',
            date: '18 Nov 2026',
            title: 'Fix your order on screen before it goes to SAP',
            text: 'When you upload an order file, ShopCoats now reads it and shows each line next to what we understood. Fix anything unclear on screen, then send it to SAP. You no longer need to correct the file and upload it again.',
            hasImage: true
        },
        {
            id: 'A3',
            type: 'Announcement',
            pinned: false,
            sortDate: '2026-11-15',
            date: '15 Nov 2026',
            title: 'New shade card: Epic Tkt 120',
            text: 'The new Epic Tkt 120 shade card adds 48 shades from 1 December. Ask your Coats contact for a physical card.',
            hasImage: false
        },
        {
            id: 'A4',
            type: 'New feature',
            pinned: false,
            sortDate: '2026-11-10',
            date: '10 Nov 2026',
            title: 'Watch an order from the order view',
            text: 'Click the Watch star to follow an order on your Home.',
            hasImage: false
        },
        {
            id: 'A5',
            type: 'Announcement',
            pinned: false,
            sortDate: '2026-11-08',
            date: '8 Nov 2026',
            title: 'Planned maintenance',
            text: 'Sunday 30 November, 01:00-03:00 (WIB). ShopCoats will not be available.',
            hasImage: false
        }
    ];

    // Derive colorScheme from the shared type map - never hand-typed per row
    items.forEach(function (item) {
        item.colorScheme = COATS_TYPE_SCHEME[item.type] || 7;
    });

    // Pinned first, then newest by date
    items.sort(function (a, b) {
        if (a.pinned !== b.pinned) {
            return a.pinned ? -1 : 1;
        }
        return b.sortDate.localeCompare(a.sortDate);
    });

    return items;
}

function coatsInitData() {
    var items = coatsBuildAnnouncements();
    modelAnnouncements.setData({ ITEMS: items });

    // Strip text is CALCULATED from the same rows the panel shows
    var pinned = items.filter(function (i) { return i.pinned; })[0] || items[0];
    var full = 'Announcements (' + items.length + ') \u00b7 \uD83D\uDCCC ' +
        pinned.title + ': ' + pinned.text;

    msgAnnounce.setText(full);
    msgAnnouncePhone.setText('Announcements (' + items.length + ')');
}

function coatsOpenPanel() {
    dlgAnnouncements.open();
}

function coatsClosePanel() {
    dlgAnnouncements.close();
}

// Click outside (on the Popup block layer) closes the panel.
var coatsBlockLayerHandler = null;

function coatsGetBlockLayer() {
    return document.getElementById('sap-ui-blocklayer-popup');
}

function coatsAttachBlockLayerClose() {
    coatsDetachBlockLayerClose();

    var layer = coatsGetBlockLayer();
    if (!layer) {
        return;
    }

    coatsBlockLayerHandler = function () {
        coatsClosePanel();
    };
    layer.addEventListener('click', coatsBlockLayerHandler);
}

function coatsDetachBlockLayerClose() {
    if (!coatsBlockLayerHandler) {
        return;
    }

    var layer = coatsGetBlockLayer();
    if (layer) {
        layer.removeEventListener('click', coatsBlockLayerHandler);
    }
    coatsBlockLayerHandler = null;
}

// ===== Welcome strip (dynamic user + date) =====

// Company is mock data for now
var COATS_COMPANY = 'PT Long Rich Indonesia';

// First word of the launchpad user name, capitalised. Empty when unavailable.
function coatsGetFirstName() {
    var raw = '';
    if (typeof AppCache !== 'undefined' && AppCache && AppCache.userInfo && AppCache.userInfo.name) {
        raw = String(AppCache.userInfo.name);
    }

    var parts = raw.trim().split(' ');
    var first = '';
    var i;
    for (i = 0; i < parts.length; i++) {
        if (parts[i]) {
            first = parts[i];
            break;
        }
    }

    if (!first) {
        return '';
    }
    return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
}

// Local-time greeting: morning before 12:00, afternoon until 18:00, else evening
function coatsGetGreetingWord(hour) {
    if (hour < 12) {
        return 'Good morning';
    }
    if (hour < 18) {
        return 'Good afternoon';
    }
    return 'Good evening';
}

function coatsInitWelcome() {
    var now = new Date();
    var greeting = coatsGetGreetingWord(now.getHours());
    var firstName = coatsGetFirstName();

    if (firstName) {
        greeting = greeting + ', ' + firstName;
    }

    // Browser locale, e.g. "Tuesday 24 November"
    var weekday = now.toLocaleDateString(undefined, { weekday: 'long' });
    var day = now.toLocaleDateString(undefined, { day: 'numeric' });
    var month = now.toLocaleDateString(undefined, { month: 'long' });

    modelWelcome.setData({
        greeting: greeting,
        meta: COATS_COMPANY + ' \u00b7 ' + weekday + ' ' + day + ' ' + month
    });
}

// model.object does not auto-register - must be set before bindings resolve
sap.ui.getCore().setModel(modelWelcome, 'Welcome');

coatsInitWelcome();
coatsInitData();

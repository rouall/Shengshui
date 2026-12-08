/* ============================================
 * 站点导航中的“文章”入口随语言切换
 * 中文 → /journal.html
 * 英文 → /en/journal.html
 * 西/法/德/日 → 对应语言文章中心
 * 其他站点语言 → 回退英文文章中心
 * ============================================ */
(function () {
    'use strict';

    var MAP = {
        zh: '/journal.html',
        en: '/en/journal.html',
        es: '/es/journal.html',
        fr: '/fr/journal.html',
        de: '/de/journal.html',
        ja: '/ja/journal.html'
    };

    function sync() {
        var lang = (window.I18N && window.I18N.getLang && window.I18N.getLang()) || 'zh';
        var href = MAP[lang] || MAP.en;
        document.querySelectorAll('[data-i18n="nav.journal"]').forEach(function (link) {
            link.setAttribute('href', href);
        });
        document.querySelectorAll('[data-journal-link]').forEach(function (link) {
            link.setAttribute('href', href);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', sync);
    } else {
        sync();
    }
    document.addEventListener('languagechange', sync);
})();

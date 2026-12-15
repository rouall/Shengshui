/* ==========================================================
 * SHENGSHUI · Coffee 打赏入口与弹窗
 *
 * - 自动识别当前页面语言（localStorage > html lang > 浏览器）
 * - 首页注入到 .glass-nav 右侧链接组，内页注入到 .head-nav
 * - 弹窗：微信 / 支付宝收款码 + Stripe 美元支付
 * - 支持 Esc 关闭、点击遮罩关闭、Tab 焦点循环
 * ========================================================== */
(function () {
    'use strict';

    var DATA = window.SHENGSHUI_COFFEE_I18N || {};
    var LANGS = ['zh', 'en', 'es', 'fr', 'de', 'ja', 'ko', 'pt', 'ru', 'ar'];
    var STRIPE_URL = 'https://buy.stripe.com/fZubITeR23xM7rn73a5c402';
    var WECHAT_QR = '/resource/images/coffee/wechat-scan.png';
    var ALIPAY_QR = '/resource/images/coffee/alipay-scan.png';

    var CUP_ICON =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"' +
        ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M4 9h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z"/>' +
        '<path d="M16 10h2.2a2.3 2.3 0 0 1 0 4.6H16"/>' +
        '<path d="M8 5.6c0-.9.9-1.2.9-2.1M11.6 5.6c0-.9.9-1.2.9-2.1"/></svg>';

    var STRIPE_ICON =
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
        '<rect x="2.5" y="5.5" width="19" height="13" rx="2.5" fill="#ffffff"/>' +
        '<rect x="2.5" y="9" width="19" height="3.2" fill="#635BFF"/>' +
        '</svg>';

    function baseLang(tag) {
        return String(tag || '').toLowerCase().split(/[-_]/)[0];
    }

    function detectLang() {
        try {
            var saved = localStorage.getItem('shengshui_lang');
            if (saved && LANGS.indexOf(saved) !== -1) return saved;
        } catch (e) { /* 隐私模式忽略 */ }

        var htmlLang = baseLang(document.documentElement.lang);
        if (LANGS.indexOf(htmlLang) !== -1) return htmlLang;

        var list = (navigator.languages && navigator.languages.length)
            ? navigator.languages
            : [navigator.language];

        for (var i = 0; i < list.length; i++) {
            var code = baseLang(list[i]);
            if (LANGS.indexOf(code) !== -1) return code;
        }
        return 'zh';
    }

    var current = detectLang();

    function t(key) {
        var dict = DATA[current];
        if (dict && dict[key]) return dict[key];
        if (DATA.en && DATA.en[key]) return DATA.en[key];
        if (DATA.zh && DATA.zh[key]) return DATA.zh[key];
        return '';
    }

    /* ---------------- 导航入口 ---------------- */

    function injectEntry() {
        if (document.querySelector('.coffee-entry')) return;

        var entry = document.createElement('a');
        entry.className = 'coffee-entry';
        entry.href = '#';
        entry.setAttribute('role', 'button');
        entry.setAttribute('aria-haspopup', 'dialog');
        entry.setAttribute('aria-controls', 'coffee-modal');
        entry.setAttribute('aria-label', 'Coffee');
        entry.innerHTML = CUP_ICON + '<span class="coffee-entry-label">Coffee</span>';

        var glassNav = document.querySelector('.glass-nav');
        var glassGroup = glassNav ? glassNav.querySelector('div:last-of-type') : null;

        if (glassGroup) {
            glassGroup.appendChild(entry);
            return;
        }

        var headNav = document.querySelector('.head-nav');
        if (headNav) headNav.appendChild(entry);
    }

    /* ---------------- 弹窗结构 ---------------- */

    var backdrop = null;
    var modal = null;
    var closeBtn = null;
    var lastFocus = null;

    function qrPanel(name, imgSrc, hintKey, labelKey) {
        return '<div class="coffee-panel" id="coffee-panel-' + name + '" role="tabpanel"' +
            ' aria-labelledby="coffee-tab-' + name + '" data-coffee-panel="' + name + '" hidden>' +
            '<div class="coffee-qr-card">' +
            '<img src="' + imgSrc + '" alt="" data-coffee-alt="' + labelKey + '" loading="lazy" decoding="async">' +
            '</div>' +
            '<p class="coffee-qr-hint" data-coffee="' + hintKey + '"></p>' +
            '</div>';
    }

    function buildModal() {
        if (document.getElementById('coffee-modal')) {
            backdrop = document.getElementById('coffee-modal');
            modal = backdrop.querySelector('.coffee-modal');
            closeBtn = backdrop.querySelector('.coffee-close');
            return;
        }

        backdrop = document.createElement('div');
        backdrop.className = 'coffee-backdrop';
        backdrop.id = 'coffee-modal';
        backdrop.setAttribute('role', 'dialog');
        backdrop.setAttribute('aria-modal', 'true');
        backdrop.setAttribute('aria-labelledby', 'coffee-title');
        backdrop.setAttribute('aria-hidden', 'true');

        backdrop.innerHTML =
            '<div class="coffee-modal">' +
                '<div class="coffee-head">' +
                    '<div>' +
                        '<div class="coffee-title" id="coffee-title" data-coffee="title"></div>' +
                        '<p class="coffee-sub" data-coffee="subtitle"></p>' +
                    '</div>' +
                    '<button type="button" class="coffee-close" data-coffee-close aria-label="">&times;</button>' +
                '</div>' +
                '<div class="coffee-tabs" role="tablist">' +
                    '<button type="button" class="coffee-tab" role="tab" id="coffee-tab-wechat"' +
                    ' aria-controls="coffee-panel-wechat" aria-selected="false" data-coffee-tab="wechat"' +
                    ' data-coffee="tabWechat"></button>' +
                    '<button type="button" class="coffee-tab" role="tab" id="coffee-tab-alipay"' +
                    ' aria-controls="coffee-panel-alipay" aria-selected="false" data-coffee-tab="alipay"' +
                    ' data-coffee="tabAlipay"></button>' +
                    '<button type="button" class="coffee-tab" role="tab" id="coffee-tab-stripe"' +
                    ' aria-controls="coffee-panel-stripe" aria-selected="false" data-coffee-tab="stripe"' +
                    ' data-coffee="tabStripe"></button>' +
                '</div>' +
                qrPanel('wechat', WECHAT_QR, 'scanWechat', 'tabWechat') +
                qrPanel('alipay', ALIPAY_QR, 'scanAlipay', 'tabAlipay') +
                '<div class="coffee-panel" id="coffee-panel-stripe" role="tabpanel"' +
                ' aria-labelledby="coffee-tab-stripe" data-coffee-panel="stripe" hidden>' +
                    '<div class="coffee-stripe">' +
                        '<a class="coffee-stripe-btn" href="' + STRIPE_URL + '"' +
                        ' target="_blank" rel="noopener noreferrer">' +
                            '<span class="coffee-stripe-main">' +
                                '<span class="coffee-stripe-mark">' + STRIPE_ICON + '</span>' +
                                '<span class="coffee-stripe-text">' +
                                    '<span class="coffee-stripe-name" data-coffee="stripeName"></span>' +
                                    '<span class="coffee-stripe-desc" data-coffee="stripeDesc"></span>' +
                                '</span>' +
                            '</span>' +
                            '<span class="coffee-stripe-tag">USD</span>' +
                        '</a>' +
                        '<p class="coffee-stripe-hint" data-coffee="stripeHint"></p>' +
                        '<div class="coffee-cards" aria-hidden="true">' +
                            '<span>VISA</span><span>Mastercard</span><span>AMEX</span>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
                '<p class="coffee-thanks" data-coffee="thanks"></p>' +
            '</div>';

        document.body.appendChild(backdrop);
        modal = backdrop.querySelector('.coffee-modal');
        closeBtn = backdrop.querySelector('.coffee-close');
    }

    /* ---------------- 文案渲染 ---------------- */

    function renderText() {
        if (!backdrop) return;

        backdrop.querySelectorAll('[data-coffee]').forEach(function (node) {
            var value = t(node.getAttribute('data-coffee'));
            if (value) node.textContent = value;
        });

        backdrop.querySelectorAll('[data-coffee-alt]').forEach(function (img) {
            var label = t(img.getAttribute('data-coffee-alt'));
            if (label) img.alt = label + ' QR';
        });

        if (closeBtn) closeBtn.setAttribute('aria-label', t('close') || 'Close');
    }

    /* ---------------- 切换与开关 ---------------- */

    var activeTab = null;

    function selectTab(name) {
        if (!backdrop) return;
        activeTab = name;

        backdrop.querySelectorAll('[data-coffee-tab]').forEach(function (btn) {
            var on = btn.getAttribute('data-coffee-tab') === name;
            btn.setAttribute('aria-selected', on ? 'true' : 'false');
            btn.setAttribute('tabindex', on ? '0' : '-1');
        });

        backdrop.querySelectorAll('[data-coffee-panel]').forEach(function (panel) {
            var on = panel.getAttribute('data-coffee-panel') === name;
            if (on) panel.removeAttribute('hidden');
            else panel.setAttribute('hidden', '');
        });
    }

    function defaultTab() {
        return current === 'zh' ? 'wechat' : 'stripe';
    }

    function isOpen() {
        return !!(backdrop && backdrop.classList.contains('show'));
    }

    function openModal() {
        if (!backdrop) return;
        lastFocus = document.activeElement;
        renderText();
        selectTab(defaultTab());
        backdrop.classList.add('show');
        backdrop.setAttribute('aria-hidden', 'false');
        document.body.classList.add('coffee-lock');
        window.requestAnimationFrame(function () {
            if (closeBtn) closeBtn.focus();
        });
    }

    function closeModal() {
        if (!backdrop || !isOpen()) return;
        backdrop.classList.remove('show');
        backdrop.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('coffee-lock');
        if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
        lastFocus = null;
    }

    function focusables() {
        if (!modal) return [];
        return Array.prototype.filter.call(
            modal.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])'),
            function (node) {
                return !node.hasAttribute('disabled') && !node.closest('[hidden]');
            }
        );
    }

    function trapTab(event) {
        var list = focusables();
        if (!list.length) return;
        var first = list[0];
        var last = list[list.length - 1];
        var active = document.activeElement;

        if (event.shiftKey && (active === first || !modal.contains(active))) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && (active === last || !modal.contains(active))) {
            event.preventDefault();
            first.focus();
        }
    }

    /* ---------------- 事件绑定 ---------------- */

    function bind() {
        var entry = document.querySelector('.coffee-entry');
        if (entry) {
            entry.addEventListener('click', function (event) {
                event.preventDefault();
                openModal();
            });
        }

        closeBtn.addEventListener('click', closeModal);

        backdrop.addEventListener('click', function (event) {
            if (event.target === backdrop) closeModal();
        });

        var tabs = Array.prototype.slice.call(backdrop.querySelectorAll('[data-coffee-tab]'));
        tabs.forEach(function (btn) {
            btn.addEventListener('click', function () {
                selectTab(btn.getAttribute('data-coffee-tab'));
            });

            /* 方向键在三个支付方式之间移动（ARIA tabs 模式） */
            btn.addEventListener('keydown', function (event) {
                var index = tabs.indexOf(btn);
                var next = null;

                if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                    next = tabs[(index + 1) % tabs.length];
                } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                    next = tabs[(index - 1 + tabs.length) % tabs.length];
                } else if (event.key === 'Home') {
                    next = tabs[0];
                } else if (event.key === 'End') {
                    next = tabs[tabs.length - 1];
                }

                if (!next) return;
                event.preventDefault();
                selectTab(next.getAttribute('data-coffee-tab'));
                next.focus();
            });
        });

        document.addEventListener('keydown', function (event) {
            if (!isOpen()) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                closeModal();
            } else if (event.key === 'Tab') {
                trapTab(event);
            }
        });

        /* 首页语言切换（i18n.js 会派发 languagechange） */
        document.addEventListener('languagechange', function (event) {
            var lang = event && event.detail && event.detail.lang;
            current = (lang && LANGS.indexOf(lang) !== -1) ? lang : detectLang();
            renderText();
        });
    }

    function init() {
        injectEntry();
        buildModal();
        renderText();
        bind();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

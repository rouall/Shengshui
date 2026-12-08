/* ============================================
 * SHENGSHUI · 水知识多语言配置
 * 语言顺序：中文 → English → Español → Français → Deutsch → 日本語
 * 新增语言时，在这里追加条目，并在各文章数据中补齐对应语言内容。
 * ============================================ */

module.exports = [
    {
        code: 'zh',
        htmlLang: 'zh-CN',
        label: '中文',
        short: '中',
        dir: 'ltr',
        hubPath: '/journal.html',
        prefix: '/journal'
    },
    {
        code: 'en',
        htmlLang: 'en',
        label: 'English',
        short: 'EN',
        dir: 'ltr',
        hubPath: '/en/journal.html',
        prefix: '/en/journal'
    },
    {
        code: 'es',
        htmlLang: 'es',
        label: 'Español',
        short: 'ES',
        dir: 'ltr',
        hubPath: '/es/journal.html',
        prefix: '/es/journal'
    },
    {
        code: 'fr',
        htmlLang: 'fr',
        label: 'Français',
        short: 'FR',
        dir: 'ltr',
        hubPath: '/fr/journal.html',
        prefix: '/fr/journal'
    },
    {
        code: 'de',
        htmlLang: 'de',
        label: 'Deutsch',
        short: 'DE',
        dir: 'ltr',
        hubPath: '/de/journal.html',
        prefix: '/de/journal'
    },
    {
        code: 'ja',
        htmlLang: 'ja',
        label: '日本語',
        short: 'JA',
        dir: 'ltr',
        hubPath: '/ja/journal.html',
        prefix: '/ja/journal'
    }
];

/* ============================================
 * SHENGSHUI · 水知识静态页面生成器
 *
 * 运行：node scripts/build-journal.js
 * 输入：journal/data/*.js
 * 输出：
 *   /journal/<slug>.html          （中文）
 *   /en/journal/<slug>.html       （英文）
 *   /es/journal/<slug>.html       （西语）
 *   /fr/journal/<slug>.html       （法语）
 *   /de/journal/<slug>.html       （德语）
 *   /ja/journal/<slug>.html       （日语）
 *   /journal.html, /en/journal.html, /es/journal.html ...
 *
 * 说明：既有三篇中英文章保持手写页面不变，本脚本只生成新增文章与六语文章中心。
 * ============================================ */

const fs = require('fs');
const path = require('path');
const { languages, legacy, articles } = require('../journal/data');
const { shareBar } = require('./share');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://shengshui.com';
// 手工页面（首页、选水指南）不随文章发布变化，改动时手动更新此日期
const STATIC_LASTMOD = '2026-12-15';

// 某个语种下最近一篇内容的日期，用于生成中心页与首页的 lastmod
function latestDateFor(langCode) {
    const dates = articles
        .filter((a) => a.available.includes(langCode))
        .map((a) => a.updated || a.date)
        .concat(legacy.filter((a) => a.available.includes(langCode)).map((a) => a.updated || a.date))
        .sort();
    return dates[dates.length - 1];
}

// ---------- RSS 订阅 ----------

const FEED_TITLE = {
    zh: 'SHENGSHUI 水知识专栏',
    en: 'SHENGSHUI Water Journal',
    es: 'SHENGSHUI · Artículos sobre el agua',
    fr: 'SHENGSHUI · Articles sur l’eau',
    de: 'SHENGSHUI · Wasserwissen',
    ja: 'SHENGSHUI 水の知識'
};

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function feedTitle(lang) {
    return FEED_TITLE[lang.code] || FEED_TITLE.en;
}

function feedPath(lang) {
    return lang.code === 'zh' ? '/feed.xml' : `/${lang.code}/feed.xml`;
}

function xmlEsc(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

// RSS 2.0 要求 RFC 822 时间格式
function rfc822(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return `${DAYS_SHORT[dt.getUTCDay()]}, ${String(d).padStart(2, '0')} ${MONTHS_SHORT[m - 1]} ${y} 00:00:00 +0000`;
}

function writeFeeds() {
    languages.forEach((lang) => {
        const ui = UI[lang.code];
        const items = articles
            .concat(legacy)
            .filter((a) => a.available.includes(lang.code))
            .map((a) => ({
                url: SITE + (articles.includes(a) ? articlePath(lang, a.slug) : legacyPath(lang, a.slug)),
                title: a.title[lang.code],
                description: a.description[lang.code],
                category: a.category[lang.code],
                date: a.date
            }))
            .sort((a, b) => b.date.localeCompare(a.date));

        const entries = items.map((item) => `    <item>
      <title>${xmlEsc(item.title)}</title>
      <link>${xmlEsc(item.url)}</link>
      <guid isPermaLink="true">${xmlEsc(item.url)}</guid>
      <pubDate>${rfc822(item.date)}</pubDate>
      <category>${xmlEsc(item.category)}</category>
      <description>${xmlEsc(item.description)}</description>
    </item>`).join('\n');

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xmlEsc(feedTitle(lang))}</title>
    <link>${SITE}${lang.hubPath}</link>
    <description>${xmlEsc(ui.hubDescription)}</description>
    <language>${lang.htmlLang}</language>
    <lastBuildDate>${rfc822(items[0] ? items[0].date : STATIC_LASTMOD)}</lastBuildDate>
    <atom:link href="${SITE}${feedPath(lang)}" rel="self" type="application/rss+xml"/>
${entries}
  </channel>
</rss>
`;
        writeFile(feedPath(lang), xml);
        console.log(`wrote ${feedPath(lang)} (${items.length} items)`);
    });
}

const MONTHS = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
    de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
};

function dateDot(iso) {
    return iso.replace(/-/g, '.');
}

function formatDate(iso, code) {
    const [y, m, d] = iso.split('-').map(Number);
    if (code === 'zh') return `${y} 年 ${m} 月 ${d} 日`;
    if (code === 'ja') return `${y}年${m}月${d}日`;
    if (code === 'en') return `${MONTHS.en[m - 1]} ${d}, ${y}`;
    if (code === 'es') return `${d} de ${MONTHS.es[m - 1]} de ${y}`;
    if (code === 'fr') return `${d} ${MONTHS.fr[m - 1]} ${y}`;
    if (code === 'de') return `${d}. ${MONTHS.de[m - 1]} ${y}`;
    return iso;
}

const OG_LOCALE = {
    zh: 'zh_CN',
    en: 'en_US',
    es: 'es_ES',
    fr: 'fr_FR',
    de: 'de_DE',
    ja: 'ja_JP'
};

// hubNote 为内部编辑准则文案：仅约束选题与写作，刻意不在页面渲染，读者不可见
const UI = {
    zh: {
        home: '首页',
        skip: '跳到正文',
        navAria: '站点导航',
        breadcrumb: '面包屑',
        about: '关于',
        editorialPolicy: '编辑原则',
        aboutPath: '/about.html',
        products: '选水',
        journal: '文章',
        read: '阅读文章',
        allArticles: '全部文章',
        continueReading: '继续阅读',
        sources: '参考资料',
        faq: '常见问题',
        keyPoints: '本文要点',
        toc: '本文目录',
        by: 'SHENGSHUI 编辑部',
        relatedKicker: '相关阅读',
        productKicker: '选水指南',
        productTitle: '按场景找到适合你的水',
        productText: '不挂商品链接，只解释水型与标签。',
        viewProducts: '打开选水指南',
        hubKicker: 'Water Journal · 水知识',
        hubTitle: '把一杯水，讲清楚',
        hubDescription: 'SHENGSHUI 水知识专栏：用国家标准、水质指标与食品科学解释一瓶水。',
        hubIntro: '水是日常之物，但货架上的说法常常互相矛盾。这个专栏只做一件事：用国家标准、公开水质数据和食品科学，把“矿泉水、天然水、纯净水”“TDS、硬度、pH”“气泡水”这些概念拆开讲清楚。不神化，也不贬低，让你在付钱之前知道自己在买什么。',
        hubNote: '<strong>编辑原则：</strong>优先引用现行国家标准（GB 8537-2018、GB 19298-2014、GB 5749-2022）与 WHO、FDA、欧盟等公开资料；区分“标准要求”“行业惯例”与“个人感受”；不写疾病治疗承诺，不把营销概念当成科学结论。每篇文章末尾附参考资料，方便核查。',
        whereStart: '从哪一篇开始？',
        whereStartText: '如果你只想快速做购买决定，先读《矿泉水、天然水、纯净水的区别》；如果你已经有一瓶水在手，想看懂背面的数字，直接读《读懂水质标签》；如果你在餐厅或超市挑气泡水，从《气泡水的科学》开始。后面的文章分别讲水源地地质、矿物质吸收、灌装包装、泡茶与冲咖啡、水概念拆解、家庭净水、隔夜水与千滚水、婴儿冲调、贵的水贵在哪、微塑料、四地标准对比、专业品水与配餐、运动补水、厨房用水、滤芯维护与自来水诊断、瓶装水碳足迹、水源保护区制度、服药用水。',
        selection: '从知识到选择',
        selectionText: '看懂标签之后，可以用选水指南按场景找到适合自己的水型：日常饮用、佐餐气泡水、泡茶与冲咖啡用水。页面不挂商品链接，也不做付费排名。',
        disclaimer: '本文基于公开的国家标准、行业指南与科研资料整理，用于食品科学科普，不构成医疗、营养或诊疗建议。特殊人群（婴幼儿、孕妇、肾病患者、高血压患者等）请遵医嘱。标准数值以正式发布文本为准。',
        langLabel: '语言',
        latest: '最新',
        readTime: '阅读时间',
        share: '分享这篇文章',
        shareFoot: '觉得有用？分享给需要的人',
        hubAll: '全部文章',
        moreLanguagesNote: '新文章目前优先提供中文 / English；西、法、德、日版本会按批次补齐。',
        copyright: 'Copyright ©2027 Shengshui All Rights Reserved.'
    },
    en: {
        home: 'Home',
        skip: 'Skip to content',
        navAria: 'Site navigation',
        breadcrumb: 'Breadcrumb',
        contact: 'Contact',
        about: 'About',
        editorialPolicy: 'Editorial policy',
        aboutPath: '/en/about.html',
        products: 'Water Guide',
        journal: 'Journal',
        read: 'Read article',
        allArticles: 'All articles',
        continueReading: 'Continue reading',
        sources: 'References',
        faq: 'Frequently asked questions',
        keyPoints: 'Key points',
        toc: 'Contents',
        by: 'SHENGSHUI Editorial',
        relatedKicker: 'Related reading',
        productKicker: 'Water Guide',
        productTitle: 'Find the water that fits your occasion',
        productText: 'No product links; just water styles and labels.',
        viewProducts: 'Open the water guide',
        hubKicker: 'Water Journal',
        hubTitle: 'Water, explained clearly',
        hubDescription: 'SHENGSHUI Water Journal: explaining a bottle of water through standards, water quality and food science.',
        hubIntro: 'Water is an everyday thing, yet the claims on the shelf often contradict one another. This journal does one thing: uses national standards, public water-quality data and food science to explain what “mineral water,” “natural water,” “purified water,” TDS, hardness, pH and “sparkling water” actually mean. No mystification, no dismissal—just enough clarity to know what you are paying for.',
        hubNote: '<strong>Editorial policy:</strong> we prioritize current national standards (GB 8537-2018, GB 19298-2014, GB 5749-2022) and public references from WHO, FDA and the EU; we distinguish “standard requirements,” “industry practice” and “personal perception”; we do not make medical claims or present marketing concepts as science. References are listed at the end of every article.',
        whereStart: 'Where to start',
        whereStartText: 'If you want a quick buying decision, start with “Mineral, Natural, Purified.” If you already have a bottle in hand and want to understand the numbers, go straight to “How to Read a Water Label.” If you are choosing sparkling water for a restaurant or a grocery run, start with “The Science of Sparkling Water.” The remaining articles cover source geology, mineral absorption, filling and packaging, brewing water for tea and coffee, water claims, home water treatment, overnight and reboiled water, infant formula water, why expensive water costs more, microplastics, standards comparison, professional tasting and pairing, sports hydration, kitchen water, filter maintenance and tap-water diagnosis, bottled water carbon footprint, source protection systems, and medication water.',
        selection: 'From knowledge to choice',
        selectionText: 'Once the label makes sense, use the water guide to find the style that fits your occasion: everyday drinking, table sparkling water, and water for tea or coffee. The page carries no product links and no paid rankings.',
        disclaimer: 'This article is based on public national standards, industry guidance and scientific literature. It is intended for food-science education and is not medical, nutritional or diagnostic advice. Special groups (infants, pregnant women, patients with kidney disease or hypertension) should follow medical advice. Official standard texts prevail over this summary.',
        langLabel: 'Language',
        latest: 'New',
        readTime: 'Read time',
        share: 'Share this article',
        shareFoot: 'Found this useful? Share it with someone who needs it',
        hubAll: 'All articles',
        moreLanguagesNote: 'New articles are published in Chinese and English first; Spanish, French, German and Japanese versions follow in batches.',
        copyright: 'Copyright ©2027 Shengshui All Rights Reserved.'
    },
    es: {
        home: 'Inicio',
        skip: 'Saltar al contenido',
        navAria: 'Navegación del sitio',
        breadcrumb: 'Ruta de navegación',
        about: 'Acerca de',
        editorialPolicy: 'Política editorial',
        aboutPath: '/en/about.html',
        products: 'Guía de agua',
        journal: 'Artículos',
        read: 'Leer artículo',
        allArticles: 'Todos los artículos',
        continueReading: 'Seguir leyendo',
        sources: 'Referencias',
        faq: 'Preguntas frecuentes',
        keyPoints: 'Puntos clave',
        toc: 'Contenido',
        by: 'Redacción SHENGSHUI',
        relatedKicker: 'Lecturas relacionadas',
        productKicker: 'Guía de agua',
        productTitle: 'Encuentra el agua que encaja con tu ocasión',
        productText: 'Sin enlaces de productos; solo estilos de agua y etiquetas.',
        viewProducts: 'Abrir la guía',
        hubKicker: 'Water Journal · Cultura del agua',
        hubTitle: 'El agua, explicada con claridad',
        hubDescription: 'Water Journal de SHENGSHUI: el agua explicada con normas, calidad y ciencia de los alimentos.',
        hubIntro: 'El agua es cotidiana, pero las afirmaciones del estante se contradicen. Este diario hace una cosa: explicar con normas nacionales, datos públicos y ciencia de los alimentos qué significan «agua mineral», «agua natural», «agua purificada», TDS, dureza, pH y «agua con gas». Sin mistificar ni despreciar; solo claridad para saber qué se paga.',
        hubNote: '<strong>Política editorial:</strong> priorizamos las normas nacionales vigentes (GB 8537-2018, GB 19298-2014, GB 5749-2022) y referencias públicas de la OMS, la FDA y la UE; distinguimos «requisito normativo», «práctica del sector» y «percepción personal»; no hacemos afirmaciones médicas ni presentamos conceptos de marketing como ciencia. Cada artículo incluye referencias.',
        whereStart: '¿Por dónde empezar?',
        whereStartText: 'Si quiere una decisión rápida, empiece por «Agua para té y café» o «El agua en casa». Si le interesan los conceptos, lea «Agua de clúster pequeño...»; si quiere entender el origen, empiece por «La geología de un manantial». Los demás artículos tratan geología, minerales, envasado, agua de infusión, afirmaciones, tratamiento doméstico, agua de un día para otro, fórmula infantil, precio del agua, microplásticos, comparación de normas, cata y maridaje, hidratación deportiva, agua de cocina, mantenimiento de filtros y diagnóstico del agua del grifo, huella de carbono del agua embotellada, protección de fuentes y agua para medicamentos.',
        selection: 'Del conocimiento a la elección',
        selectionText: 'Cuando la etiqueta tenga sentido, use la guía para encontrar el estilo de agua que encaja con su ocasión: consumo diario, agua con gas para la mesa y agua para té o café. La página no incluye enlaces de productos ni rankings pagados.',
        disclaimer: 'Este artículo se basa en normas nacionales, guías del sector y literatura científica públicas. Tiene fines educativos sobre ciencia de los alimentos y no constituye consejo médico, nutricional ni diagnóstico. Los grupos especiales (lactantes, embarazadas, pacientes renales o hipertensos) deben seguir el consejo médico. El texto oficial de las normas prevalece.',
        langLabel: 'Idioma',
        latest: 'Nuevo',
        readTime: 'Tiempo de lectura',
        share: 'Compartir este artículo',
        shareFoot: '¿Te ha resultado útil? Compártelo con quien lo necesite',
        hubAll: 'Todos los artículos',
        moreLanguagesNote: 'Los artículos más recientes se publican primero en chino e inglés; las versiones en español se añadirán por lotes.',
        copyright: 'Copyright ©2027 Shengshui All Rights Reserved.'
    },
    fr: {
        home: 'Accueil',
        skip: 'Aller au contenu',
        navAria: 'Navigation du site',
        breadcrumb: 'Fil d’Ariane',
        contact: 'Contact',
        about: 'À propos',
        editorialPolicy: 'Charte éditoriale',
        aboutPath: '/en/about.html',
        products: 'Guide de l’eau',
        journal: 'Articles',
        read: 'Lire l’article',
        allArticles: 'Tous les articles',
        continueReading: 'Poursuivre la lecture',
        sources: 'Références',
        faq: 'Questions fréquentes',
        keyPoints: 'Points clés',
        toc: 'Sommaire',
        by: 'Rédaction SHENGSHUI',
        relatedKicker: 'À lire aussi',
        productKicker: 'Guide de l’eau',
        productTitle: 'Trouvez l’eau adaptée à votre occasion',
        productText: 'Pas de liens produits ; seulement des styles d’eau et des étiquettes.',
        viewProducts: 'Ouvrir le guide',
        hubKicker: 'Water Journal · Culture de l’eau',
        hubTitle: 'L’eau, expliquée clairement',
        hubDescription: 'Water Journal de SHENGSHUI : l’eau expliquée avec les normes, la qualité et la science des aliments.',
        hubIntro: 'L’eau est un objet du quotidien, mais les affirmations en rayon se contredisent. Ce journal fait une chose : expliquer avec les normes nationales, des données publiques et la science des aliments ce que signifient « eau minérale », « eau naturelle », « eau purifiée », TDS, dureté, pH et « eau pétillante ». Sans mythifier ni dénigrer ; juste assez de clarté pour savoir ce que l’on paie.',
        hubNote: '<strong>Politique éditoriale :</strong> nous privilégions les normes nationales en vigueur (GB 8537-2018, GB 19298-2014, GB 5749-2022) et les références publiques de l’OMS, de la FDA et de l’UE ; nous distinguons « exigence normative », « pratique du secteur » et « perception personnelle » ; nous ne faisons pas d’allégations médicales et ne présentons pas des concepts marketing comme de la science. Chaque article cite ses références.',
        whereStart: 'Par où commencer ?',
        whereStartText: 'Pour une décision rapide, commencez par « L’eau pour le thé et le café » ou « L’eau à la maison ». Pour les concepts, lisez « Eau à petits clusters… » ; pour l’origine, commencez par « La géologie d’une source ». Les autres articles traitent géologie, minéraux, conditionnement, eau d’infusion, allégations, traitement domestique, eau de la veille, préparation infantile, prix de l’eau, microplastiques, comparaison des normes, dégustation/accords, hydratation sportive, eau de cuisine, entretien des filtres/diagnostic de l’eau du robinet, empreinte carbone de l’eau embouteillée, protection des sources et eau pour médicaments.',
        selection: 'Du savoir au choix',
        selectionText: 'Une fois l’étiquette comprise, utilisez le guide pour trouver le style d’eau adapté à votre occasion : eau du quotidien, eau pétillante à table et eau pour le thé ou le café. La page ne contient ni liens produits ni classements payants.',
        disclaimer: 'Cet article s’appuie sur des normes nationales, des guides sectoriels et la littérature scientifique publics. Il a une finalité éducative en science des aliments et ne constitue pas un conseil médical, nutritionnel ou diagnostique. Les groupes particuliers (nourrissons, femmes enceintes, patients rénaux ou hypertendus) doivent suivre l’avis médical. Le texte officiel des normes prévaut.',
        langLabel: 'Langue',
        latest: 'Nouveau',
        readTime: 'Temps de lecture',
        share: 'Partager cet article',
        shareFoot: 'Utile ? Partagez-le avec quelqu’un qui en a besoin',
        hubAll: 'Tous les articles',
        moreLanguagesNote: 'Les articles les plus récents paraissent d’abord en chinois et en anglais ; les versions françaises suivront par lots.',
        copyright: 'Copyright ©2027 Shengshui All Rights Reserved.'
    },
    de: {
        home: 'Startseite',
        skip: 'Zum Inhalt springen',
        navAria: 'Seitennavigation',
        breadcrumb: 'Navigationspfad',
        about: 'Über uns',
        editorialPolicy: 'Redaktionelle Grundsätze',
        aboutPath: '/en/about.html',
        products: 'Wasserratgeber',
        journal: 'Journal',
        read: 'Artikel lesen',
        allArticles: 'Alle Artikel',
        continueReading: 'Weiterlesen',
        sources: 'Quellen',
        faq: 'Häufige Fragen',
        keyPoints: 'Kernpunkte',
        toc: 'Inhalt',
        by: 'SHENGSHUI Redaktion',
        relatedKicker: 'Weiterlesen',
        productKicker: 'Wasserratgeber',
        productTitle: 'Finde das Wasser für deinen Anlass',
        productText: 'Keine Produktlinks; nur Wasserstile und Etiketten.',
        viewProducts: 'Wasserratgeber öffnen',
        hubKicker: 'Water Journal · Wasserwissen',
        hubTitle: 'Wasser, klar erklärt',
        hubDescription: 'SHENGSHUI Water Journal: Wasser erklärt mit Normen, Wasserqualität und Lebensmittelwissenschaft.',
        hubIntro: 'Wasser ist alltäglich, doch die Aussagen im Regal widersprechen sich. Dieses Journal tut eines: Mit nationalen Normen, öffentlichen Wasserqualitätsdaten und Lebensmittelwissenschaft erklären, was „Mineralwasser“, „natürliches Wasser“, „gereinigtes Wasser“, TDS, Härte, pH und „Sprudelwasser“ bedeuten. Ohne Mystifizierung, ohne Abwertung – nur genug Klarheit, um zu wissen, wofür man zahlt.',
        hubNote: '<strong>Redaktionelle Leitlinie:</strong> Wir priorisieren aktuelle nationale Normen (GB 8537-2018, GB 19298-2014, GB 5749-2022) und öffentliche Referenzen von WHO, FDA und EU; wir unterscheiden „Normanforderung“, „Branchenpraxis“ und „persönliche Wahrnehmung“; wir machen keine medizinischen Aussagen und stellen Marketingkonzepte nicht als Wissenschaft dar. Jeder Artikel nennt seine Quellen.',
        whereStart: 'Wo anfangen?',
        whereStartText: 'Für eine schnelle Entscheidung beginnen Sie mit „Wasser für Tee und Kaffee“ oder „Wasser zu Hause“. Für Konzepte lesen Sie „Kleinstcluster-Wasser …“; für die Herkunft beginnen Sie mit „Die Geologie einer Wasserquelle“. Die übrigen Artikel behandeln Geologie, Mineralstoffe, Verpackung, Aufgusswasser, Aussagen, Wasseraufbereitung zu Hause, Wasser über Nacht, Säuglingsnahrung, Wasserpreise, Mikroplastik, Normenvergleich, Verkostung und Speisenbegleitung, Sport-Hydration, Küchenwasser, Filterwartung und Leitungswasser-Diagnose, CO₂-Fußabdruck von Flaschenwasser, Quellenschutz und Wasser für Medikamente.',
        selection: 'Vom Wissen zur Wahl',
        selectionText: 'Wenn das Etikett klar ist, finden Sie mit dem Wasserratgeber den passenden Wasserstil: Alltag, Sprudelwasser am Tisch und Wasser für Tee oder Kaffee. Die Seite enthält keine Produktlinks und keine bezahlten Rankings.',
        disclaimer: 'Dieser Artikel basiert auf öffentlichen nationalen Normen, Branchenleitlinien und wissenschaftlicher Literatur. Er dient der lebensmittelwissenschaftlichen Bildung und ist keine medizinische, ernährungsbezogene oder diagnostische Beratung. Besondere Gruppen (Säuglinge, Schwangere, Nieren- oder Bluthochdruckpatienten) sollten ärztlichen Rat befolgen. Der offizielle Normtext ist maßgeblich.',
        langLabel: 'Sprache',
        latest: 'Neu',
        readTime: 'Lesezeit',
        share: 'Diesen Artikel teilen',
        shareFoot: 'Hilfreich? Teilen Sie diesen Artikel mit anderen',
        hubAll: 'Alle Artikel',
        moreLanguagesNote: 'Die neuesten Artikel erscheinen zuerst auf Chinesisch und Englisch; deutsche Fassungen folgen in Chargen.',
        copyright: 'Copyright ©2027 Shengshui All Rights Reserved.'
    },
    ja: {
        home: 'ホーム',
        skip: '本文へスキップ',
        navAria: 'サイトナビゲーション',
        breadcrumb: 'パンくずリスト',
        about: 'このサイトについて',
        editorialPolicy: '編集方針',
        aboutPath: '/en/about.html',
        products: '水選び',
        journal: '記事',
        read: '記事を読む',
        allArticles: 'すべての記事',
        continueReading: '続きを読む',
        sources: '参考文献',
        faq: 'よくある質問',
        keyPoints: 'この記事の要点',
        toc: '目次',
        by: 'SHENGSHUI 編集部',
        relatedKicker: '関連記事',
        productKicker: '水選びガイド',
        productTitle: 'シーンに合う水を見つける',
        productText: '商品リンクなし。水のタイプとラベルだけを説明します。',
        viewProducts: '水選びガイドを開く',
        hubKicker: 'Water Journal · 水の知識',
        hubTitle: '一杯の水を、わかりやすく',
        hubDescription: 'SHENGSHUI Water Journal：基準・水質・食品科学で一本の水を説明します。',
        hubIntro: '水は日常のものですが、棚に並ぶ説明はしばしば矛盾しています。このコラムは一つだけことをします。国家基準、公開されている水質データ、食品科学を使って、「ミネラルウォーター」「天然水」「純水」「TDS」「硬度」「pH」「炭酸水」といった概念を分解して説明します。神格化もせず、否定もしません。お金を払う前に、何を買うのかを知るための明確さです。',
        hubNote: '<strong>編集方針：</strong>現行の国家基準（GB 8537-2018、GB 19298-2014、GB 5749-2022）とWHO・FDA・EUの公開資料を優先します。「基準の要求」「業界慣行」「個人の感覚」を区別し、疾病治療の約束や、マーケティング概念を科学結論として扱うことはしません。各記事の末尾に参考文献を掲載します。',
        whereStart: 'どこから読む？',
        whereStartText: '購入判断を急ぐなら「お茶とコーヒーの水」か「家庭の水の選び方」から。概念を知りたいなら「小分子水・酸素水・氷河水・水素水」、水源を知りたいなら「水源地の地質学」から。現在の記事では、地質、ミネラル、包装、抽出用水、表示の検証、家庭の水処理、前夜の水、乳児用調製粉乳、水の価格、マイクロプラスチック、基準比較、テイスティングと食事の組み合わせ、運動時の水分補給、キッチンの水、フィルター管理と水道水の診断、ボトル水の炭素排出、水源保護制度、薬を飲むときの水を扱っています。',
        selection: '知識から選択へ',
        selectionText: 'ラベルが読めたら、水選びガイドでシーンに合う水のタイプを見つけましょう。日常水、食卓の炭酸水、お茶やコーヒー用の水。商品リンクや有料ランキングはありません。',
        disclaimer: '本記事は公開されている国家基準、業界ガイド、科学文献に基づく食品科学の解説であり、医療・栄養・診断上の助言ではありません。乳幼児、妊婦、腎臓病や高血圧のある方は医師の指示に従ってください。基準の数値は正式な本文によります。',
        langLabel: '言語',
        latest: '新着',
        readTime: '読了時間',
        share: 'この記事を共有',
        shareFoot: '役に立ったら、必要な人にシェアしてください',
        hubAll: 'すべての記事',
        moreLanguagesNote: '新しい記事はまず中国語と英語で公開し、日本語版は順次追加します。',
        copyright: 'Copyright ©2027 Shengshui All Rights Reserved.'
    }
};

function esc(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function langByCode(code) {
    return languages.find((l) => l.code === code);
}

function articlePath(lang, slug) {
    return `${lang.prefix}/${slug}.html`;
}

function legacyPath(lang, slug) {
    if (lang.code === 'zh') return `/journal/${slug}.html`;
    if (lang.code === 'en') return `/en/journal/${slug}.html`;
    return null;
}

function abs(urlPath) {
    return SITE + urlPath;
}

function writeFile(urlPath, html) {
    const file = path.join(ROOT, urlPath);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html, 'utf8');
    console.log('wrote', urlPath);
}

function hreflangLinks(links, defaultUrl) {
    const rows = links.map((l) => `    <link rel="alternate" hreflang="${l.htmlLang}" href="${abs(l.href)}">`);
    rows.push(`    <link rel="alternate" hreflang="x-default" href="${abs(defaultUrl)}">`);
    return rows.join('\n');
}

function imageTag(src, alt, options) {
    const opts = options || {};
    return `<img src="${src}" alt="${esc(alt)}" loading="${opts.eager ? 'eager' : 'lazy'}"${opts.eager ? ' fetchpriority="high"' : ''}>`;
}

function langMenu(links, currentCode, label) {
    const items = links.map((l) => {
        const current = l.code === currentCode;
        return `<a href="${l.href}" hreflang="${l.htmlLang}" lang="${l.htmlLang}"${current ? ' aria-current="true"' : ''}>${esc(l.label)}</a>`;
    }).join('');
    return `<details class="lang-dropdown">
                    <summary aria-label="${esc(label)}">${esc((links.find((l) => l.code === currentCode) || links[0]).label)}</summary>
                    <div class="lang-dropdown-menu">${items}</div>
                </details>`;
}

function head(options) {
    const {
        lang,
        title,
        description,
        keywords,
        canonical,
        hreflang,
        schema,
        ogType,
        published,
        modified,
        shareImage,
        shareImageAlt
    } = options;
    const locale = OG_LOCALE[lang.code] || 'en_US';
    // 社交平台普遍不解析 AVIF，因此分享图只接受显式提供的位图，未提供时回退品牌图
    const ogImage = shareImage ? SITE + shareImage : SITE + '/og-image.jpg';
    return `<!DOCTYPE html>
<html lang="${lang.htmlLang}" dir="${lang.dir}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <meta name="keywords" content="${esc(keywords)}">
    <link rel="canonical" href="${canonical}">
    <link rel="alternate" type="application/rss+xml" title="${esc(feedTitle(lang))}" href="${feedPath(lang)}">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <meta name="theme-color" content="#07090a">

${hreflang}

    <meta property="og:type" content="${ogType}">
    <meta property="og:site_name" content="SHENGSHUI">
    <meta property="og:url" content="${canonical}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:image" content="${ogImage}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${esc(shareImageAlt || title)}">
    <meta property="og:locale" content="${locale}">
${published ? `    <meta property="article:published_time" content="${published}">\n    <meta property="article:modified_time" content="${modified || published}">` : ''}

    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${esc(title)}">
    <meta name="twitter:description" content="${esc(description)}">
    <meta name="twitter:image" content="${ogImage}">
    <meta name="twitter:image:alt" content="${esc(shareImageAlt || title)}">

    <script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
    </script>

    <link rel="icon" type="image/png" href="/favicon.png">
    <link rel="stylesheet" href="/fonts/fonts.css">
    <link rel="stylesheet" href="/journal.css">
    <link rel="stylesheet" href="/coffee.css">
</head>`;
}

function header(lang, ui, links) {
    return `<header class="site-head">
        <div class="wrap">
            <a class="brand" href="/">SHENGSHUI</a>
            <nav class="head-nav" aria-label="${esc(ui.navAria)}">
                <a href="/">${esc(ui.home)}</a>
                <a href="${lang.hubPath}" aria-current="page">${esc(ui.journal)}</a>
                ${langMenu(links, lang.code, ui.langLabel)}
            </nav>
        </div>
    </header>`;
}

function footer(ui) {
    return `<footer class="site-foot">
        <div class="wrap">
            <span>${esc(ui.copyright)}</span>
            <div class="foot-links">
                <a href="/">${esc(ui.home)}</a>
                <a href="/products.html">${esc(ui.products)}</a>
                <a href="/journal.html">${esc(ui.journal)}</a>
                <a href="${ui.aboutPath}">${esc(ui.about)}</a>
                <a href="mailto:colintenk@gmail.com">${esc(ui.contact)}</a>
            </div>
        </div>
    </footer>`;
}

function articleLangLinks(article) {
    return article.available.map((code) => {
        const l = langByCode(code);
        return {
            code: l.code,
            htmlLang: l.htmlLang,
            label: l.label,
            href: articlePath(l, article.slug)
        };
    }).filter((l) => l.htmlLang);
}

function hubLangLinks() {
    return languages.map((l) => ({
        code: l.code,
        htmlLang: l.htmlLang,
        label: l.label,
        href: l.hubPath
    }));
}

function articleSchema(article, lang, ui, urlPath) {
    const url = abs(urlPath);
    const org = {
        '@type': 'Organization',
        '@id': SITE + '/#organization',
        name: 'SHENGSHUI',
        url: SITE + '/',
        logo: {
            '@type': 'ImageObject',
            url: SITE + '/favicon.png'
        }
    };
    const editorial = {
        '@type': 'Organization',
        '@id': SITE + '/#editorial',
        name: ui.by,
        parentOrganization: { '@id': SITE + '/#organization' }
    };
    // 把文末参考资料映射为 citation，便于搜索引擎与 AI 引擎核对出处
    const citation = (article.sources || [])
        .filter((s) => s && s.url)
        .map((s) => ({
            '@type': 'CreativeWork',
            name: (s.label && s.label[lang.code]) || s.url,
            url: s.url
        }));
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Article',
                '@id': url + '#article',
                headline: article.title[lang.code],
                description: article.description[lang.code],
                inLanguage: lang.htmlLang,
                datePublished: article.date,
                dateModified: article.updated || article.date,
                author: { '@id': SITE + '/#editorial' },
                publisher: org,
                image: [SITE + (article.shareImage || '/og-image.jpg')],
                mainEntityOfPage: {
                    '@type': 'WebPage',
                    '@id': url
                },
                articleSection: article.category[lang.code],
                keywords: [article.title[lang.code], article.category[lang.code], 'SHENGSHUI', 'water'].join(', '),
                isPartOf: {
                    '@type': 'WebSite',
                    '@id': SITE + '/#website',
                    url: SITE + '/',
                    name: 'SHENGSHUI'
                },
                about: {
                    '@type': 'Thing',
                    name: article.category[lang.code]
                },
                speakable: {
                    '@type': 'SpeakableSpecification',
                    cssSelector: ['h1', '.dek']
                },
                ...(citation.length ? { citation } : {})
            },
            editorial,
            {
                '@type': 'BreadcrumbList',
                '@id': url + '#breadcrumb',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: ui.home, item: SITE + '/' },
                    { '@type': 'ListItem', position: 2, name: ui.journal, item: SITE + lang.hubPath },
                    { '@type': 'ListItem', position: 3, name: article.title[lang.code], item: url }
                ]
            },
            {
                '@type': 'FAQPage',
                '@id': url + '#faq',
                mainEntity: article.faq[lang.code].map((item) => ({
                    '@type': 'Question',
                    name: item.q,
                    acceptedAnswer: {
                        '@type': 'Answer',
                        text: item.a
                    }
                }))
            }
        ]
    };
}

function hubSchema(lang, ui, items) {
    const url = abs(lang.hubPath);
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'CollectionPage',
                '@id': url + '#webpage',
                url,
                name: ui.hubTitle,
                description: ui.hubDescription,
                inLanguage: lang.htmlLang,
                isPartOf: {
                    '@type': 'WebSite',
                    '@id': SITE + '/#website',
                    url: SITE + '/',
                    name: 'SHENGSHUI'
                },
                about: {
                    '@type': 'Thing',
                    name: 'Drinking water science'
                },
                mainEntity: {
                    '@type': 'ItemList',
                    itemListElement: items.map((item, index) => ({
                        '@type': 'ListItem',
                        position: index + 1,
                        url: abs(item.href),
                        name: item.title
                    }))
                }
            },
            {
                '@type': 'BreadcrumbList',
                '@id': url + '#breadcrumb',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: ui.home, item: SITE + '/' },
                    { '@type': 'ListItem', position: 2, name: ui.journal, item: url }
                ]
            }
        ]
    };
}

function renderSections(article, lang) {
    return article.sections[lang.code].map((section) => `<section>
                        <h2 id="${section.id}"><span class="num">${section.num}</span>${esc(section.heading)}</h2>
                        ${section.html}
                    </section>`).join('\n\n                    ');
}

function renderFaq(article, lang, ui) {
    const items = article.faq[lang.code].map((item) => `<details class="faq-item">
                            <summary>${esc(item.q)}</summary>
                            <p>${esc(item.a)}</p>
                        </details>`).join('\n                        ');
    return `<h2 id="faq">${esc(ui.faq)}</h2>
                    <div class="faq-list">
                        ${items}
                    </div>`;
}

function renderSources(article, lang, ui) {
    const items = article.sources.map((source) => `<li><a href="${source.url}" target="_blank" rel="noopener noreferrer">${esc(source.label[lang.code])}</a></li>`).join('\n                            ');
    return `<section class="sources">
                        <h2>${esc(ui.sources)}</h2>
                        <ol>
                            ${items}
                        </ol>
                        <p class="disclaimer">${esc(ui.disclaimer)}</p>
                    </section>`;
}

function renderToc(article, lang, ui) {
    const items = article.sections[lang.code].map((section) => `<li><a href="#${section.id}">${section.num} · ${esc(section.heading)}</a></li>`).join('\n                        ');
    return `<aside class="toc" aria-label="${esc(ui.toc)}">
                    <div class="toc-title">${esc(ui.toc)}</div>
                    <ol>
                        ${items}
                        <li><a href="#faq">${esc(ui.faq)}</a></li>
                    </ol>
                </aside>`;
}

function resolveCard(slug, lang) {
    const article = articles.find((a) => a.slug === slug);
    if (article && article.available.includes(lang.code)) {
        return {
            href: articlePath(lang, article.slug),
            hero: article.hero,
            title: article.title[lang.code],
            description: article.description[lang.code],
            category: article.category[lang.code],
            reading: article.reading[lang.code],
            date: dateDot(article.date)
        };
    }
    const old = legacy.find((a) => a.slug === slug);
    if (old && old.available.includes(lang.code)) {
        return {
            href: legacyPath(lang, old.slug),
            hero: old.hero,
            title: old.title[lang.code],
            description: old.description[lang.code],
            category: old.category[lang.code],
            reading: old.reading[lang.code],
            date: dateDot(old.date)
        };
    }
    return null;
}

function renderRelated(article, lang, ui) {
    const cards = (article.related || []).map((slug) => resolveCard(slug, lang)).filter(Boolean);
    const productCard = {
        href: '/products.html',
        hero: '/resource/images/water/photo-1615529328331-f8917597711f.avif',
        title: ui.productTitle,
        description: ui.productText,
        category: ui.productKicker,
        reading: '',
        cta: ui.viewProducts,
        date: ''
    };
    cards.push(productCard);
    return `<section class="related" aria-label="${esc(ui.continueReading)}">
                <div class="related-head">
                    <h2>${esc(ui.continueReading)}</h2>
                    <a href="${lang.hubPath}">${esc(ui.allArticles)} →</a>
                </div>
                <div class="card-grid">
                    ${cards.map((card) => `<a class="card" href="${card.href}">
                        <img src="${card.hero}" alt="${esc(card.title)}" loading="lazy">
                        <div class="card-body">
                            <div class="card-kicker">${esc(card.category)}${card.reading ? ' · ' + esc(card.reading) : ''}</div>
                            <h3>${esc(card.title)}</h3>
                            <p>${esc(card.description)}</p>
                            <div class="card-meta">${esc(card.cta || ui.read)}</div>
                        </div>
                    </a>`).join('\n                    ')}
                </div>
            </section>`;
}

function renderArticle(article, lang) {
    const ui = UI[lang.code];
    const urlPath = articlePath(lang, article.slug);
    const canonical = abs(urlPath);
    const langLinks = articleLangLinks(article);
    const schema = articleSchema(article, lang, ui, urlPath);
    const keyPoints = article.keyPoints[lang.code].map((point) => `<li>${esc(point)}</li>`).join('\n                            ');
    const html = `${head({
        lang,
        title: `${article.title[lang.code]} | SHENGSHUI`,
        description: article.description[lang.code],
        keywords: `${article.title[lang.code]}, ${article.category[lang.code]}, SHENGSHUI`,
        canonical,
        hreflang: hreflangLinks(langLinks, articlePath(langByCode('zh'), article.slug)),
        schema,
        ogType: 'article',
        published: article.date,
        modified: article.updated,
        shareImage: article.shareImage,
        shareImageAlt: article.title[lang.code]
    })}
<body>
    <a class="skip" href="#main">${esc(ui.skip)}</a>
    ${header(lang, ui, langLinks)}

    <main id="main">
        <div class="wrap">
            <nav class="crumbs" aria-label="${esc(ui.breadcrumb)}">
                <a href="/">${esc(ui.home)}</a>
                <span aria-hidden="true">/</span>
                <a href="${lang.hubPath}">${esc(ui.journal)}</a>
                <span aria-hidden="true">/</span>
                <span>${esc(article.category[lang.code])}</span>
            </nav>

            <header class="article-head">
                <div class="kicker">${esc(article.category[lang.code])} · ${esc(ui.journal)}</div>
                <h1>${esc(article.title[lang.code])}</h1>
                <p class="dek">${esc(article.dek[lang.code])}</p>
                <div class="meta">
                    <span>${esc(ui.by)}</span>
                    <span>${esc(formatDate(article.date, lang.code))}</span>
                    <span>${esc(article.reading[lang.code])}</span>
                </div>
${shareBar({
    url: canonical,
    title: article.title[lang.code],
    lang: lang.code,
    label: ui.share,
    indent: '                '
})}
            </header>

            <figure class="hero-fig">
                ${imageTag(article.hero, article.heroAlt[lang.code], { eager: true })}
                <figcaption>${esc(article.heroCaption[lang.code])}</figcaption>
            </figure>

            <div class="article-grid">
                <article class="prose">
                    <div class="callout">
                        <div class="callout-label">${esc(ui.keyPoints)}</div>
                        <ul>
                            ${keyPoints}
                        </ul>
                    </div>

                    ${renderSections(article, lang)}

                    ${renderFaq(article, lang, ui)}

                    ${renderSources(article, lang, ui)}
                </article>

                ${renderToc(article, lang, ui)}
            </div>

${shareBar({
    url: canonical,
    title: article.title[lang.code],
    lang: lang.code,
    label: ui.shareFoot,
    indent: '            ',
    extraClass: 'share-foot'
})}

            ${renderRelated(article, lang, ui)}
        </div>
    </main>

    ${footer(ui)}

    <script src="/coffee-i18n.js" defer></script>
    <script src="/coffee.js" defer></script>
</body>
</html>
`;
    writeFile(urlPath, html);
}

function hubItems(lang) {
    const items = [];
    articles.forEach((article, index) => {
        if (!article.available.includes(lang.code)) return;
        items.push({
            href: articlePath(lang, article.slug),
            title: article.title[lang.code],
            description: article.description[lang.code],
            category: article.category[lang.code],
            reading: article.reading[lang.code],
            dateIso: article.date,
            date: dateDot(article.date),
            isNew: index < 3
        });
    });
    legacy.forEach((article) => {
        if (!article.available.includes(lang.code)) return;
        items.push({
            href: legacyPath(lang, article.slug),
            title: article.title[lang.code],
            description: article.description[lang.code],
            category: article.category[lang.code],
            reading: article.reading[lang.code],
            dateIso: article.date,
            date: dateDot(article.date),
            isNew: false
        });
    });
    return items.sort((a, b) => b.dateIso.localeCompare(a.dateIso));
}

function renderHub(lang) {
    const ui = UI[lang.code];
    const items = hubItems(lang);
    const langLinks = hubLangLinks();
    const schema = hubSchema(lang, ui, items);
    const html = `${head({
        lang,
        title: `${ui.hubTitle} | SHENGSHUI`,
        description: ui.hubDescription,
        keywords: `${ui.journal}, water, mineral water, TDS, hardness, pH, SHENGSHUI`,
        canonical: abs(lang.hubPath),
        hreflang: hreflangLinks(langLinks, langByCode('zh').hubPath),
        schema,
        ogType: 'website'
    })}
<body>
    <a class="skip" href="#main">${esc(ui.skip)}</a>
    ${header(lang, ui, langLinks)}

    <main id="main">
        <div class="wrap">
            <nav class="crumbs" aria-label="${esc(ui.breadcrumb)}">
                <a href="/">${esc(ui.home)}</a>
                <span aria-hidden="true">/</span>
                <span>${esc(ui.journal)}</span>
            </nav>

            <header class="hub-head">
                <div class="kicker">${esc(ui.hubKicker)}</div>
                <h1>${esc(ui.hubTitle)}</h1>
                <p class="hub-intro">${esc(ui.hubIntro)}</p>
            </header>

            <p class="hub-about"><a href="${ui.aboutPath}">${esc(ui.about)}${ui.aboutPath === '/en/about.html' && lang.code !== 'en' ? ' (EN)' : ''}</a></p>

            <section class="guide-entry" aria-label="${esc(ui.products)}">
                <div class="guide-entry-text">
                    <div class="guide-entry-kicker">${esc(ui.products)}</div>
                    <h2>${esc(ui.selection)}</h2>
                    <p>${esc(ui.selectionText)}</p>
                </div>
                <a class="guide-entry-link" href="/products.html">${esc(ui.viewProducts)} <span aria-hidden="true">→</span></a>
            </section>

            <section aria-label="${esc(ui.hubAll)}">
                <ol class="hub-list">
                    ${items.map((item, index) => `<li class="hub-item">
                        <a class="hub-card" href="${item.href}">
                            <span class="hub-item-index" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
                            <div class="hub-card-body">
                                <div class="card-kicker">${esc(item.category)} · ${esc(item.reading)}${item.isNew ? ' · ' + esc(ui.latest) : ''}</div>
                                <h2>${esc(item.title)}</h2>
                                <p>${esc(item.description)}</p>
                            </div>
                            <div class="hub-card-meta">
                                <span class="hub-date">${item.date}</span>
                                <span class="hub-read">${esc(ui.read)} <span aria-hidden="true">→</span></span>
                            </div>
                        </a>
                    </li>`).join('\n                    ')}
                </ol>
            </section>

            ${lang.code !== 'zh' && lang.code !== 'en' ? `<p class="hub-subtext">${esc(ui.moreLanguagesNote)}</p>` : ''}

            <section>
                <h2 class="hub-subhead">${esc(ui.whereStart)}</h2>
                <p class="hub-subtext">${esc(ui.whereStartText)}</p>
            </section>
        </div>
    </main>

    ${footer(ui)}

    <script src="/coffee-i18n.js" defer></script>
    <script src="/coffee.js" defer></script>
</body>
</html>
`;
    writeFile(lang.hubPath, html);
}

// 生成新增文章的全部语言页面
articles.forEach((article) => {
    article.available.forEach((code) => {
        const lang = langByCode(code);
        if (lang) renderArticle(article, lang);
    });
});

// 生成六语文章中心
languages.forEach((lang) => {
    renderHub(lang);
});

// 生成 sitemap（含全部静态页与水知识页面）
function sitemapUrl(entry) {
    const alternates = entry.alternates || [];
    const altRows = alternates.length
        ? '\n' + alternates.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.htmlLang}" href="${SITE}${a.loc}"/>`).join('\n')
            + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${alternates[0].loc}"/>`
        : '';
    const imageRow = entry.image
        ? `\n    <image:image>
      <image:loc>${SITE}${entry.image}</image:loc>
${entry.imageTitle ? `      <image:title>${xmlEsc(entry.imageTitle)}</image:title>\n` : ''}    </image:image>`
        : '';
    return `  <url>
    <loc>${SITE}${entry.loc}</loc>
    <lastmod>${entry.lastmod || STATIC_LASTMOD}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>${altRows}${imageRow}
  </url>`;
}

function writeSitemap() {
    const urls = [];

    urls.push(sitemapUrl({ loc: '/', lastmod: latestDateFor('zh'), changefreq: 'weekly', priority: '1.0' }));
    urls.push(sitemapUrl({ loc: '/products.html', lastmod: STATIC_LASTMOD, changefreq: 'weekly', priority: '0.8' }));

    const aboutAlternates = [
        { htmlLang: 'zh-CN', loc: '/about.html' },
        { htmlLang: 'en', loc: '/en/about.html' }
    ];
    urls.push(sitemapUrl({ loc: '/about.html', lastmod: STATIC_LASTMOD, changefreq: 'yearly', priority: '0.5', alternates: aboutAlternates }));
    urls.push(sitemapUrl({ loc: '/en/about.html', lastmod: STATIC_LASTMOD, changefreq: 'yearly', priority: '0.4', alternates: aboutAlternates }));

    const hubAlternates = languages.map((l) => ({ htmlLang: l.htmlLang, loc: l.hubPath }));
    languages.forEach((l) => {
        urls.push(sitemapUrl({
            loc: l.hubPath,
            lastmod: latestDateFor(l.code),
            changefreq: 'weekly',
            priority: l.code === 'zh' ? '0.9' : l.code === 'en' ? '0.7' : '0.6',
            alternates: hubAlternates
        }));
    });

    legacy.forEach((article) => {
        const available = languages.filter((l) => article.available.includes(l.code));
        available.forEach((l) => {
            urls.push(sitemapUrl({
                loc: legacyPath(l, article.slug),
                lastmod: article.updated || article.date,
                changefreq: 'monthly',
                priority: l.code === 'zh' ? '0.8' : '0.6',
                alternates: available.map((x) => ({ htmlLang: x.htmlLang, loc: legacyPath(x, article.slug) }))
            }));
        });
    });

    articles.forEach((article) => {
        const available = languages.filter((l) => article.available.includes(l.code));
        available.forEach((l) => {
            urls.push(sitemapUrl({
                loc: articlePath(l, article.slug),
                lastmod: article.updated || article.date,
                changefreq: 'monthly',
                priority: l.code === 'zh' ? '0.8' : '0.6',
                image: article.hero,
                imageTitle: article.heroAlt[l.code],
                alternates: available.map((x) => ({ htmlLang: x.htmlLang, loc: articlePath(x, article.slug) }))
            }));
        });
    });

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join('\n')}
</urlset>
`;
    writeFile('/sitemap.xml', xml);
}

writeSitemap();
writeFeeds();

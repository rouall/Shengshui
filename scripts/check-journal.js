/* ============================================
 * 站点静态校验
 *
 * 运行：node scripts/check-journal.js
 * 用于 CI 与发布前自检，覆盖：
 *   1. JSON-LD 结构能否解析
 *   2. 页面内 id 是否重复
 *   3. 站内链接是否断链
 *   4. sitemap 中的 URL 是否都有对应文件
 *   5. 文章页关键标签（canonical / og:image / hreflang / citation）
 *   6. 英文标题长度（避免搜索结果被截断）
 *   7. RSS 条目数是否与文章数一致
 * ============================================ */

const fs = require('fs');
const path = require('path');
const { languages, legacy, articles } = require('../journal/data');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://shengshui.com';
const SKIP_DIRS = new Set(['.git', 'node_modules', 'resource', 'scripts', 'fonts', '.screenshots', '.trae-html-share-packages']);

const problems = [];
const fail = (message) => problems.push(message);

function walk(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (SKIP_DIRS.has(entry.name) || entry.name === '.git') continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full, out);
        else if (entry.name.endsWith('.html')) out.push(full);
    }
    return out;
}

// 1–3：逐页检查
const pages = walk(ROOT);
for (const file of pages) {
    const rel = path.relative(ROOT, file);
    const html = fs.readFileSync(file, 'utf8');

    for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        try {
            JSON.parse(match[1]);
        } catch (error) {
            fail(`${rel}: JSON-LD 解析失败（${error.message}）`);
        }
    }

    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    const seen = new Set();
    for (const id of ids) {
        if (seen.has(id)) fail(`${rel}: id 重复（${id}）`);
        seen.add(id);
    }

    for (const match of html.matchAll(/href="([^"#?]+\.(?:html|xml))(?:#[^"]*)?"/g)) {
        const href = match[1];
        if (/^(https?:|mailto:|tel:)/.test(href)) continue;
        const target = href.startsWith('/') ? path.join(ROOT, href) : path.join(path.dirname(file), href);
        if (!fs.existsSync(target)) fail(`${rel}: 站内链接断链（${href}）`);
    }
}

// 4：sitemap 覆盖与文件存在性
const sitemapPath = path.join(ROOT, 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) {
    fail('缺少 sitemap.xml');
} else {
    const sitemap = fs.readFileSync(sitemapPath, 'utf8');
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
    for (const loc of locs) {
        const urlPath = loc.replace(SITE, '');
        const target = urlPath.endsWith('/')
            ? path.join(ROOT, urlPath, 'index.html')
            : path.join(ROOT, urlPath);
        if (!fs.existsSync(target)) fail(`sitemap 中的页面不存在：${urlPath}`);
    }
    const expected = new Set();
    articles.concat(legacy).forEach((article) => {
        const paths = article.available.includes('zh') ? ['/journal/' + article.slug + '.html'] : [];
        article.available.filter((code) => code !== 'zh').forEach((code) => {
            paths.push(`/${code}/journal/${article.slug}.html`);
        });
        paths.forEach((p) => expected.add(SITE + p));
    });
    for (const url of expected) {
        if (!locs.includes(url)) fail(`sitemap 缺少文章 URL：${url.replace(SITE, '')}`);
    }
}

// 5–6：文章页关键标签
const generated = [];
articles.forEach((article) => {
    languages.forEach((lang) => {
        if (!article.available.includes(lang.code)) return;
        const rel = lang.code === 'zh'
            ? `journal/${article.slug}.html`
            : `${lang.code}/journal/${article.slug}.html`;
        generated.push(rel);
    });
});
legacy.forEach((article) => {
    article.available.forEach((code) => {
        generated.push(code === 'zh' ? `journal/${article.slug}.html` : `${code}/journal/${article.slug}.html`);
    });
});

for (const rel of generated) {
    const file = path.join(ROOT, rel);
    if (!fs.existsSync(file)) {
        fail(`缺少文章页：${rel}`);
        continue;
    }
    const html = fs.readFileSync(file, 'utf8');
    if (!/<link rel="canonical" href="https:\/\/shengshui\.com\/[^"]+">/.test(html)) fail(`${rel}: 缺少 canonical`);
    if (!/property="og:image"/.test(html)) fail(`${rel}: 缺少 og:image`);
    if (!/hreflang="zh-CN"/.test(html)) fail(`${rel}: 缺少 hreflang`);
    if (!/"citation"/.test(html)) fail(`${rel}: 结构化数据缺少 citation`);

    const titleMatch = html.match(/<title>([^<]*)<\/title>/);
    if (rel.startsWith('en/') && titleMatch && titleMatch[1].length > 68) {
        fail(`${rel}: 英文标题过长（${titleMatch[1].length} 字符）`);
    }
}

// 7：RSS 条目数
languages.forEach((lang) => {
    const file = path.join(ROOT, lang.code === 'zh' ? 'feed.xml' : `${lang.code}/feed.xml`);
    if (!fs.existsSync(file)) {
        fail(`缺少订阅源：${path.relative(ROOT, file)}`);
        return;
    }
    const xml = fs.readFileSync(file, 'utf8');
    const items = (xml.match(/<item>/g) || []).length;
    const expectedCount = articles.concat(legacy).filter((a) => a.available.includes(lang.code)).length;
    if (items !== expectedCount) {
        fail(`${path.relative(ROOT, file)}: 条目数 ${items}，应为 ${expectedCount}`);
    }
});

// 输出结果
if (problems.length) {
    console.error(`校验未通过，共 ${problems.length} 项：`);
    problems.slice(0, 40).forEach((message) => console.error(' - ' + message));
    if (problems.length > 40) console.error(` ... 其余 ${problems.length - 40} 项省略`);
    process.exit(1);
}

console.log(`校验通过：${pages.length} 个页面、${generated.length} 篇文章页、${languages.length} 个订阅源。`);

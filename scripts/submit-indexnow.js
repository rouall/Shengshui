/* ============================================
 * IndexNow 主动提交
 *
 * 用途：把 sitemap.xml 里的 URL 推送给 Bing / Yandex / Naver 等
 * 支持 IndexNow 的搜索引擎，缩短收录等待时间。
 *
 * 运行：node scripts/submit-indexnow.js
 * 预演：node scripts/submit-indexnow.js --dry-run
 *
 * 注意：应在部署完成后再运行，否则搜索引擎会抓到旧页面。
 * ============================================ */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HOST = 'shengshui.com';
const SITE = 'https://' + HOST;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

// 密钥文件放在站点根目录，文件名即密钥本身
function readKey() {
    const keyFile = fs.readdirSync(ROOT).find((name) => /^[a-f0-9]{32}\.txt$/.test(name));
    if (!keyFile) {
        throw new Error('未找到 IndexNow 密钥文件（32 位十六进制 .txt）');
    }
    return { key: fs.readFileSync(path.join(ROOT, keyFile), 'utf8').trim(), keyFile };
}

function readUrls() {
    const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
    return [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

async function main() {
    const dryRun = process.argv.includes('--dry-run');
    const { key, keyFile } = readKey();
    const urls = readUrls();

    console.log(`密钥文件：${keyFile}`);
    console.log(`待提交 URL：${urls.length} 条`);

    if (dryRun) {
        console.log('预演模式，未发送请求。');
        console.log(urls.slice(0, 3).join('\n'));
        return;
    }

    const body = {
        host: HOST,
        key,
        keyLocation: `${SITE}/${keyFile}`,
        urlList: urls
    };

    const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(body)
    });

    // IndexNow 成功返回 200 或 202
    console.log(`响应状态：${response.status} ${response.statusText}`);
    if (response.status !== 200 && response.status !== 202) {
        console.error('提交失败，请检查密钥文件是否已部署到站点根目录。');
        process.exitCode = 1;
    }
}

main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});

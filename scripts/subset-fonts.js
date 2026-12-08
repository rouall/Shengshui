#!/usr/bin/env node
/**
 * 生成中文字体子集。
 *
 * 站点所有中文正文都是构建产物，字体却按全量字库加载（单个字重 1–1.6MB）。
 * 本脚本扫描全部 HTML 与前端文案，提取实际用到的字符，交给 pyftsubset 生成
 * woff2 子集，输出到 fonts/subset/。字体缺失的生僻字会回退到系统字体。
 *
 * 依赖：python3 + fonttools + brotli
 *   python3 -m venv .venv && .venv/bin/pip install fonttools brotli
 * 运行：
 *   PYFTSUBSET=.venv/bin/pyftsubset node scripts/subset-fonts.js
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const skipDirs = new Set(['.git', 'node_modules', 'scripts', 'fonts', 'resource', '.screenshots', '.trae-html-share-packages']);

function walk(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name.startsWith('.') || skipDirs.has(entry.name)) continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full, out);
        else if (/\.(html|js)$/.test(entry.name)) out.push(full);
    }
    return out;
}

const chars = new Set();
// 基础字符：ASCII、西欧重音、希腊字母、常用标点、CJK 标点、假名、全角符号、单位与数学符号
const ranges = [
    [0x0020, 0x007e], [0x00a0, 0x00ff], [0x0370, 0x03ff],
    [0x2000, 0x206f], [0x2070, 0x209f], [0x20a0, 0x20bf],
    [0x2100, 0x214f], [0x2190, 0x21ff], [0x2200, 0x22ff],
    [0x3000, 0x303f], [0x3040, 0x30ff], [0xff00, 0xffef]
];
for (const [from, to] of ranges) {
    for (let code = from; code <= to; code += 1) chars.add(String.fromCodePoint(code));
}

for (const file of walk(root)) {
    for (const ch of fs.readFileSync(file, 'utf8')) {
        const code = ch.codePointAt(0);
        // 只收集可能出现在正文里的字符，跳过控制符与 emoji 代理区
        if (code > 0x1f && !(code >= 0xd800 && code <= 0xdfff)) chars.add(ch);
    }
}

const charFile = path.join(root, 'fonts', 'subset-chars.txt');
fs.writeFileSync(charFile, [...chars].sort().join(''));

const inputs = [
    ['NotoSansSC-Light.woff2', 'NotoSansSC-Light.woff2'],
    ['NotoSansSC-Regular.woff2', 'NotoSansSC-Regular.woff2'],
    ['NotoSansSC-Medium.woff2', 'NotoSansSC-Medium.woff2']
];
const outDir = path.join(root, 'fonts', 'subset');
fs.mkdirSync(outDir, { recursive: true });

const pyftsubset = process.env.PYFTSUBSET || 'pyftsubset';
let before = 0;
let after = 0;
for (const [input, output] of inputs) {
    const inPath = path.join(root, 'fonts', input);
    const outPath = path.join(outDir, output);
    before += fs.statSync(inPath).size;
    execFileSync(pyftsubset, [
        inPath,
        `--text-file=${charFile}`,
        '--flavor=woff2',
        '--layout-features=kern,liga,clig,calt,ccmp,locl,mark,mkmk',
        '--no-hinting',
        `--output-file=${outPath}`
    ], { stdio: 'inherit' });
    const size = fs.statSync(outPath).size;
    after += size;
    console.log(`${input}: ${(fs.statSync(inPath).size / 1024).toFixed(0)}K -> ${(size / 1024).toFixed(0)}K`);
}
console.log(`total: ${(before / 1024 / 1024).toFixed(2)}MB -> ${(after / 1024).toFixed(0)}K, chars=${chars.size}`);

import { readFileSync, writeFileSync } from 'node:fs';

const v3 = readFileSync('v3-three-directions.html', 'utf8');
const classic = readFileSync('green65-earth35.html', 'utf8');

function extractStyles(source) {
  return [...source.matchAll(/<style[^>]*>[\s\S]*?<\/style>/gi)].map((match) => match[0]).join('\n');
}

function extractBalancedSection(source, startAt) {
  const start = source.indexOf('<section', startAt);
  if (start === -1) throw new Error('找不到設計區塊');

  const tagPattern = /<\/?section\b[^>]*>/gi;
  tagPattern.lastIndex = start;
  let depth = 0;
  let match;

  while ((match = tagPattern.exec(source))) {
    depth += match[0].startsWith('</') ? -1 : 1;
    if (depth === 0) return source.slice(start, tagPattern.lastIndex);
  }

  throw new Error('設計區塊標籤不完整');
}

function sectionById(source, id) {
  const marker = source.indexOf(`id="${id}"`);
  if (marker === -1) throw new Error(`找不到 ${id}`);
  return extractBalancedSection(source, source.lastIndexOf('<section', marker));
}

function sectionsByClass(source, className) {
  const pattern = new RegExp(`<section\\s+class="[^"]*\\b${className}\\b[^"]*"`, 'g');
  return [...source.matchAll(pattern)].map((match) => extractBalancedSection(source, match.index));
}

function page({ title, eyebrow, content, styles, bodyClass }) {
  return `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}｜Inner Master 設計稿</title>
  ${styles}
  <style>
    html { scroll-behavior: smooth; }
    body { margin: 0; }
    .single-preview { max-width: 76rem; margin: 0 auto; padding: 2.25rem 1.5rem 6rem; }
    .single-preview-label { margin: 0 0 1.4rem; color: #74776f; font: 11px/1.5 "PingFang TC", sans-serif; letter-spacing: .18em; text-transform: uppercase; }
    .single-preview > section { margin-top: 0; }
  </style>
</head>
<body class="${bodyClass}">
  <main class="single-preview">
    <p class="single-preview-label">${eyebrow}</p>
    ${content}
  </main>
</body>
</html>`;
}

const v3Styles = extractStyles(v3);
const classicStyles = extractStyles(classic);
const classicSections = sectionsByClass(classic, 'variant');

if (classicSections.length !== 3) throw new Error(`舊版風格數量錯誤：${classicSections.length}`);

const previews = [
  ['style-enso.html', page({ title: '息 Ensō', eyebrow: '方向 01・息 Ensō', content: sectionById(v3, 'dir-enso'), styles: v3Styles, bodyClass: 'v3-single' })],
  ['style-glow.html', page({ title: '掌 Energy Glow', eyebrow: '方向 02・掌 Energy Glow', content: sectionById(v3, 'dir-glow'), styles: v3Styles, bodyClass: 'v3-single' })],
  ['style-root.html', page({ title: '脈 Root Structure', eyebrow: '方向 03・脈 Root Structure', content: sectionById(v3, 'dir-root'), styles: v3Styles, bodyClass: 'v3-single' })],
  ['style-tundra.html', page({ title: '苔原', eyebrow: '樣板 04・苔原', content: classicSections[0], styles: classicStyles, bodyClass: 'classic-single' })],
  ['style-forest.html', page({ title: '深林', eyebrow: '樣板 05・深林', content: classicSections[1], styles: classicStyles, bodyClass: 'classic-single' })],
  ['style-stone.html', page({ title: '石苔', eyebrow: '樣板 06・石苔', content: classicSections[2], styles: classicStyles, bodyClass: 'classic-single' })]
];

for (const [filename, html] of previews) writeFileSync(filename, html);

console.log(`已產生 ${previews.length} 份獨立風格頁面`);

'use strict';
// out/index.html: a plain page listing today's cards, so the Pages site root shows what's live.
const fs = require('fs');
const path = require('path');

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function writeIndex(outDir, bands, status) {
  const items = bands.map((b) => {
    const f = `${b.file}.${b.kind}`;
    const note = status.cards[b.file] && status.cards[b.file].source ? ` (${esc(status.cards[b.file].source)})` : '';
    return `<figure><img src="${esc(f)}" alt="${esc(b.file)} card" loading="lazy" width="880">`
      + `<figcaption><code>${esc(f)}</code>${note}</figcaption></figure>`;
  }).join('\n');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Dungeon Train Cards</title>
<style>body{margin:0;padding:24px 16px;background:#151816;color:#e4e8e1;font:16px/1.5 system-ui,sans-serif}
main{max-width:880px;margin:0 auto}img{max-width:100%;height:auto;border-radius:10px;display:block}
figure{margin:0 0 24px}figcaption{color:#9aa395;font-size:13px;margin-top:6px}a{color:#8cc45e}</style></head>
<body><main><h1>Dungeon Train Cards</h1>
<p>Recorded daily from <a href="https://dungeon.training/">dungeon.training</a> for the Dungeon Train store pages.
Updated ${esc(status.updated)}.</p>
${items}
</main></body></html>
`;
  fs.writeFileSync(path.join(outDir, 'index.html'), html);
}

module.exports = { writeIndex };

#!/usr/bin/env node
/* Copies the site into dist/ for hosting (GitHub Pages, Netlify, any static host). No dependencies. */
const fs = require('node:fs');
const path = require('node:path');
const out = 'dist';
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const item of ['index.html', 'css', 'js', 'assets']) fs.cpSync(item, path.join(out, item), { recursive: true });
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('Built to dist/. Preview it with: npm run preview');

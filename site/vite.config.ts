import { defineConfig, type Plugin } from 'vite';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { REPO_URL, SITE_URL, VERSION, YEAR, TITLE, TITLE_ZH, CARD, CONTACT_EMAIL, LAB_URL } from './src/config';
import type { Point } from './src/data';
import { chineseTable, meridianLinks, renderPages } from './scripts/pages';

// Builds the pages of the site:
//   index.html, zh/index.html   the explorer and the dataset description, one page per language, both from index.html
//   LU7/, LU/, points/          the reference pages, also under zh/, and zh/points.csv (scripts/pages.ts)
//   llms.txt, robots.txt, sitemap.xml from templates/
// {{TOKENS}} are filled from src/config.ts and from the dataset itself, so URLs, sizes, counts and the example record are
// never typed twice. {{English|中文}} picks the text of the page's language.
type Lang = 'en' | 'zh';
const root = resolve(__dirname, '..');
const manifest = JSON.parse(readFileSync(resolve(root, 'data/manifest.json'), 'utf8'));
const points = JSON.parse(readFileSync(resolve(root, 'data/points.json'), 'utf8')).points as Point[];
const size = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);
const bytes = new Map<string, number>(manifest.files.map((f: { path: string; bytes: number }) => [f.path, f.bytes]));
const lu7 = points.find((p) => p.id === 'LU7_L')!;

const tokens: Record<string, string> = {
  REPO_URL, SITE_URL, VERSION, YEAR, TITLE, CARD, CONTACT_EMAIL, LAB_URL,
  LAB_URL_SHORT: LAB_URL.replace(/^https?:\/\//, '').replace(/\/$/, ''),
  LU7_POS: lu7.pos.join(', '), LU7_BONE: lu7.nearest_bone, LU7_DIST: String(lu7.bone_distance_mm),
  'SIZE:body': size([...bytes].filter(([p]) => p.startsWith('data/body/')).reduce((s, [, b]) => s + b, 0)),
  'SIZE:data/manifest.json': size(readFileSync(resolve(root, 'data/manifest.json')).length),
};
for (const [p, b] of bytes) tokens[`SIZE:${p}`] = size(b);
for (const [k, n] of Object.entries(manifest.counts)) if (typeof n === 'number') tokens[`N:${k}`] = n.toLocaleString('en-US');

tokens.REF_URLS = renderPages(points, '').map((p) => {
  const same = p.path.replace(/^zh\//, '');
  return `  <url><loc>${SITE_URL}${p.path}/</loc>${p.images.map((i) => `<image:image><image:loc>${SITE_URL}${i}</image:loc></image:image>`).join('')}<xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}${same}/"/><xhtml:link rel="alternate" hreflang="zh-Hans" href="${SITE_URL}zh/${same}/"/></url>`;
}).join('\n');

// what differs between the two pages made from index.html. PAGE_TITLE and DESCRIPTION are what a search result shows, so
// they start with the words people search for; ABOUT describes the dataset itself (structured data)
const page: Record<Lang, Record<string, string>> = {
  en: {
    LANG: 'en', HTML_LANG: 'en', OG_LOCALE: 'en_US', ROOT: '', PAGE_URL: SITE_URL, OG_IMAGE: 'og.png',
    PAGE_TITLE: '3D acupuncture points map: all 361 points online | Acu361',
    OG_ALT: 'The Acu361 body from the front with 670 acupoints coloured by meridian',
    DESCRIPTION: 'See all 361 WHO acupuncture points and 14 meridians on a 3D body you can turn, with muscles, bones and nerves. Free in your browser, with coordinates in CSV and JSON.',
    ABOUT: 'Acu361 gives a precise location for each of the 361 WHO standard acupoints (670 points). Every location is the consensus of a panel of seven acupuncturists, who went through the points one by one, and is recorded as a millimetre coordinate on the skin of an open anatomical body with seven layers.',
    KEYWORDS: 'acupuncture, acupoints, meridians, WHO standard acupuncture point locations, 3D anatomy, dataset, Z-Anatomy, BodyParts3D, B-cun',
    MERIDIAN_LINKS: meridianLinks(points, 'en'),
  },
  zh: {
    LANG: 'zh', HTML_LANG: 'zh-Hans', OG_LOCALE: 'zh_CN', ROOT: '../', PAGE_URL: `${SITE_URL}zh/`, OG_IMAGE: 'og.zh.png',
    PAGE_TITLE: '3D 人体穴位图、经络图：361 个穴位在线查看 | Acu361',
    OG_ALT: 'Acu361 人体正面，670 个穴位点按经脉着色',
    DESCRIPTION: '在 3D 人体上转着看 361 个穴位和十四条经络，可以对照肌肉、骨骼、神经和血管。每个穴位都有准确位置图和毫米坐标，网页打开就能用，坐标表免费下载。',
    ABOUT: 'WHO 标准全部 361 个经穴（670 个点）的三维坐标，单位毫米。每个位置都是七位针灸师组成的专家组逐穴讨论后的共识，标在带七层解剖结构的开放人体模型上。在线查看 3D 穴位图，免费下载 CSV、JSON 坐标表和 GLB 人体模型。',
    KEYWORDS: '穴位三维坐标,人体穴位坐标,穴位数据集,针灸数据集,3D穴位图,3D穴位模型,人体经络穴位3D模型,穴位定位,腧穴,经络,骨度分寸,Z-Anatomy',
    MERIDIAN_LINKS: meridianLinks(points, 'zh'),
  },
};

const authors = ['Yuyue Zhang', 'Timothy G Reese', 'Yang He', 'Michael Zhu'];
const lab = { '@type': 'Organization', name: 'Human Motion & Molecular Health Lab, Department of Statistics, Purdue University', url: LAB_URL };
const jsonLd = (lang: Lang) => ({
  '@context': 'https://schema.org',
  '@type': 'Dataset',
  name: lang === 'zh' ? TITLE_ZH : TITLE,
  alternateName: lang === 'zh' ? ['Acu361', TITLE] : ['Acu361', TITLE_ZH],
  description: page[lang].ABOUT,
  url: page[lang].PAGE_URL,
  sameAs: [...(lang === 'zh' ? [SITE_URL] : []), REPO_URL, 'https://doi.org/10.5281/zenodo.24448101', 'https://huggingface.co/datasets/EWAN921/Acu361'],
  identifier: 'https://doi.org/10.5281/zenodo.24448101',
  version: VERSION,
  datePublished: '2026-11-22',
  inLanguage: page[lang].HTML_LANG,
  isAccessibleForFree: true,
  license: 'https://creativecommons.org/licenses/by-sa/4.0/',
  keywords: lang === 'zh' ? page.zh.KEYWORDS.split(',') : ['acupuncture', 'acupoints', 'meridians', 'WHO standard acupuncture point locations', '3D anatomy', 'human body model', 'Z-Anatomy', 'BodyParts3D', 'B-cun', 'proportional bone measurement', 'dataset'],
  creator: authors.map((name, i) => ({ '@type': 'Person', name, affiliation: lab, ...(i === 0 ? { email: CONTACT_EMAIL } : {}) })),
  publisher: lab,
  maintainer: { '@type': 'Person', name: authors[0], email: CONTACT_EMAIL },
  measurementTechnique: 'Point-by-point consensus of a panel of seven acupuncturists, marked in a 3D annotation tool on the skin of a 3D anatomical body model',
  variableMeasured: [
    { '@type': 'PropertyValue', name: 'pos', description: 'x, y, z position of the point on the skin', unitText: 'mm' },
    { '@type': 'PropertyValue', name: 'bone_distance_mm', description: 'straight-line distance from the point to the nearest bone surface in the model (not a needling depth)', unitText: 'mm' },
    { '@type': 'PropertyValue', name: 'nearest_bone', description: 'name of the nearest bone object of the body model' },
  ],
  distribution: [
    { '@type': 'DataDownload', name: 'points.json', encodingFormat: 'application/json', contentUrl: `${SITE_URL}data/points.json` },
    { '@type': 'DataDownload', name: 'points.csv', encodingFormat: 'text/csv', contentUrl: `${SITE_URL}data/points.csv` },
    { '@type': 'DataDownload', name: 'meridians.json', encodingFormat: 'application/json', contentUrl: `${SITE_URL}data/meridians.json` },
    { '@type': 'DataDownload', name: 'rulers.json', encodingFormat: 'application/json', contentUrl: `${SITE_URL}data/rulers.json` },
    { '@type': 'DataDownload', name: 'Complete package (data, schemas, body GLB files)', encodingFormat: 'application/zip', contentUrl: `${REPO_URL}/archive/refs/heads/main.zip` },
  ],
  isBasedOn: [
    { '@type': 'CreativeWork', name: 'Z-Anatomy - The libre 3D atlas of anatomy', url: 'https://github.com/Z-Anatomy/Models-of-human-anatomy', license: 'https://creativecommons.org/licenses/by-sa/4.0/' },
    { '@type': 'CreativeWork', name: 'BodyParts3D', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html', license: 'https://creativecommons.org/licenses/by-sa/2.1/jp/' },
    { '@type': 'Book', name: 'WHO Standard Acupuncture Point Locations in the Western Pacific Region', isbn: '978-92-9061-248-7', datePublished: '2008', publisher: { '@type': 'Organization', name: 'World Health Organization Regional Office for the Western Pacific' } },
  ],
  citation: `Zhang Y, Reese TG, He Y, Zhu M. ${TITLE}. Version ${VERSION}. ${YEAR}. ${REPO_URL}`,
});
for (const l of ['en', 'zh'] as Lang[]) {
  page[l].JSON_LD = JSON.stringify(jsonLd(l), null, 1).replace(/</g, '\\u003c');
  page[l].PAGE_LD = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', url: page[l].PAGE_URL, name: page[l].PAGE_TITLE, inLanguage: page[l].HTML_LANG, primaryImageOfPage: `${SITE_URL}${CARD}` });
}

function fill(text: string, file: string, lang: Lang = 'en') {
  const all: Record<string, string> = { ...tokens, ...page[lang] };
  return text.replace(/\{\{([^{}|]+)\|([^{}|]+)\}\}/g, (_, en: string, zh: string) => (lang === 'zh' ? zh : en))
    .replace(/\{\{([A-Za-z0-9_:/.]+)\}\}/g, (m, k: string) => {
      if (!(k in all)) throw new Error(`${file}: unknown token ${m}`);
      return all[k];
    });
}
// index.html holds both languages: drop the elements of the other one, unwrap the spans of this one
function localize(html: string, lang: Lang) {
  const other = `<(\\w+)(?: [^>]*)? data-l="${lang === 'zh' ? 'en' : 'zh'}"[^>]*>(?:(?!</\\1>)[\\s\\S])*</\\1>`;
  return html.replace(new RegExp(`^[ \\t]*${other}[ \\t]*\\n`, 'gm'), '').replace(new RegExp(other, 'g'), '')
    .replace(new RegExp(`<span data-l="${lang}">((?:(?!</span>)[\\s\\S])*)</span>`, 'g'), '$1').replaceAll(` data-l="${lang}"`, '');
}

function acu361(): Plugin {
  const source = resolve(__dirname, 'index.html'), zhPage = resolve(__dirname, 'zh/index.html'), tdir = resolve(__dirname, 'templates');
  const templates = () => readdirSync(tdir).map((n) => ({ name: n, text: fill(readFileSync(resolve(tdir, n), 'utf8'), n) }));
  return {
    name: 'acu361-pages',
    // zh/index.html is not a file: it is index.html in the other language
    resolveId: (id) => (id === zhPage ? id : null),
    load: (id) => (id === zhPage ? readFileSync(source, 'utf8') : null),
    transformIndexHtml: { order: 'pre', handler: (html, ctx) => { const lang = ctx.path.startsWith('/zh/') ? 'zh' : 'en'; return fill(localize(html, lang), 'index.html', lang); } },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        for (const t of templates()) this.emitFile({ type: 'asset', fileName: t.name, source: t.text });
        this.emitFile({ type: 'asset', fileName: 'zh/points.csv', source: chineseTable(points) });
        const css = Object.keys(bundle).find((f) => f.endsWith('.css'))!;
        for (const p of renderPages(points, css)) {
          for (const f of p.images) if (!existsSync(resolve(__dirname, 'public', f))) throw new Error(`${p.path}: public/${f} is missing, run \`pnpm figures plates\``);
          this.emitFile({ type: 'asset', fileName: `${p.path}/index.html`, source: p.html });
        }
      },
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url || '').split('?')[0];
        const send = (type: string, text: string) => { res.setHeader('Content-Type', `${type}; charset=utf-8`); res.end(text); };
        if (path === '/zh/') return send('text/html', await server.transformIndexHtml('/zh/index.html', readFileSync(source, 'utf8')));
        if (path === '/zh/points.csv') return send('text/csv', chineseTable(points));
        const t = templates().find((x) => `/${x.name}` === path);
        if (t) return send(t.name.endsWith('.xml') ? 'application/xml' : 'text/plain', t.text);
        const p = /^\/(zh\/)?\w+\/$/.test(path) && renderPages(points, 'src/style.css').find((x) => `/${x.path}/` === path);
        return p ? send('text/html', p.html) : next();
      });
    },
  };
}

export default defineConfig({
  base: process.env.SITE_BASE || './',
  plugins: [acu361()],
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    // three.js alone is ~600 kB minified; it is one cached chunk
    chunkSizeWarningLimit: 900,
    minify: 'terser',
    terserOptions: { format: { comments: /^!|@license/ } },
    rollupOptions: {
      input: [resolve(__dirname, 'index.html'), resolve(__dirname, 'zh/index.html')],
      output: { manualChunks: { three: ['three'] } },
    },
  },
  server: { port: 5361 },
  preview: { port: 4361 },
});

// The reference pages, in English and Chinese: one page per acupoint (LU7/, zh/LU7/), one per meridian (LU/, zh/LU/) and a
// list of all points (points/, zh/points/). Plain HTML made from data/points.json at build time; no script is needed to
// read them. The words of each language are in EN and ZH, the markup is shared.
import { CARD, CONTACT_EMAIL, LAB_URL, REPO_URL, SITE_URL, VERSION, YEAR } from '../src/config';
import { MERIDIANS, MERIDIAN, meridianName, type MeridianInfo } from '../src/palette';
import type { Point, Vec3 } from '../src/data';
import type { Lang } from '../src/i18n';
import { ALSO, PARTS, REGION, REGION_LIST, boneOf, placeOf, upper, type Part, type Place } from '../src/ref';

export interface Page { path: string; lang: Lang; html: string; images: string[] }
interface Code { code: string; meridian: string; index: number; zh: string; pinyin: string; left: Point; right: Point | null }
// what the text of a point page is made of; `away` names another point with a link and its distance
interface PointText { c: Code; m: MeridianInfo; of: number; place: Place; bone: string; prev?: Code; next?: Code; away: (o: Code) => string }
interface MeridianText { m: MeridianInfo; line: Code[]; a: Code; b: Code }

const LICENSE = 'https://creativecommons.org/licenses/by-sa/4.0/';
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mm = (v: number) => v.toFixed(1);
const ld = (o: object) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const objectName = (node: string) => node.replace(/\.(l|r)$/, '');
const height = (p: Point) => mm(p.pos[1]), side = (p: Point) => mm(Math.abs(p.pos[0]));

const ZH = {
  html: 'zh-Hans', locale: 'zh_CN', og: 'og.zh.png', home: 'Acu361 首页', site: '本站', map: '3D 穴位图', all: '全部穴位', here: '当前位置', language: '语言',
  footer: [
    `图和数据 <a href="${LICENSE}">CC BY-SA 4.0</a>，可以转载和改编，请注明出处`,
    '坐标只对应这一具成年男性模型，用到别人身上要先配准。到骨距离是几何距离，不是进针深度。供科研和教学使用，不构成医疗建议。',
    '人体模型：',
  ],
  mer: (m: MeridianInfo) => m.zh,
  chip: (c: Code) => `${esc(c.zh)}<small>${c.code}</small>`,
  short: (c: Code) => `${esc(c.zh)} ${c.code}`,
  away: (c: Code, link: string, d: string) => `${esc(c.zh)}（${link}），相距 ${d} mm`,
  bone: (name: string, node: string) => `${name} <small>${esc(objectName(node))}</small>`,
  axes: 'x 从正中线量起，向身体左侧为正；y 从脚底量起，向上为正；z 向前为正。',
  point: ({ c, m, place, bone, prev, next, away }: PointText) => ({
    title: `${c.zh}穴的准确位置图（${c.code}）：3D 图解和坐标 | Acu361`,
    desc: `${c.zh}穴（${c.code}，${c.pinyin}）在${place.zh}，属${m.zh}。看它在 3D 人体上的准确位置图、${c.right ? '左右两侧的' : ''}毫米坐标、最近的骨和附近的穴位，还可以转着看。坐标免费下载。`,
    h1: `${esc(c.zh)}穴<span class="ref-code">${c.code}</span>`,
    sub: `${m.zh} · ${place.zh} · ${esc(c.pinyin)}`,
    image: `${c.zh}穴（${c.code}）位置图`, alt: `${c.zh}穴（${c.code}）位置图，在${place.zh}，标出附近的穴位`, caption: `${esc(c.zh)}在皮肤上的位置和附近的穴位`,
    image2: `${c.zh}穴（${c.code}）与${bone}的位置关系图`, alt2: `${c.zh}穴（${c.code}）透视图，离它最近的骨是${bone}`, caption2: `同一个角度透过皮肤看，染色的是离它最近的${bone}`,
    text: [
      `${esc(c.zh)}（${c.code}）是${m.zh}的第 ${c.index} 个穴，在${place.zh}，${c.right ? '左右各一' : '位于身体正中线上'}。在这具身高 1709.5 mm 的模型上，它离脚底 ${height(c.left)} mm${c.right ? `，离正中线 ${side(c.left)} mm` : ''}，到${bone}表面的直线距离是 ${mm(c.left.bone_distance_mm)} mm。`,
      prev && next ? `经线上，它的前一个穴是${away(prev)}；后一个是${away(next)}。` : next ? `${m.zh}从这里开始，下一个穴是${away(next)}。` : `它是${m.zh}的最后一个穴，前一个是${away(prev!)}。`,
      '这个位置是七位针灸师组成的专家组逐穴讨论后的共识，标在开放人体模型的皮肤上。',
    ],
    how: '定位过程', open: `在 3D 模型里看${esc(c.zh)}`, also: '',
  }),
  download: '下载全部坐标', table: '../points.csv',
  rows: { left: '左侧坐标', right: '右侧坐标', mid: '坐标', bone: '最近的骨', distance: '到骨距离', near: '附近的穴位', also: '' },
  xyz: '坐标依次是 x、y、z：', pointNav: '同一条经的前后穴位',
  meridian: ({ m, line, a, b }: MeridianText) => ({
    title: `${m.zh}穴位图：${line.length} 个穴位的位置与三维坐标 | Acu361`,
    desc: `${m.zh}（${m.code}）共 ${line.length} 个穴，起于${a.zh}，止于${b.zh}。全经穴位图，每个穴位的三维坐标（毫米）、所在部位和最近的骨，数据免费下载。`,
    sub: `${line.length} 个穴，起于${esc(a.zh)}，止于${esc(b.zh)}${a.right ? ' · 左右对称' : ' · 在身体正中线上'}`,
    head: `<th>编码</th><th>穴名</th><th>拼音</th><th>部位</th><th>${a.right ? '左侧坐标' : '坐标'} x, y, z（mm）</th><th>最近的骨</th><th class="num">到骨距离</th>`,
    names: (c: Code) => [c.zh, esc(c.pinyin)],
    note: `图里标的是左侧的穴位，虚线圈表示从这个角度看被身体挡住。${a.right ? '右侧的点是左侧的镜像，x 取相反数。' : ''}`,
  }),
  picture: (m: MeridianInfo, q: Part) => `${m.zh}穴位图：${q.zh}`, part: (q: Part) => `${q.zh}：`, comma: '，', and: '、',
  allTable: '下载全部 670 个点的坐标表', meridianNav: '其他经脉',
  list: {
    title: '361 个人体穴位一览表：名称、位置图和坐标 | Acu361',
    desc: 'WHO 标准全部 361 个经穴的中文名、拼音和编码，按十四经和身体部位排列。每个穴位都有位置图和三维坐标，坐标表可以下载 CSV 和 JSON。',
    h1: '361 个穴位一览表', sub: 'WHO 标准的全部 361 个经穴，共 670 个点（309 个双侧穴左右各一，52 个在正中线上）',
    find: '找穴位', example: '列缺、Lieque 或 LU7',
    note: '下载坐标：<a href="../points.csv">中文坐标表</a>，中文表头，Excel 可以直接打开；写程序用 <a href="../../data/points.csv">points.csv</a> 或 <a href="../../data/points.json">points.json</a>。',
    byMeridian: '按经脉', byRegion: '按部位', count: (n: number) => `${n} 穴`,
  },
};

const EN: typeof ZH = {
  html: 'en', locale: 'en_US', og: 'og.png', home: 'Acu361 home', site: 'Site', map: '3D map', all: 'All points', here: 'You are here', language: 'Language',
  footer: [
    `Pictures and data <a href="${LICENSE}">CC BY-SA 4.0</a>: share and adapt them with credit`,
    'The coordinates belong to this one adult male body; register them before using them on another one. The distance to bone is a geometric distance, not a needling depth. For research and teaching, not medical advice.',
    'Body: ',
  ],
  mer: (m) => meridianName(m.code, 'en'),
  chip: (c) => `${c.code}<small>${esc(c.pinyin)}</small>`,
  short: (c) => `${c.code} ${esc(c.pinyin)}`,
  away: (c, link, d) => `${link} (${esc(c.pinyin)}), ${d} mm away`,
  bone: (name, node) => `${upper(name)}${name.toLowerCase() === objectName(node).toLowerCase() ? '' : ` <small>${esc(objectName(node))}</small>`}`,
  axes: 'x runs from the midline and is positive toward the body\'s left, y runs up from the soles, z is positive toward the front.',
  point: ({ c, m, of, place, bone, prev, next, away }) => ({
    title: `${c.code} (${c.pinyin}) acupuncture point: exact 3D location | Acu361`,
    desc: `${c.code} (${c.pinyin}, ${c.zh}) is ${place.at}, on the ${EN.mer(m)}. Pictures of its exact location on a 3D body, nearby points, nearest bone and coordinates in mm.`,
    h1: `${c.code} <span class="ref-name">${esc(c.pinyin)}</span>`,
    sub: `<span>${EN.mer(m)} · ${place.en.toLowerCase()} · <span lang="zh-Hans">${esc(c.zh)}</span></span>`,
    image: `Location of ${c.code} (${c.pinyin})`, alt: `Location of the acupuncture point ${c.code} (${c.pinyin}) ${place.at}, with the points around it`, caption: `${c.code} on the skin, with the points around it`,
    image2: `${c.code} (${c.pinyin}) and the ${bone}`, alt2: `${c.code} (${c.pinyin}) seen through the skin; the nearest bone is the ${bone}`, caption2: `The same view through the skin; the tinted bone is the nearest one, the ${bone}`,
    text: [
      `${c.code} (${esc(c.pinyin)}, <span lang="zh-Hans">${esc(c.zh)}</span>) is an acupuncture point of the ${EN.mer(m)}, number ${c.index} of ${of}. It lies ${place.at}, ${c.right ? 'one on each side of the body' : 'on the midline of the body'}. On this model, 1709.5 mm tall, it is ${height(c.left)} mm above the soles${c.right ? ` and ${side(c.left)} mm from the midline` : ''}. The surface of the ${bone} is ${mm(c.left.bone_distance_mm)} mm away in a straight line.`,
      prev && next ? `Along the meridian, the point before it is ${away(prev)}, and the next is ${away(next)}.` : next ? `The ${EN.mer(m)} starts here. The next point is ${away(next)}.` : `It is the last point of the ${EN.mer(m)}. The one before it is ${away(prev!)}.`,
      'This location is the consensus of a panel of seven acupuncturists, who went through the points one by one. It is marked on the skin of an open anatomical body. ',
    ],
    how: 'How the points were located', open: `See ${c.code} in the 3D model`, also: [...(ALSO[c.meridian] || []).map((a) => a + c.index), `${m.en} ${c.index}`].join(', '),
  }),
  download: 'Download all coordinates', table: '../data/points.csv',
  rows: { left: 'Left side', right: 'Right side', mid: 'Position', bone: 'Nearest bone', distance: 'Distance to bone', near: 'Nearby points', also: 'Also written' },
  xyz: 'Coordinates are x, y, z: ', pointNav: 'Points before and after on the meridian',
  meridian: ({ m, line, a, b }) => ({
    title: `${EN.mer(m)}: chart of all ${line.length} acupuncture points | Acu361`,
    desc: `All ${line.length} acupuncture points of the ${EN.mer(m)} (${m.code}) on pictures of a 3D body, from ${a.pinyin} (${a.code}) to ${b.pinyin} (${b.code}), with coordinates in mm, body region and nearest bone.`,
    sub: `${line.length} points, from ${esc(a.pinyin)} (${a.code}) to ${esc(b.pinyin)} (${b.code}) · ${a.right ? 'the same on both sides of the body' : 'on the midline of the body'}`,
    head: `<th>Code</th><th>Name</th><th>Chinese</th><th>Body region</th><th>${a.right ? 'Left side' : 'Position'} x, y, z (mm)</th><th>Nearest bone</th><th class="num">Distance to bone (mm)</th>`,
    names: (c: Code) => [c.pinyin, `<span lang="zh-Hans">${esc(c.zh)}</span>`],
    note: `The pictures show ${a.right ? 'the points of the left side' : 'every point'}; a dashed ring marks a point hidden by the body in that view. ${a.right ? 'The points of the right side are mirror images: x changes its sign. ' : ''}`,
  }),
  picture: (m, q) => `${EN.mer(m)} acupuncture points: ${q.en.toLowerCase()}`, part: (q) => `${q.en}: `, comma: ', ', and: ', ',
  allTable: 'Download the coordinates of all 670 points', meridianNav: 'Other meridians',
  list: {
    title: 'List of all 361 acupuncture points, with pictures | Acu361',
    desc: 'The 361 acupuncture points of the WHO standard by meridian and by body part, with codes, pinyin and Chinese names. Each one has pictures and 3D coordinates; free as CSV and JSON.',
    h1: 'All 361 acupuncture points', sub: 'The 361 points of the WHO standard, 670 positions in all: 309 points on both sides of the body and 52 on the midline',
    find: 'Find a point', example: 'ST36, Zusanli or 足三里',
    note: 'Coordinates to download: <a href="../data/points.csv">points.csv</a> opens in Excel and other spreadsheets, <a href="../data/points.json">points.json</a> is made for programs.',
    byMeridian: 'By meridian', byRegion: 'By body part', count: (n) => `${n} points`,
  },
};
const WORDS: Record<Lang, typeof ZH> = { en: EN, zh: ZH };

// one entry per code; `left` is the point on the body's left side (the only one for midline points)
export function codesOf(points: Point[]): Code[] {
  const m = new Map<string, Point[]>();
  for (const p of points) m.set(p.code, [...(m.get(p.code) || []), p]);
  return [...m.values()].map((ps) => {
    const s = [...ps].sort((a, b) => b.pos[0] - a.pos[0]);
    const { code, meridian, index, name_zh, name_pinyin } = s[0];
    return { code, meridian, index, zh: name_zh, pinyin: name_pinyin, left: s[0], right: s[1] || null };
  });
}

// `path` is the same in both languages: LU7 is LU7/ in English and zh/LU7/ in Chinese
function shell(lang: Lang, o: { path: string; title: string; desc: string; image?: string; css: string; head: string; crumbs: [string, string][]; body: string }) {
  const t = WORDS[lang], zh = lang === 'zh', up = zh ? '../../' : '../', base = zh ? `${SITE_URL}zh/` : SITE_URL, home = zh ? `${up}zh/` : up, en = zh ? '' : ' hreflang="en"';
  const url = `${base}${o.path}/`, urls = { en: `${SITE_URL}${o.path}/`, zh: `${SITE_URL}zh/${o.path}/` };
  const trail = [['Acu361', ''], ...o.crumbs] as [string, string][];
  return `<!doctype html>
<html lang="${t.html}" data-lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${urls.en}">
<link rel="alternate" hreflang="zh-Hans" href="${urls.zh}">
<link rel="alternate" hreflang="x-default" href="${urls.en}">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#f3eee5" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#121315" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Acu361">
<meta property="og:locale" content="${t.locale}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}${o.image || t.og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${up}${o.css}">
${ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: p === '' ? base : `${base}${p}/` })) })}
${o.head}<script>try { var t = localStorage.getItem('acu361.theme'); if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t); } catch (e) {}</script>
</head>
<body class="ref">
<header class="topbar solid">
  <a class="brand" href="${home}"${en} aria-label="${t.home}">
    <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="16" cy="16" r="4.2" fill="var(--accent)"/><path d="M16 1.5v6M16 24.5v6M1.5 16h6M24.5 16h6" stroke="currentColor" stroke-width="1.5"/></svg>
    <span class="brand-name">Acu361</span>
  </a>
  <nav class="top-actions" aria-label="${t.site}">
    <a class="top-link" href="${home}"${en}>${t.map}</a>
    <a class="top-link" href="${home}points/">${t.all}</a>
    <a class="top-link" href="${REPO_URL}">GitHub</a>
    <div class="seg lang-seg" role="group" aria-label="${t.language}">
      <a ${zh ? `href="${up}${o.path}/" hreflang="en" lang="en"` : 'aria-current="true"'}>EN</a>
      <a ${zh ? 'aria-current="true"' : `href="${up}zh/${o.path}/" hreflang="zh-Hans" lang="zh-Hans"`}>中文</a>
    </div>
  </nav>
</header>
<main class="page">
<nav class="crumbs" aria-label="${t.here}">${trail.map(([name, p], i) => (i === trail.length - 1 ? `<span aria-current="page">${esc(name)}</span>` : `<a href="${home}${p ? `${p}/"` : `"${en}`}>${esc(name)}</a>`)).join('<i aria-hidden="true">›</i>')}</nav>
${o.body}
</main>
<footer class="footer">
  <div class="footer-inner">
    <p><b>Acu361</b> ${VERSION} · ${t.footer[0]} · © ${YEAR} <a href="${LAB_URL}">Human Motion &amp; Molecular Health Lab</a>, Purdue University · <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
    <p class="small">${t.footer[1]}</p>
    <p class="small">${t.footer[2]}“Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0”; “BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan”.</p>
  </div>
</footer>
<script>
  // the home page opens in the language chosen here
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[hreflang]');
    if (a) try { localStorage.setItem('acu361.lang', a.hreflang.slice(0, 2)); } catch (x) {}
  });
</script>
</body>
</html>
`;
}

export function renderPages(points: Point[], css: string): Page[] {
  return (['en', 'zh'] as Lang[]).flatMap((lang) => render(lang, codesOf(points), css));
}

function render(lang: Lang, codes: Code[], css: string): Page[] {
  const t = WORDS[lang], base = `${SITE_URL}${lang === 'zh' ? 'zh/' : ''}`, up = lang === 'zh' ? '../../' : '../', dir = lang === 'zh' ? 'img/' : 'img/en/', en = lang === 'zh' ? '' : ' hreflang="en"';
  const ofMer = (m: string) => codes.filter((c) => c.meridian === m).sort((a, b) => a.index - b.index);
  const pages: Page[] = [];
  const add = (o: Omit<Parameters<typeof shell>[1], 'css'>, images: string[]) => pages.push({ path: `${lang === 'zh' ? 'zh/' : ''}${o.path}`, lang, images, html: shell(lang, { ...o, css }) });
  const plate = (src: string, alt: string, caption: string, lazy = false) =>
    `<figure class="plate"><img src="${up}${src}" width="720" height="900"${lazy ? ' loading="lazy"' : ''} alt="${esc(alt)}"><figcaption>${caption}</figcaption></figure>`;
  const imageLd = (src: string, name: string) => ld({
    '@context': 'https://schema.org', '@type': 'ImageObject', name, contentUrl: `${SITE_URL}${src}`, license: LICENSE, acquireLicensePage: `${base}#license`,
    creditText: 'Acu361, Z-Anatomy, BodyParts3D', copyrightNotice: 'Human Motion & Molecular Health Lab, Purdue University',
    creator: { '@type': 'Organization', name: 'Human Motion & Molecular Health Lab, Purdue University', url: LAB_URL },
  });

  for (const c of codes) {
    const m = MERIDIAN.get(c.meridian)!, line = ofMer(c.meridian), i = line.indexOf(c), prev = line[i - 1], next = line[i + 1];
    const p = c.left, bone = boneOf(p.nearest_bone, lang);
    const near = codes.filter((o) => o !== c)
      .map((o) => ({ o, d: Math.min(...[o.left, o.right].filter((q) => q !== null).map((q) => dist(p.pos, q.pos))) }))
      .sort((a, b) => a.d - b.d).slice(0, 6);
    const img = `${dir}points/${c.code}.webp`, imgBone = `${dir}points/${c.code}-bone.webp`;
    const s = t.point({ c, m, of: line.length, place: placeOf(c.code), bone, prev, next, away: (o) => t.away(o, `<a href="../${o.code}/">${o.code}</a>`, mm(dist(p.pos, o.left.pos))) });
    const pos = (q: Point) => q.pos.map((v) => v.toFixed(2)).join(', ');
    const row = (label: string, q: Point) => `<tr><th scope="row">${label}</th><td><span class="tnum">${pos(q)}</span> <small>mm</small> <code>${q.id}</code></td></tr>`;
    const link = (o: Code | undefined, rel: 'prev' | 'next') => (o ? `<a rel="${rel}" href="../${o.code}/">${rel === 'prev' ? '← ' : ''}${t.short(o)}${rel === 'next' ? ' →' : ''}</a>` : '<span></span>');
    add({
      path: c.code, image: img, title: s.title, desc: s.desc,
      head: `${imageLd(img, s.image)}\n${imageLd(imgBone, s.image2)}\n`,
      crumbs: [[t.mer(m), m.code], [lang === 'zh' ? `${c.zh} ${c.code}` : `${c.code} ${c.pinyin}`, c.code]],
      body: `<header class="ref-head">
  <h1>${s.h1}</h1>
  <p class="ref-sub"><span class="dot" style="background:${m.color}"></span>${s.sub}</p>
</header>
<div class="plates">
${plate(img, s.alt, s.caption)}
${plate(imgBone, s.alt2, s.caption2)}
</div>
<div class="ref-cols">
  <div class="prose">
    <p>${s.text[0]}</p>
    <p>${s.text[1]}</p>
    <p>${s.text[2]}<a href="../#annotation"${en}>${s.how}</a></p>
    <div class="btn-row"><a class="btn primary" href="../#${p.id}"${en}>${s.open}</a><a class="btn" href="${t.table}">${t.download}</a></div>
  </div>
  <div class="table-wrap"><table class="files ref-table"><tbody>
    ${c.right ? row(t.rows.left, p) + row(t.rows.right, c.right) : row(t.rows.mid, p)}
    <tr><th scope="row">${t.rows.bone}</th><td>${t.bone(bone, p.nearest_bone)}</td></tr>
    <tr><th scope="row">${t.rows.distance}</th><td><span class="tnum">${mm(p.bone_distance_mm)}</span> <small>mm</small></td></tr>
    <tr><th scope="row">${t.rows.near}</th><td><ul class="near">${near.map(({ o, d }) => `<li><a href="../${o.code}/">${t.short(o)}</a> <span class="tnum">${mm(d)}</span> <small>mm</small></li>`).join('')}</ul></td></tr>${s.also ? `
    <tr><th scope="row">${t.rows.also}</th><td>${s.also}</td></tr>` : ''}
  </tbody></table></div>
</div>
<p class="note">${t.xyz}${t.axes}</p>
<nav class="pager" aria-label="${t.pointNav}">${link(prev, 'prev')}<a href="../${m.code}/">${t.mer(m)}</a>${link(next, 'next')}</nav>`,
    }, [img, imgBone]);
  }

  MERIDIANS.forEach((m, k) => {
    const line = ofMer(m.code), a = line[0], parts = PARTS[m.code], imgs = parts.map((_, i) => `${dir}meridians/${m.code}-${i + 1}.webp`);
    const range = (q: Part) => `${m.code}${q.from}–${m.code}${q.to}${q.also ? `${t.and}${m.code}${q.also[0]}–${m.code}${q.also[1]}` : ''}`;
    const prev = MERIDIANS[k - 1], next = MERIDIANS[k + 1], s = t.meridian({ m, line, a, b: line[line.length - 1] });
    const link = (o: MeridianInfo | undefined, back: boolean) => (o ? `<a href="../${o.code}/">${back ? '← ' : ''}${t.mer(o)}${back ? '' : ' →'}</a>` : '<span></span>');
    add({
      path: m.code, image: imgs[0], title: s.title, desc: s.desc,
      head: `${imgs.map((f, i) => imageLd(f, t.picture(m, parts[i]))).join('\n')}\n`,
      crumbs: [[t.mer(m), m.code]],
      body: `<header class="ref-head">
  <h1>${t.mer(m)}<span class="ref-code">${m.code}</span></h1>
  <p class="ref-sub"><span class="dot" style="background:${m.color}"></span>${s.sub}</p>
</header>
<div class="plates n${parts.length}">
${parts.map((q, i) => plate(imgs[i], `${t.picture(m, q)}${t.comma}${range(q)}`, `${t.part(q)}${range(q)}`, i > 1)).join('\n')}
</div>
<div class="table-wrap"><table class="files mer-table">
  <thead><tr>${s.head}</tr></thead>
  <tbody>${line.map((c) => { const [name, other] = s.names(c); return `<tr><td><code>${c.code}</code></td><td><a href="../${c.code}/">${esc(name)}</a></td><td>${other}</td><td>${placeOf(c.code)[lang]}</td><td class="tnum">${c.left.pos.map((v) => v.toFixed(2)).join(', ')}</td><td>${upper(boneOf(c.left.nearest_bone, lang))}</td><td class="num">${mm(c.left.bone_distance_mm)}</td></tr>`; }).join('\n')}</tbody>
</table></div>
<p class="note">${s.note}${t.axes}${lang === 'zh' ? '' : ' '}<a href="${t.table}">${t.allTable}</a></p>
<nav class="pager" aria-label="${t.meridianNav}">${link(prev, true)}<a href="../points/">${t.all}</a>${link(next, false)}</nav>`,
    }, imgs);
  });

  const s = t.list, find = (c: Code) => `${c.zh} ${c.pinyin} ${c.code}${lang === 'zh' ? '' : (ALSO[c.meridian] || []).map((a) => ` ${a}${c.index}`).join('')}`.toLowerCase();
  const chips = (list: Code[]) => `<p class="chips">${list.map((c) => `<a data-k="${find(c)}" href="../${c.code}/">${t.chip(c)}</a>`).join('')}</p>`;
  add({
    path: 'points', head: '', image: CARD, title: s.title, desc: s.desc,
    crumbs: [[t.all, 'points']],
    body: `<header class="ref-head">
  <h1>${s.h1}</h1>
  <p class="ref-sub">${s.sub}</p>
</header>
<div class="find"><label for="q">${s.find}</label><input id="q" type="search" placeholder="${s.example}" autocomplete="off" spellcheck="false"></div>
<p class="note">${s.note}</p>
<section><h2 class="ref-h2">${s.byMeridian}</h2>
${MERIDIANS.map((m) => `<div class="group"><h3><span class="dot" style="background:${m.color}"></span><a href="../${m.code}/">${t.mer(m)}</a> <small>${m.code} · ${s.count(ofMer(m.code).length)}</small></h3>${chips(ofMer(m.code))}</div>`).join('\n')}
</section>
<section><h2 class="ref-h2">${s.byRegion}</h2>
${REGION_LIST.map((r) => { const list = codes.filter((c) => REGION.get(c.code) === r); return `<div class="group"><h3>${r[lang]} <small>${s.count(list.length)}</small></h3>${chips(list)}</div>`; }).join('\n')}
</section>
<script>
  document.getElementById('q').addEventListener('input', function () {
    var q = this.value.trim().toLowerCase().replace(/\\s+/g, '');
    document.querySelectorAll('.group').forEach(function (g) {
      var n = 0;
      g.querySelectorAll('[data-k]').forEach(function (a) { var on = !q || a.dataset.k.replace(/\\s+/g, '|').indexOf(q) >= 0; a.hidden = !on; n += on; });
      g.hidden = !n;
    });
  });
</script>`,
  }, []);
  return pages;
}

// the coordinates with Chinese headings and names; the byte order mark lets Excel read the characters
export function chineseTable(points: Point[]) {
  const side = { L: '左', R: '右', M: '正中线' };
  const rows = points.map((p) => [p.id, p.code, p.name_zh, p.name_pinyin, MERIDIAN.get(p.meridian)!.zh, p.index, side[p.side], placeOf(p.code).zh,
    ...p.pos.map((v) => v.toFixed(2)), boneOf(p.nearest_bone, 'zh'), p.nearest_bone, p.bone_distance_mm.toFixed(1)]);
  return `\ufeff${[['点编号', '穴位编码', '穴名', '拼音', '经脉', '经内序号', '侧别', '部位', 'x（毫米）', 'y（毫米）', 'z（毫米）', '最近的骨', '最近的骨（英文）', '到骨距离（毫米）'], ...rows].map((r) => r.map((v) => (/[",]/.test(`${v}`) ? `"${`${v}`.replace(/"/g, '""')}"` : v)).join(',')).join('\r\n')}\r\n`;
}

export const meridianLinks = (points: Point[], lang: Lang) => MERIDIANS.map((m) => {
  const n = new Set(points.filter((p) => p.meridian === m.code).map((p) => p.code)).size;
  return `<li><a href="${m.code}/"><span class="dot" style="background:${m.color}"></span>${lang === 'zh' ? `${m.zh}<small>${m.code} · ${n} 穴` : `${m.en}<small>${m.code}1–${n}`}</small></a></li>`;
}).join('');

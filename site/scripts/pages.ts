// The Chinese reference pages: one page per acupoint (zh/LU7/), one per meridian (zh/LU/) and a list of all points
// (zh/points/). Plain HTML made from data/points.json at build time; no script is needed to read them.
import { CARD, CONTACT_EMAIL, LAB_URL, REPO_URL, SITE_URL, VERSION, YEAR } from '../src/config';
import { MERIDIANS, MERIDIAN } from '../src/palette';
import type { Point, Vec3 } from '../src/data';
import { PARTS, REGION, REGION_NAMES, boneZh, placeOf } from '../src/zh';

export interface Page { path: string; html: string; images: string[] }
interface Code { code: string; meridian: string; index: number; zh: string; pinyin: string; left: Point; right: Point | null }

const ZH = `${SITE_URL}zh/`;
const LICENSE = 'https://creativecommons.org/licenses/by-sa/4.0/';
const plate = (src: string, alt: string, caption: string, lazy = false) =>
  `<figure class="plate"><img src="../../${src}" width="720" height="900"${lazy ? ' loading="lazy"' : ''} alt="${esc(alt)}"><figcaption>${caption}</figcaption></figure>`;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mm = (v: number) => v.toFixed(1);
const ld = (o: object) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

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

function shell(o: { path: string; title: string; desc: string; image?: string; css: string; head: string; crumbs: [string, string][]; body: string }) {
  const up = '../'.repeat(o.path.split('/').length); // zh/LU7 -> ../../
  const url = `${SITE_URL}${o.path}/`;
  const trail = [['Acu361', ''], ...o.crumbs] as [string, string][];
  return `<!doctype html>
<html lang="zh-Hans" data-lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${url}">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#f3eee5" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#121315" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Acu361">
<meta property="og:locale" content="zh_CN">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}${o.image || 'og.zh.png'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${up}${o.css}">
${ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: p === '' ? ZH : `${ZH}${p}/` })) })}
${o.head}<script>try { var t = localStorage.getItem('acu361.theme'); if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t); } catch (e) {}</script>
</head>
<body class="ref">
<header class="topbar solid">
  <a class="brand" href="${up}zh/" aria-label="Acu361 首页">
    <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="16" cy="16" r="4.2" fill="var(--accent)"/><path d="M16 1.5v6M16 24.5v6M1.5 16h6M24.5 16h6" stroke="currentColor" stroke-width="1.5"/></svg>
    <span class="brand-name">Acu361</span>
  </a>
  <nav class="top-actions" aria-label="本站">
    <a class="top-link" href="${up}zh/">3D 穴位图</a>
    <a class="top-link" href="${up}zh/points/">全部穴位</a>
    <a class="top-link" href="${REPO_URL}">GitHub</a>
  </nav>
</header>
<main class="page">
<nav class="crumbs" aria-label="当前位置">${trail.map(([name, p], i) => (i === trail.length - 1 ? `<span aria-current="page">${esc(name)}</span>` : `<a href="${up}zh/${p ? `${p}/` : ''}">${esc(name)}</a>`)).join('<i aria-hidden="true">›</i>')}</nav>
${o.body}
</main>
<footer class="footer">
  <div class="footer-inner">
    <p><b>Acu361</b> ${VERSION} · 图和数据 <a href="${LICENSE}">CC BY-SA 4.0</a>，可以转载和改编，请注明出处 · © ${YEAR} <a href="${LAB_URL}">Human Motion &amp; Molecular Health Lab</a>, Purdue University · <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
    <p class="small">坐标只对应这一具成年男性模型，用到别人身上要先配准。到骨距离是几何距离，不是进针深度。供科研和教学使用，不构成医疗建议。</p>
    <p class="small">人体模型：“Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0”; “BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan”.</p>
  </div>
</footer>
</body>
</html>
`;
}

const imageLd = (src: string, name: string) => ld({
  '@context': 'https://schema.org', '@type': 'ImageObject', name, contentUrl: `${SITE_URL}${src}`, license: LICENSE, acquireLicensePage: `${ZH}#license`,
  creditText: 'Acu361, Z-Anatomy, BodyParts3D', copyrightNotice: 'Human Motion & Molecular Health Lab, Purdue University',
  creator: { '@type': 'Organization', name: 'Human Motion & Molecular Health Lab, Purdue University', url: LAB_URL },
});

export function renderPages(points: Point[], css: string): Page[] {
  const codes = codesOf(points);
  const ofMer = (m: string) => codes.filter((c) => c.meridian === m).sort((a, b) => a.index - b.index);
  const chip = (c: Code, up: string) => `<a href="${up}${c.code}/">${esc(c.zh)}<small>${c.code}</small></a>`;
  const pages: Page[] = [];

  for (const c of codes) {
    const m = MERIDIAN.get(c.meridian)!, line = ofMer(c.meridian), i = line.indexOf(c), prev = line[i - 1], next = line[i + 1];
    const p = c.left, bone = boneZh(p.nearest_bone), boneEn = p.nearest_bone.replace(/\.(l|r)$/, ''), place = placeOf(c.code);
    const near = codes.filter((o) => o !== c)
      .map((o) => ({ o, d: Math.min(...[o.left, o.right].filter((q) => q !== null).map((q) => dist(p.pos, q.pos))) }))
      .sort((a, b) => a.d - b.d).slice(0, 6);
    const img = `img/points/${c.code}.webp`, imgBone = `img/points/${c.code}-bone.webp`;
    const away = (o: Code) => `${esc(o.zh)}（<a href="../${o.code}/">${o.code}</a>），相距 ${mm(dist(p.pos, o.left.pos))} mm`;
    const order = prev && next ? `经线上，它的前一个穴是${away(prev)}；后一个是${away(next)}。`
      : next ? `${m.zh}从这里开始，下一个穴是${away(next)}。` : `它是${m.zh}的最后一个穴，前一个是${away(prev)}。`;
    const pos = (q: Point) => q.pos.map((v) => v.toFixed(2)).join(', ');
    const row = (side: string, q: Point) => `<tr><th scope="row">${side}坐标</th><td><span class="tnum">${pos(q)}</span> <small>mm</small> <code>${q.id}</code></td></tr>`;
    const link = (o: Code | undefined, rel: 'prev' | 'next') => (o ? `<a rel="${rel}" href="../${o.code}/">${rel === 'prev' ? '← ' : ''}${esc(o.zh)} ${o.code}${rel === 'next' ? ' →' : ''}</a>` : '<span></span>');
    pages.push({
      path: `zh/${c.code}`, images: [img, imgBone],
      html: shell({
        path: `zh/${c.code}`, css, image: img,
        title: `${c.zh}穴的准确位置图（${c.code}）：3D 图解和坐标 | Acu361`,
        desc: `${c.zh}穴（${c.code}，${c.pinyin}）在${place}，属${m.zh}。看它在 3D 人体上的准确位置图、${c.right ? '左右两侧的' : ''}毫米坐标、最近的骨和附近的穴位，还可以转着看。坐标免费下载。`,
        head: `${imageLd(img, `${c.zh}穴（${c.code}）位置图`)}\n${imageLd(imgBone, `${c.zh}穴（${c.code}）与${bone}的位置关系图`)}\n`,
        crumbs: [[m.zh, m.code], [`${c.zh} ${c.code}`, c.code]],
        body: `<header class="ref-head">
  <h1>${esc(c.zh)}穴<span class="ref-code">${c.code}</span></h1>
  <p class="ref-sub"><span class="dot" style="background:${m.color}"></span>${m.zh} · ${place} · ${esc(c.pinyin)}</p>
</header>
<div class="plates">
${plate(img, `${c.zh}穴（${c.code}）位置图，在${place}，标出附近的穴位`, `${esc(c.zh)}在皮肤上的位置和附近的穴位`)}
${plate(imgBone, `${c.zh}穴（${c.code}）透视图，离它最近的骨是${bone}`, `同一个角度透过皮肤看，染色的是离它最近的${bone}`)}
</div>
<div class="ref-cols">
  <div class="prose">
    <p>${esc(c.zh)}（${c.code}）是${m.zh}的第 ${c.index} 个穴，在${place}，${c.right ? '左右各一' : '位于身体正中线上'}。在这具身高 1709.5 mm 的模型上，它离脚底 ${mm(p.pos[1])} mm${c.right ? `，离正中线 ${mm(Math.abs(p.pos[0]))} mm` : ''}，到${bone}表面的直线距离是 ${mm(p.bone_distance_mm)} mm。</p>
    <p>${order}</p>
    <p>这个位置是七位针灸师组成的专家组逐穴讨论后的共识，标在开放人体模型的皮肤上。<a href="../#annotation">定位过程</a></p>
    <div class="btn-row"><a class="btn primary" href="../#${p.id}">在 3D 模型里看${esc(c.zh)}</a><a class="btn" href="../points.csv">下载全部坐标</a></div>
  </div>
  <div class="table-wrap"><table class="files ref-table"><tbody>
    ${c.right ? row('左侧', p) + row('右侧', c.right) : row('', p)}
    <tr><th scope="row">最近的骨</th><td>${bone} <small>${esc(boneEn)}</small></td></tr>
    <tr><th scope="row">到骨距离</th><td><span class="tnum">${mm(p.bone_distance_mm)}</span> <small>mm</small></td></tr>
    <tr><th scope="row">附近的穴位</th><td><ul class="near">${near.map(({ o, d }) => `<li><a href="../${o.code}/">${esc(o.zh)} ${o.code}</a> <span class="tnum">${mm(d)}</span> <small>mm</small></li>`).join('')}</ul></td></tr>
  </tbody></table></div>
</div>
<p class="note">坐标依次是 x、y、z：x 从正中线量起，向身体左侧为正；y 从脚底量起，向上为正；z 向前为正。</p>
<nav class="pager" aria-label="同一条经的前后穴位">${link(prev, 'prev')}<a href="../${m.code}/">${m.zh}</a>${link(next, 'next')}</nav>`,
      }),
    });
  }

  MERIDIANS.forEach((m, k) => {
    const line = ofMer(m.code), a = line[0], b = line[line.length - 1], parts = PARTS[m.code], imgs = parts.map((_, i) => `img/meridians/${m.code}-${i + 1}.webp`), img = imgs[0];
    const range = (q: (typeof parts)[number]) => `${m.code}${q.from}–${m.code}${q.to}${q.also ? `、${m.code}${q.also[0]}–${m.code}${q.also[1]}` : ''}`;
    const prev = MERIDIANS[k - 1], next = MERIDIANS[k + 1];
    const link = (o: typeof m | undefined, back: boolean) => (o ? `<a href="../${o.code}/">${back ? '← ' : ''}${o.zh}${back ? '' : ' →'}</a>` : '<span></span>');
    pages.push({
      path: `zh/${m.code}`, images: imgs,
      html: shell({
        path: `zh/${m.code}`, css, image: img,
        title: `${m.zh}穴位图：${line.length} 个穴位的位置与三维坐标 | Acu361`,
        desc: `${m.zh}（${m.code}）共 ${line.length} 个穴，起于${a.zh}，止于${b.zh}。全经穴位图，每个穴位的三维坐标（毫米）、所在部位和最近的骨，数据免费下载。`,
        head: `${imgs.map((f, i) => imageLd(f, `${m.zh}穴位图：${parts[i].zh}`)).join('\n')}\n`,
        crumbs: [[m.zh, m.code]],
        body: `<header class="ref-head">
  <h1>${m.zh}<span class="ref-code">${m.code}</span></h1>
  <p class="ref-sub"><span class="dot" style="background:${m.color}"></span>${line.length} 个穴，起于${esc(a.zh)}，止于${esc(b.zh)}${a.right ? ' · 左右对称' : ' · 在身体正中线上'}</p>
</header>
<div class="plates n${parts.length}">
${parts.map((q, i) => plate(imgs[i], `${m.zh}穴位图：${q.zh}，${range(q)}`, `${q.zh}：${range(q)}`, i > 1)).join('\n')}
</div>
<div class="table-wrap"><table class="files mer-table">
  <thead><tr><th>编码</th><th>穴名</th><th>拼音</th><th>部位</th><th>${a.right ? '左侧坐标' : '坐标'} x, y, z（mm）</th><th>最近的骨</th><th class="num">到骨距离</th></tr></thead>
  <tbody>${line.map((c) => `<tr><td><code>${c.code}</code></td><td><a href="../${c.code}/">${esc(c.zh)}</a></td><td>${esc(c.pinyin)}</td><td>${placeOf(c.code)}</td><td class="tnum">${c.left.pos.map((v) => v.toFixed(2)).join(', ')}</td><td>${boneZh(c.left.nearest_bone)}</td><td class="num">${mm(c.left.bone_distance_mm)}</td></tr>`).join('\n')}</tbody>
</table></div>
<p class="note">图里标的是左侧的穴位，虚线圈表示从这个角度看被身体挡住。${a.right ? '右侧的点是左侧的镜像，x 取相反数。' : ''}x 从正中线量起，向身体左侧为正；y 从脚底量起，向上为正；z 向前为正。<a href="../points.csv">下载全部 670 个点的坐标表</a></p>
<nav class="pager" aria-label="其他经脉">${link(prev, true)}<a href="../points/">全部穴位</a>${link(next, false)}</nav>`,
      }),
    });
  });

  pages.push({
    path: 'zh/points', images: [],
    html: shell({
      path: 'zh/points', css, head: '', image: CARD,
      title: '361 个人体穴位一览表：名称、位置图和坐标 | Acu361',
      desc: 'WHO 标准全部 361 个经穴的中文名、拼音和编码，按十四经和身体部位排列。每个穴位都有位置图和三维坐标，坐标表可以下载 CSV 和 JSON。',
      crumbs: [['全部穴位', 'points']],
      body: `<header class="ref-head">
  <h1>361 个穴位一览表</h1>
  <p class="ref-sub">WHO 标准的全部 361 个经穴，共 670 个点（309 个双侧穴左右各一，52 个在正中线上）</p>
</header>
<div class="find"><label for="q">找穴位</label><input id="q" type="search" placeholder="列缺、Lieque 或 LU7" autocomplete="off" spellcheck="false"></div>
<p class="note">下载坐标：<a href="../points.csv">中文坐标表</a>，中文表头，Excel 可以直接打开；写程序用 <a href="../../data/points.csv">points.csv</a> 或 <a href="../../data/points.json">points.json</a>。</p>
<section><h2 class="ref-h2">按经脉</h2>
${MERIDIANS.map((m) => `<div class="group"><h3><span class="dot" style="background:${m.color}"></span><a href="../${m.code}/">${m.zh}</a> <small>${m.code} · ${ofMer(m.code).length} 穴</small></h3><p class="chips">${ofMer(m.code).map((c) => chip(c, '../').replace('<a ', `<a data-k="${`${c.zh} ${c.pinyin} ${c.code}`.toLowerCase()}" `)).join('')}</p></div>`).join('\n')}
</section>
<section><h2 class="ref-h2">按部位</h2>
${REGION_NAMES.map((r) => `<div class="group"><h3>${r} <small>${codes.filter((c) => REGION.get(c.code) === r).length} 穴</small></h3><p class="chips">${codes.filter((c) => REGION.get(c.code) === r).map((c) => chip(c, '../').replace('<a ', `<a data-k="${`${c.zh} ${c.pinyin} ${c.code}`.toLowerCase()}" `)).join('')}</p></div>`).join('\n')}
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
    }),
  });
  return pages;
}

// the coordinates with Chinese headings and names; the byte order mark lets Excel read the characters
export function chineseTable(points: Point[]) {
  const side = { L: '左', R: '右', M: '正中线' };
  const rows = points.map((p) => [p.id, p.code, p.name_zh, p.name_pinyin, MERIDIAN.get(p.meridian)!.zh, p.index, side[p.side], placeOf(p.code),
    ...p.pos.map((v) => v.toFixed(2)), boneZh(p.nearest_bone), p.nearest_bone, p.bone_distance_mm.toFixed(1)]);
  return `\ufeff${[['点编号', '穴位编码', '穴名', '拼音', '经脉', '经内序号', '侧别', '部位', 'x（毫米）', 'y（毫米）', 'z（毫米）', '最近的骨', '最近的骨（英文）', '到骨距离（毫米）'], ...rows].map((r) => r.map((v) => (/[",]/.test(`${v}`) ? `"${`${v}`.replace(/"/g, '""')}"` : v)).join(',')).join('\r\n')}\r\n`;
}

export const meridianLinks = (points: Point[]) => MERIDIANS.map((m) => `<li><a href="${m.code}/"><span class="dot" style="background:${m.color}"></span>${m.zh}<small>${m.code} · ${new Set(points.filter((p) => p.meridian === m.code).map((p) => p.code)).size} 穴</small></a></li>`).join('');

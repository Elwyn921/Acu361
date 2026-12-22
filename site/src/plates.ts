// Plate mode (?figure=plates): draws the pictures of the reference pages with the explorer's own scene, for
// scripts/make_figures.mjs. window.acu361fig.shots lists the files, draw(file) redraws the plate. zh/?figure=plates letters
// them in Chinese; the English ones go to a folder en/:
//   points/LU7.webp         the point on the skin, with its neighbours and its place on the body
//   points/LU7-bone.webp    the same view through the skin, the nearest bone tinted and named
//   meridians/LU-1.webp     a stretch of a meridian with every point named (see PARTS in ref.ts)
import * as THREE from 'three';
import { loadAtlas, type Point } from './data';
import { Viewer, BODY_CENTER, BODY_HEIGHT } from './viewer/viewer';
import { MERIDIANS, MERIDIAN, type LayerId } from './palette';
import { getLang } from './i18n';
import { PARTS, boneOf, upper } from './ref';

export const W = 720, H = 900;
const V3 = THREE.Vector3;
const FOV = 24;

const lang = getLang(), dir = lang === 'zh' ? '' : 'en/';
const nameOf = (q: Point) => (lang === 'zh' ? `${q.name_zh}<b>${q.code}</b>` : `${q.code}<i>${q.name_pinyin}</i>`);
const el = (cls: string, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };

// Limbs are drawn alone: one plane passes through the gap between the left arm and the trunk, from (164.5, 1190) to
// (206, 740), one between the legs. They also make the inner side of a limb visible.
const ARM = new THREE.Plane().setFromNormalAndCoplanarPoint(new V3(450, 41.5, 0).normalize(), new V3(164.5, 1190, 0));
const LEG = new THREE.Plane(new V3(1, 0, 0), 0);
const FEET = new THREE.Plane(new V3(0, -1, 0), 690); // below the fingertips
const onArm = (p: THREE.Vector3) => p.y < 1192 && ARM.distanceToPoint(p) > 0;
const cutFor = (ps: THREE.Vector3[]) => (ps.every(onArm) ? [ARM] : ps.some(onArm) ? [] : ps.every((p) => p.y < 300) ? [LEG, FEET] : ps.every((p) => p.y < 700) ? [LEG] : []);
const kept = (p: THREE.Vector3, planes: THREE.Plane[]) => planes.every((f) => f.distanceToPoint(p) > 0);
const FRONT = new V3(0, 0, 1), BACK = new V3(0, 0, -1), LEFT = new V3(1, 0, 0), INNER = new V3(-1, 0, 0);

export async function runPlates() {
  const atlas = await loadAtlas();
  const fig = el('fig plate'); fig.style.cssText = `width:${W}px;height:${H}px`;
  const canvas = document.createElement('canvas'); canvas.className = 'fig-gl'; fig.append(canvas);
  const over = el('plate-over'); fig.append(over);
  document.body.append(fig);
  const v = new Viewer(canvas, atlas, { preserve: true, interactive: false });
  v.requestRender = () => {};
  v.setTheme({ dark: false, ink: '#2a2622', skin: '#e6d8c6' });
  v.backdrop.visible = false; v.floor.visible = false; v.autoLineWidth = false;
  const r = v.renderer, dpr = window.devicePixelRatio || 1; r.setPixelRatio(dpr); r.setSize(W, H, false); r.localClippingEnabled = true;
  await Promise.all((['skin', 'bone'] as LayerId[]).map((id) => v.body.load(id)));
  const lights = v.camera.children.slice();
  const ray = new THREE.Raycaster();
  const solid: THREE.Object3D[] = [v.body.skinMesh!, v.body.garment!];

  // one left-side or midline point per code
  const left = new Map<string, Point>();
  for (const p of atlas.points) { const q = left.get(p.code); if (!q || p.pos[0] > q.pos[0]) left.set(p.code, p); }
  const at = (p: Point) => new V3(...(atlas.lift.points[p.id] || p.pos));

  // is the point seen from `cam`, with the clipping planes applied?
  const seen = (p: THREE.Vector3, cam: THREE.Vector3, planes: THREE.Plane[]) => {
    const d = p.clone().sub(cam); const L = d.length();
    ray.set(cam, d.normalize()); ray.far = L - 2.5;
    return !ray.intersectObjects(solid, true).some((h) => kept(h.point, planes));
  };

  const spanOf = (p: Point) => { // height of the picture in mm: smaller where points lie close together
    const c = at(p); const d = [...left.values()].map((q) => at(q).distanceTo(c)).sort((a, b) => a - b);
    return THREE.MathUtils.clamp(d[5] * 5.2, 190, 380);
  };

  function camera(p: Point) {
    const pos = at(p), n = v.body.normalAt(new V3(...p.pos))!, span = spanOf(p), mid = p.side === 'M';
    // where the shorts bridge a gap the skin faces sideways: take the direction to the cloth instead
    const out = pos.clone().sub(new V3(...p.pos)); if (out.length() > 3) n.copy(out.normalize());
    if (mid) n.setX(0).normalize(); // points of the midline are seen from the midline plane
    const D = span / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const planes = cutFor([pos]);
    // look along the normal, pulled towards the nearest straight view (front and back first on trunk and head), horizon level
    const w = planes.length ? 1 : 1.7;
    const card = ([[FRONT, w], [BACK, w], [LEFT, 1], ...(planes.length ? [[INNER, 1]] : [])] as [THREE.Vector3, number][]).sort((x, y) => y[0].dot(n) * y[1] - x[0].dot(n) * x[1])[0][0];
    const want = n.clone().multiplyScalar(0.55).addScaledVector(card, 0.45);
    want.y = Math.abs(n.y) > 0.8 ? THREE.MathUtils.clamp(n.y * 0.9, -0.95, 0.9) : THREE.MathUtils.clamp(want.y, -0.3, 0.45);
    const under = p.code === 'CV1'; if (under) want.copy(BACK).setY(-0.2); // the perineum: from behind, slightly from below
    want.normalize();
    const tries: { d: THREE.Vector3; a: number }[] = [];
    const s = new THREE.Spherical();
    for (let yaw = -90; yaw <= 90; yaw += 10) for (let pitch = -50; pitch <= 50; pitch += 10) {
      s.setFromVector3(want); s.theta += THREE.MathUtils.degToRad(yaw); s.phi = THREE.MathUtils.clamp(s.phi + THREE.MathUtils.degToRad(pitch), 0.15, Math.PI - 0.15);
      const d = new V3().setFromSpherical(s); tries.push({ d, a: d.angleTo(want) + (d.dot(n) < 0.25 && !under ? 9 : 0) + (mid && Math.abs(d.x) > 0.01 ? 0.6 : 0) });
    }
    tries.sort((x, y) => x.a - y.a);
    const hit = tries.find((t) => seen(pos, pos.clone().addScaledVector(t.d, D), planes));
    const dir = (hit || tries[0]).d;
    const cam = new THREE.PerspectiveCamera(FOV, W / H, 20, 30000);
    cam.position.copy(pos).addScaledVector(dir, D); cam.lookAt(pos); cam.updateMatrixWorld(true);
    return { cam, pos, dir, planes, off: THREE.MathUtils.radToDeg(dir.angleTo(want)), ok: !!hit, span };
  }

  const setClip = (planes: THREE.Plane[]) => v.scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) m.clippingPlanes = planes; });
  // own: points in full colour, the rest small and pale (or not drawn); points cut away with the body are not drawn
  function paint(planes: THREE.Plane[], look: (q: Point) => 'own' | 'pale' | 'none') {
    const c = new THREE.Color();
    atlas.points.forEach((q, i) => {
      const k = kept(at(q), planes) ? look(q) : 'none';
      c.set(MERIDIAN.get(q.meridian)!.color); if (k === 'pale') c.lerp(v.dimColor, 0.45);
      v.points.setColor(i, c); v.points.setFlag(i, 0); v.points.setSize(i, k === 'own' ? 0.8 : k === 'pale' ? 0.55 : 0);
    });
    v.points.setStyle({ worldMm: 5.2, minPx: 13 * dpr, maxPx: 22 * dpr });
  }

  function draw(cam: THREE.Camera, box: [number, number, number, number], bg: string) {
    const [x, y, w, h] = box;
    v.scene.add(cam); for (const l of lights) cam.add(l);
    cam.updateMatrixWorld(true);
    v.points.setView(cam, { w: w * dpr, h: h * dpr }); v.lines.setResolution(w * dpr, h * dpr, dpr);
    r.setScissorTest(true); r.setViewport(x, H - y - h, w, h); r.setScissor(x, H - y - h, w, h); r.setClearColor(bg, 1); r.clear();
    r.render(v.scene, cam);
    for (const l of lights) v.camera.add(l); v.scene.remove(cam); r.setScissorTest(false);
  }

  const boneMesh = (name: string) => { // the named node holds the mesh as its child
    let m: THREE.Mesh | null = null;
    v.body.layers.get('bone')!.group.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name))!.traverse((o) => { if ((o as THREE.Mesh).isMesh) m = o as THREE.Mesh; });
    return m! as THREE.Mesh;
  };
  const tint = new THREE.MeshStandardMaterial({ color: '#c98a55', roughness: 0.7, side: THREE.DoubleSide });

  function point(code: string, layer: 'skin' | 'bone') {
    const p = left.get(code)!, color = MERIDIAN.get(p.meridian)!.color, view = camera(p);
    over.innerHTML = '';
    const names: LayerId[] = layer === 'skin' ? ['skin'] : ['skin', 'bone'];
    for (const L of v.body.layers.values()) v.body.want(L.id, names.includes(L.id));
    v.body.setSkinOpacity(layer === 'skin' ? 1 : 0.26);
    paint(view.planes, (q) => (q === p ? 'none' : q.meridian === p.meridian ? 'own' : layer === 'skin' ? 'pale' : 'none'));
    for (const m of MERIDIANS) v.lines.setState(m.code, m.code === p.meridian ? 1 : layer === 'skin' ? 0.5 : 0, v.dimColor);
    v.lines.setWidth(3 / dpr);
    const bone = layer === 'bone' ? boneMesh(p.nearest_bone) : null;
    const mat = bone?.material; if (bone) bone.material = tint;
    setClip(view.planes);
    draw(view.cam, [0, 0, W, H], '#f6f1e8');
    setClip([]);
    if (bone) bone.material = mat!;
    const taken = layer === 'skin' ? inset(p, view) : null;
    const s = pixel(view.cam)(view.pos);
    const e = el('here'); e.style.cssText = `left:${s.x.toFixed(1)}px;top:${s.y.toFixed(1)}px;--c:${color}`; over.append(e);
    let lost = 0;
    if (layer === 'skin') lost = label(p, view, color, taken); else {
      const b = onBone(bone!, view), k = pixel(view.cam)(b);
      place([{ s, text: nameOf(p), kind: 'main', color: '#1f1c18' }, { s: k, text: upper(boneOf(p.nearest_bone, lang)), kind: 'bone', color: '#7a3f12' }],
        [[s.x - 20, s.y - 20, s.x + 20, s.y + 20]], [0, 16, 34, 60, 90]);
    }
    return { off: Math.round(view.off), ok: view.ok, clip: view.planes.length, span: Math.round(view.span), dir: view.dir.toArray().map((x) => +x.toFixed(2)), lost };
  }

  // a spot in the visible middle of the tinted bone, for its name
  function onBone(bone: THREE.Mesh, view: ReturnType<typeof camera>) {
    const P = bone.geometry.getAttribute('position'), w = new V3(), px = pixel(view.cam);
    let best = new V3(), score = Infinity;
    for (let i = 0; i < P.count; i += Math.ceil(P.count / 1500)) {
      w.fromBufferAttribute(P, i).applyMatrix4(bone.matrixWorld);
      if (!kept(w, view.planes)) continue;
      const s = px(w); const edge = Math.min(s.x, W - s.x, s.y, H - s.y);
      const c = Math.abs(w.distanceTo(view.pos) - view.span * 0.22) + (edge < 60 ? 1000 - edge : 0) + w.distanceTo(view.cam.position) * 0.15;
      if (c < score) { score = c; best = w.clone(); }
    }
    return best;
  }

  type Box = [number, number, number, number];
  const pixel = (cam: THREE.Camera, w = W, h = H) => (q: THREE.Vector3) => { const s = q.clone().project(cam); return { x: (s.x + 1) / 2 * w, y: (1 - s.y) / 2 * h }; };

  // small view of the whole body in the emptiest corner; returns the space it takes
  function inset(p: Point, view: ReturnType<typeof camera>): Box {
    const w = 150, h = 344, m = 18, px = pixel(view.cam);
    const around = atlas.points.map((q) => px(at(q)));
    const corners: Box[] = [[m, H - m - h, m + w, H - m], [W - m - w, H - m - h, W - m, H - m], [m, m, m + w, m + h], [W - m - w, m, W - m, m + h]];
    const load = (b: Box) => around.filter((s) => s.x > b[0] - 8 && s.x < b[2] + 8 && s.y > b[1] - 8 && s.y < b[3] + 8).length;
    const box = corners.map((b) => ({ b, n: load(b) })).sort((x, y) => x.n - y.n)[0].b;
    const d = view.dir.z < -0.35 ? BACK : view.dir.z < 0.35 && view.dir.x > 0.5 ? LEFT : FRONT;
    const half = BODY_HEIGHT * 1.05 / 2, c = new V3(0, BODY_CENTER.y - 10, 0);
    const cam = new THREE.OrthographicCamera(-half * w / h, half * w / h, half, -half, 10, 10000);
    cam.position.copy(c).addScaledVector(d, 4000); cam.lookAt(c);
    v.points.mesh.visible = false; v.lines.group.visible = false;
    draw(cam, [box[0], box[1], w, h], '#fffdf9');
    v.points.mesh.visible = true; v.lines.group.visible = true;
    const s = pixel(cam, w, h)(at(p));
    const e = el('inset', `<i style="left:${s.x.toFixed(1)}px;top:${s.y.toFixed(1)}px"></i>`);
    e.style.cssText = `left:${box[0]}px;top:${box[1]}px;width:${w}px;height:${h}px`; over.append(e);
    return box;
  }

  function label(p: Point, view: ReturnType<typeof camera>, color: string, taken: Box | null) {
    const px = pixel(view.cam);
    const boxes: Box[] = taken ? [[taken[0] - 4, taken[1] - 4, taken[2] + 4, taken[3] + 4]] : [];
    const items = [...left.values(), ...atlas.points.filter((q) => q.side !== 'M' && left.get(q.code) !== q)]
      .map((q) => ({ q, w: at(q) })).filter(({ w }) => kept(w, view.planes))
      .map((o) => ({ ...o, s: px(o.w) })).filter(({ s }) => s.x > 6 && s.x < W - 6 && s.y > 6 && s.y < H - 6)
      .map((o) => ({ ...o, d: o.w.distanceTo(view.pos) })).sort((a, b) => a.d - b.d).slice(0, 26)
      .filter((o) => o.q === p || (!boxes.some((b) => o.s.x > b[0] && o.s.x < b[2] && o.s.y > b[1] && o.s.y < b[3]) && seen(o.w, view.cam.position, view.planes)));
    for (const o of items) { const k = o.q === p ? 20 : 8; boxes.push([o.s.x - k, o.s.y - k, o.s.x + k, o.s.y + k]); }
    return place(items.map((o) => ({ s: o.s, text: nameOf(o.q), kind: o.q === p ? 'main' : o.q.meridian === p.meridian ? 'own' : '', color: o.q === p ? '#1f1c18' : o.q.meridian === p.meridian ? color : '' })), boxes);
  }

  // puts each label on the nearest free spot around its point, in the order given; far spots get a leader line. The first
  // label is always placed, others are dropped when there is no room.
  function place(items: { s: { x: number; y: number }; text: string; kind: string; color: string }[], boxes: Box[], reach = [0, 16, 34]) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'leaders'); over.append(svg);
    const hit = (b: Box) => (b[0] < 8 || b[1] < 8 || b[2] > W - 8 || b[3] > H - 8 ? 100 : 0) + boxes.filter((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]).length;
    type Label = { s: { x: number; y: number }; e: HTMLElement; b: Box; far: number; color: string };
    const put: Label[] = []; let lost = 0;
    items.forEach(({ s, text, kind, color }, k) => {
      const e = el(`pl ${kind}`, text); e.style.color = color; over.append(e);
      const spot = () => {
        const w = e.offsetWidth, h = e.offsetHeight, g0 = kind === 'main' ? 26 : 12;
        const spots = reach.flatMap((far) => { const g = g0 + far, c = g * 0.72; return ([
          [s.x + g, s.y - h / 2], [s.x - g - w, s.y - h / 2], [s.x + c, s.y - h - c * 0.6], [s.x - w - c, s.y - h - c * 0.6], [s.x + c, s.y + c * 0.6], [s.x - w - c, s.y + c * 0.6],
          [s.x - w / 2, s.y - h - g], [s.x - w / 2, s.y + g]] as [number, number][]).map(([x, y]) => ({ b: [x - 2, y, x + w + 2, y + h] as Box, far })); });
        const scored = spots.map((o) => ({ ...o, n: hit(o.b) }));
        return scored.find((o) => !o.n) || (k === 0 ? scored.sort((x, y) => x.n - y.n)[0] : null);
      };
      let best = spot();
      const name = e.querySelector('i'); if (!best && name) { name.remove(); best = spot(); } // no room for the name: the code alone
      if (!best) { e.remove(); lost++; return; }
      boxes.push(best.b); put.push({ s, e, b: best.b, far: best.far, color });
    });
    // leader line from the point to the edge of its label
    const end = (l: Label) => ({ x: Math.min(Math.max(l.s.x, l.b[0]), l.b[2]), y: Math.min(Math.max(l.s.y, l.b[1] + 4), l.b[3] - 4) });
    const turn = (p: { x: number; y: number }, q: { x: number; y: number }, r: { x: number; y: number }) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    const cross = (l: Label, m: Label) => { const p = end(l), q = end(m); return turn(l.s, p, m.s) * turn(l.s, p, q) < 0 && turn(m.s, q, l.s) * turn(m.s, q, p) < 0; };
    const moved = (l: Label, to: Box): Box => { const w = l.b[2] - l.b[0], h = l.b[3] - l.b[1], x = (to[0] + to[2] - w) / 2, y = (to[1] + to[3] - h) / 2; return [x, y, x + w, y + h]; };
    for (const l of put) for (const m of put) if (l !== m && cross(l, m)) { // two crossing leaders: exchange the labels if that fits
      const bl = l.b, bm = m.b, nl = moved(l, bm), nm = moved(m, bl);
      boxes.splice(boxes.indexOf(bl), 1); boxes.splice(boxes.indexOf(bm), 1);
      if (!hit(nl) && !hit(nm)) { l.b = nl; m.b = nm; if (cross(l, m)) { l.b = bl; m.b = bm; } }
      boxes.push(l.b, m.b);
    }
    for (const l of put) {
      l.e.style.transform = `translate(${(l.b[0] + 2).toFixed(1)}px, ${l.b[1].toFixed(1)}px)`;
      const q = end(l);
      if (Math.hypot(q.x - l.s.x, q.y - l.s.y) > (l.e.classList.contains('main') ? 48 : 20)) svg.insertAdjacentHTML('beforeend', `<line x1="${l.s.x.toFixed(1)}" y1="${l.s.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}" stroke="${l.color || '#6f675c'}"/>`);
    }
    return lost;
  }

  // a stretch of one meridian on the left side, seen from where most of its points are visible
  function part(mer: string, k: number) {
    const { from, to, also } = PARTS[mer][k];
    const ps = [...left.values()].filter((q) => q.meridian === mer && ((q.index >= from && q.index <= to) || (also && q.index >= also[0] && q.index <= also[1]))).sort((a, b) => a.index - b.index);
    const ws = ps.map(at), ns = ps.map((q) => v.body.normalAt(new V3(...q.pos))!), planes = cutFor(ws), color = MERIDIAN.get(mer)!.color;
    const mid = new THREE.Box3().setFromPoints(ws).getCenter(new V3());
    let best = { dir: FRONT, n: -Infinity };
    for (let yaw = 0; yaw < 360; yaw += 15) for (const pitch of [0, 12, -12, 24, 40]) {
      const dir = new V3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - pitch), THREE.MathUtils.degToRad(yaw));
      const n = ws.reduce((s, w, i) => s + (ns[i].dot(dir) > 0.12 && seen(w, w.clone().addScaledVector(dir, 2500), planes) ? 1 + 0.35 * ns[i].dot(dir) : 0), 0) - (pitch ? 0.02 * ws.length : 0) - (yaw % 90 ? 0.02 * ws.length : 0);
      if (n > best.n) best = { dir, n };
    }
    // step back until every point lies inside the margins kept for the labels
    const cam = new THREE.PerspectiveCamera(FOV, W / H, 20, 30000); const px = pixel(cam); const target = mid.clone();
    let D = 500;
    for (let k = 0; k < 60; k++) {
      cam.position.copy(target).addScaledVector(best.dir, D); cam.lookAt(target); cam.updateMatrixWorld(true);
      const s = ws.map(px); const x0 = Math.min(...s.map((q) => q.x)), x1 = Math.max(...s.map((q) => q.x)), y0 = Math.min(...s.map((q) => q.y)), y1 = Math.max(...s.map((q) => q.y));
      const fit = Math.max((x1 - x0) / (W - 330), (y1 - y0) / (H - 130), 230 / (2 * D * Math.tan(THREE.MathUtils.degToRad(FOV / 2))));
      const mmPx = 2 * D * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / H;
      const right = new V3().setFromMatrixColumn(cam.matrixWorld, 0), up = new V3().setFromMatrixColumn(cam.matrixWorld, 1);
      target.addScaledVector(right, ((x0 + x1) / 2 - W / 2) * mmPx).addScaledVector(up, -((y0 + y1) / 2 - H / 2) * mmPx);
      D *= THREE.MathUtils.clamp(fit, 0.8, 1.25);
    }
    over.innerHTML = '';
    for (const L of v.body.layers.values()) v.body.want(L.id, L.id === 'skin');
    v.body.setSkinOpacity(1);
    paint(planes, (q) => (ps.includes(q) ? 'own' : 'none'));
    for (const m of MERIDIANS) v.lines.setState(m.code, m.code === mer ? 1 : 0, v.dimColor);
    v.lines.setWidth(3 / dpr);
    setClip(planes); draw(cam, [0, 0, W, H], '#f6f1e8'); setClip([]);
    const items = ps.map((q, i) => ({ q, s: px(ws[i]), vis: seen(ws[i], cam.position, planes) }));
    for (const o of items) if (!o.vis) { const e = el('behind'); e.style.cssText = `left:${o.s.x.toFixed(1)}px;top:${o.s.y.toFixed(1)}px;--c:${color}`; over.append(e); }
    const lost = place(items.map((o) => ({ s: o.s, text: nameOf(o.q), kind: 'own', color })), items.map(({ s }) => [s.x - 8, s.y - 8, s.x + 8, s.y + 8] as Box), [0, 10, 22, 36, 54, 76, 100, 130]);
    return { n: ps.length, hidden: items.filter((o) => !o.vis).map((o) => o.q.code), lost, dir: best.dir.toArray().map((x) => +x.toFixed(2)), span: Math.round(2 * D * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) };
  }

  const shots: Record<string, () => unknown> = {};
  for (const c of left.keys()) { shots[`${dir}points/${c}.webp`] = () => point(c, 'skin'); shots[`${dir}points/${c}-bone.webp`] = () => point(c, 'bone'); }
  for (const [m, list] of Object.entries(PARTS)) list.forEach((_, k) => { shots[`${dir}meridians/${m}-${k + 1}.webp`] = () => part(m, k); });
  (window as unknown as { acu361fig: unknown }).acu361fig = { ready: true, w: W, h: H, shots: Object.keys(shots), draw: (f: string) => shots[f]() };
}

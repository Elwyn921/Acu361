// Words of the Chinese reference pages and their pictures: body regions of the 361 points, names of the bones in
// `nearest_bone`, and the pictures of each meridian. The dataset itself stays as it is; these are for reading only.

// region -> point numbers per meridian. Regions are plain names of body parts, assigned by the lab.
const REGIONS: Record<string, string> = {
  头面部: 'LI19-20 ST1-8 SI18-19 BL1-9 TE17-23 GB1-19 GV17-28 CV24',
  颈部: 'LI17-18 ST9-12 SI16-17 BL10 TE16 GB20 GV14-16 CV22-23',
  肩部: 'LI15-16 HT1 SI9-13 TE14-15 GB21',
  胸部: 'LU1-2 ST13-18 SP17-21 KI22-27 PC1 GB22-24 LR14 CV16-21',
  腹部: 'ST19-30 SP12-16 KI11-21 GB25-28 LR12-13 CV2-15',
  背部: 'SI14-15 BL11-21 BL41-50 GV6-13',
  腰部: 'BL22-26 BL51-52 GV3-5',
  骶臀部: 'BL27-36 BL53-54 GB29-30 GV1-2 CV1',
  上臂: 'LU3-4 LI13-14 HT2 PC2 TE11-13',
  肘部: 'LU5 LI11-12 HT3 SI8 PC3 TE10',
  前臂: 'LU6-8 LI6-10 HT4-6 SI6-7 PC4-6 TE5-9',
  腕部: 'LU9 LI5 HT7 SI4-5 PC7 TE4',
  手部: 'LU10-11 LI1-4 HT8-9 SI1-3 PC8-9 TE1-3',
  大腿: 'ST31-34 SP10-11 BL37 GB31-32 LR9-11',
  膝部: 'ST35 BL38-40 KI10 GB33 LR8',
  小腿: 'ST36-40 SP6-9 BL55-59 KI7-9 GB34-39 LR5-7',
  踝部: 'ST41 SP5 BL60 KI3 GB40 LR4',
  足部: 'ST42-45 SP1-4 BL61-67 KI1-2 KI4-6 GB41-44 LR1-3',
};
// a closer word where the region name alone would mislead
const PLACE: Record<string, string> = {
  HT1: '腋窝', SI11: '肩胛部', SI12: '肩胛部', SI13: '肩胛部', TE15: '肩胛部', TE17: '耳后', TE18: '耳后', TE19: '耳后',
  GB12: '耳后', GB20: '颈后', BL10: '颈后', GV14: '颈后', GV15: '颈后', GV16: '颈后', GV20: '头顶', CV8: '肚脐',
  ST30: '腹股沟', SP12: '腹股沟', LR12: '腹股沟', GB25: '侧腹部', GB26: '侧腹部', LR13: '侧腹部', GV1: '会阴部', CV1: '会阴部',
  BL36: '臀部', BL53: '臀部', BL54: '臀部', GB29: '髋部', GB30: '臀部', KI1: '足底',
};

// The pictures of each meridian: first and last point, further points on the same picture, and what it shows.
export const PARTS: Record<string, { from: number; to: number; also?: [number, number]; zh: string }[]> = {
  LU: [{ from: 1, to: 11, zh: '胸部和上肢' }],
  LI: [{ from: 1, to: 16, zh: '上肢和肩' }, { from: 17, to: 20, zh: '颈部和面部' }],
  ST: [{ from: 1, to: 8, zh: '头面部' }, { from: 9, to: 18, zh: '颈部和胸部' }, { from: 19, to: 30, zh: '腹部' }, { from: 31, to: 45, zh: '下肢' }],
  SP: [{ from: 1, to: 11, zh: '下肢' }, { from: 12, to: 21, zh: '腹部和胸部' }],
  HT: [{ from: 1, to: 9, zh: '上肢' }],
  SI: [{ from: 1, to: 8, zh: '手和前臂' }, { from: 9, to: 15, zh: '肩胛部' }, { from: 16, to: 19, zh: '颈部和面部' }],
  BL: [{ from: 1, to: 10, zh: '头部' }, { from: 11, to: 35, also: [41, 54], zh: '背部和腰骶部' }, { from: 36, to: 40, also: [55, 59], zh: '下肢' }, { from: 60, to: 67, zh: '足部' }],
  KI: [{ from: 1, to: 10, zh: '下肢' }, { from: 11, to: 27, zh: '腹部和胸部' }],
  PC: [{ from: 1, to: 9, zh: '胸部和上肢' }],
  TE: [{ from: 1, to: 13, zh: '上肢' }, { from: 14, to: 16, zh: '肩部和颈部' }, { from: 17, to: 23, zh: '头面部' }],
  GB: [{ from: 1, to: 20, zh: '头部' }, { from: 21, to: 30, zh: '肩部到髋部' }, { from: 31, to: 44, zh: '下肢' }],
  LR: [{ from: 1, to: 9, zh: '下肢' }, { from: 10, to: 14, zh: '腹股沟到胸部' }],
  GV: [{ from: 1, to: 14, zh: '腰背部' }, { from: 15, to: 20, zh: '头后部和头顶' }, { from: 21, to: 24, zh: '头前部' }, { from: 25, to: 28, zh: '面部' }],
  CV: [{ from: 1, to: 24, zh: '腹部、胸部和颏部' }],
};

export const REGION = new Map<string, string>();
for (const [region, list] of Object.entries(REGIONS)) {
  for (const part of list.split(' ')) {
    const [, mer, a, b] = part.match(/^([A-Z]{2})(\d+)(?:-(\d+))?$/)!;
    for (let i = +a; i <= +(b || a); i++) {
      if (REGION.has(mer + i)) throw new Error(`zh.ts: ${mer}${i} is in two regions`);
      REGION.set(mer + i, region);
    }
  }
}
export const REGION_NAMES = Object.keys(REGIONS);
export const placeOf = (code: string) => PLACE[code] || REGION.get(code)!;

const NUM: Record<string, number> = {
  First: 1, Second: 2, Third: 3, Fourth: 4, Fifth: 5, Sixth: 6, Seventh: 7, Eighth: 8, Ninth: 9, Tenth: 10, Eleventh: 11, Twelfth: 12,
};
const FINGER = ['', '拇指', '食指', '中指', '无名指', '小指'];
const TOE = ['', '拇趾', '第 2 趾', '第 3 趾', '第 4 趾', '小趾'];
const BONES: Record<string, string> = {
  'Atlas (C1)': '寰椎（第 1 颈椎）', 'Body of sternum': '胸骨体', 'Manubrium of sternum': '胸骨柄', 'Xiphoid process': '剑突', Calcaneus: '跟骨',
  Clavicle: '锁骨', Coccyx: '尾骨', Femur: '股骨', Fibula: '腓骨', 'Frontal bone': '额骨', 'Hip bone': '髋骨', Humerus: '肱骨', 'Hyoid bone': '舌骨',
  'Lunate bone': '月骨', Mandible: '下颌骨', Maxilla: '上颌骨', 'Nasal bone': '鼻骨', 'Navicular bone': '足舟骨', 'Occipital bone': '枕骨',
  'Parietal bone': '顶骨', Patella: '髌骨', 'Pisiform bone': '豌豆骨', Radius: '桡骨', Sacrum: '骶骨', Scapula: '肩胛骨', Talus: '距骨',
  'Temporal bone': '颞骨', Tibia: '胫骨', 'Trapezium bone': '大多角骨', Ulna: '尺骨', 'Upper first premolar': '上颌第一前磨牙',
  'Upper medial incisor': '上颌中切牙', 'Zygomatic bone': '颧骨',
};
const PHALANX: Record<string, string> = { Distal: '远节', Middle: '中节', Proximal: '近节' };
const SPINE: Record<string, string> = { C: '颈椎', T: '胸椎', L: '腰椎' };

// "Fifth rib.l" -> 第 5 肋; throws on a name it does not know, so a new bone in the data cannot slip through untranslated
export function boneZh(node: string): string {
  const n = node.replace(/\.(l|r)$/, '');
  if (BONES[n]) return BONES[n];
  let m = n.match(/^Vertebra ([CTL])(\d+)$/); if (m) return `第 ${m[2]} ${SPINE[m[1]]}`;
  m = n.match(/^(\w+) rib$/); if (m && NUM[m[1]]) return `第 ${NUM[m[1]]} 肋`;
  m = n.match(/^(\w+) (metacarpal|metatarsal) bone$/); if (m && NUM[m[1]]) return `第 ${NUM[m[1]]} ${m[2] === 'metacarpal' ? '掌骨' : '跖骨'}`;
  m = n.match(/^(Distal|Middle|Proximal) phalanx of (\w+) finger of (hand|foot)$/);
  if (m && NUM[m[2].replace(/^./, (c) => c.toUpperCase())]) {
    const i = NUM[m[2].replace(/^./, (c) => c.toUpperCase())];
    return `${m[3] === 'hand' ? FINGER[i] : TOE[i]}${PHALANX[m[1]]}${m[3] === 'hand' ? '指骨' : '趾骨'}`;
  }
  throw new Error(`zh.ts: no Chinese name for the bone "${n}"`);
}

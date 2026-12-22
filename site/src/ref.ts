// Words of the reference pages and their pictures, in English and Chinese: body regions of the 361 points, names of the bones
// in `nearest_bone`, other ways to write the codes, and the pictures of each meridian. The dataset itself stays as it is;
// these are for reading only.
import type { Lang } from './i18n';

// Regions are plain names of body parts, assigned by the lab; `at` is the English name in a sentence.
export interface Place { zh: string; en: string; at: string }
const REGIONS: [string, string, string, string][] = [
  ['头面部', 'Head and face', 'in the head and face region', 'LI19-20 ST1-8 SI18-19 BL1-9 TE17-23 GB1-19 GV17-28 CV24'],
  ['颈部', 'Neck', 'on the neck', 'LI17-18 ST9-12 SI16-17 BL10 TE16 GB20 GV14-16 CV22-23'],
  ['肩部', 'Shoulder', 'on the shoulder', 'LI15-16 HT1 SI9-13 TE14-15 GB21'],
  ['胸部', 'Chest', 'on the chest', 'LU1-2 ST13-18 SP17-21 KI22-27 PC1 GB22-24 LR14 CV16-21'],
  ['腹部', 'Abdomen', 'on the abdomen', 'ST19-30 SP12-16 KI11-21 GB25-28 LR12-13 CV2-15'],
  ['背部', 'Back', 'on the back', 'SI14-15 BL11-21 BL41-50 GV6-13'],
  ['腰部', 'Lower back', 'on the lower back', 'BL22-26 BL51-52 GV3-5'],
  ['骶臀部', 'Sacrum and buttocks', 'in the region of the sacrum and buttocks', 'BL27-36 BL53-54 GB29-30 GV1-2 CV1'],
  ['上臂', 'Upper arm', 'on the upper arm', 'LU3-4 LI13-14 HT2 PC2 TE11-13'],
  ['肘部', 'Elbow', 'at the elbow', 'LU5 LI11-12 HT3 SI8 PC3 TE10'],
  ['前臂', 'Forearm', 'on the forearm', 'LU6-8 LI6-10 HT4-6 SI6-7 PC4-6 TE5-9'],
  ['腕部', 'Wrist', 'at the wrist', 'LU9 LI5 HT7 SI4-5 PC7 TE4'],
  ['手部', 'Hand', 'on the hand', 'LU10-11 LI1-4 HT8-9 SI1-3 PC8-9 TE1-3'],
  ['大腿', 'Thigh', 'on the thigh', 'ST31-34 SP10-11 BL37 GB31-32 LR9-11'],
  ['膝部', 'Knee', 'at the knee', 'ST35 BL38-40 KI10 GB33 LR8'],
  ['小腿', 'Lower leg', 'on the lower leg', 'ST36-40 SP6-9 BL55-59 KI7-9 GB34-39 LR5-7'],
  ['踝部', 'Ankle', 'at the ankle', 'ST41 SP5 BL60 KI3 GB40 LR4'],
  ['足部', 'Foot', 'on the foot', 'ST42-45 SP1-4 BL61-67 KI1-2 KI4-6 GB41-44 LR1-3'],
];
// a closer word where the region name alone would mislead
const CLOSER: [string, string, string, string][] = [
  ['腋窝', 'Armpit', 'in the armpit', 'HT1'],
  ['肩胛部', 'Shoulder blade', 'over the shoulder blade', 'SI11-13 TE15'],
  ['耳后', 'Behind the ear', 'behind the ear', 'TE17-19 GB12'],
  ['颈后', 'Back of the neck', 'on the back of the neck', 'GB20 BL10 GV14-16'],
  ['头顶', 'Top of the head', 'on the top of the head', 'GV20'],
  ['肚脐', 'Navel', 'at the navel', 'CV8'],
  ['腹股沟', 'Groin', 'in the groin', 'ST30 SP12 LR12'],
  ['侧腹部', 'Side of the abdomen', 'on the side of the abdomen', 'GB25-26 LR13'],
  ['会阴部', 'Perineum', 'in the perineal region', 'GV1 CV1'],
  ['臀部', 'Buttock', 'on the buttock', 'BL36 BL53-54 GB30'],
  ['髋部', 'Hip', 'at the hip', 'GB29'],
  ['足底', 'Sole of the foot', 'on the sole of the foot', 'KI1'],
];
function perCode(table: [string, string, string, string][]) {
  const map = new Map<string, Place>();
  for (const [zh, en, at, list] of table) {
    const place = { zh, en, at };
    for (const part of list.split(' ')) {
      const [, mer, a, b] = part.match(/^([A-Z]{2})(\d+)(?:-(\d+))?$/)!;
      for (let i = +a; i <= +(b || a); i++) {
        if (map.has(mer + i)) throw new Error(`ref.ts: ${mer}${i} is in two places`);
        map.set(mer + i, place);
      }
    }
  }
  return map;
}
const CLOSE = perCode(CLOSER);
export const REGION = perCode(REGIONS);
export const REGION_LIST = [...new Set(REGION.values())];
export const placeOf = (code: string) => CLOSE.get(code) || REGION.get(code)!;

// other abbreviations in use for the same meridian: SJ5 and TB5 are TE5
export const ALSO: Record<string, string[]> = { HT: ['HE'], BL: ['UB'], KI: ['K'], PC: ['P'], TE: ['SJ', 'TB'], LR: ['LV', 'LIV'], GV: ['DU'], CV: ['REN'] };

// The pictures of each meridian: first and last point, further points on the same picture, and what it shows.
export interface Part { from: number; to: number; also?: [number, number]; en: string; zh: string }
export const PARTS: Record<string, Part[]> = {
  LU: [{ from: 1, to: 11, en: 'Chest and arm', zh: '胸部和上肢' }],
  LI: [{ from: 1, to: 16, en: 'Arm and shoulder', zh: '上肢和肩' }, { from: 17, to: 20, en: 'Neck and face', zh: '颈部和面部' }],
  ST: [{ from: 1, to: 8, en: 'Head and face', zh: '头面部' }, { from: 9, to: 18, en: 'Neck and chest', zh: '颈部和胸部' }, { from: 19, to: 30, en: 'Abdomen', zh: '腹部' }, { from: 31, to: 45, en: 'Leg', zh: '下肢' }],
  SP: [{ from: 1, to: 11, en: 'Leg', zh: '下肢' }, { from: 12, to: 21, en: 'Abdomen and chest', zh: '腹部和胸部' }],
  HT: [{ from: 1, to: 9, en: 'Arm', zh: '上肢' }],
  SI: [{ from: 1, to: 8, en: 'Hand and forearm', zh: '手和前臂' }, { from: 9, to: 15, en: 'Shoulder blade', zh: '肩胛部' }, { from: 16, to: 19, en: 'Neck and face', zh: '颈部和面部' }],
  BL: [{ from: 1, to: 10, en: 'Head', zh: '头部' }, { from: 11, to: 35, also: [41, 54], en: 'Back and sacrum', zh: '背部和腰骶部' }, { from: 36, to: 40, also: [55, 59], en: 'Leg', zh: '下肢' }, { from: 60, to: 67, en: 'Foot', zh: '足部' }],
  KI: [{ from: 1, to: 10, en: 'Leg', zh: '下肢' }, { from: 11, to: 27, en: 'Abdomen and chest', zh: '腹部和胸部' }],
  PC: [{ from: 1, to: 9, en: 'Chest and arm', zh: '胸部和上肢' }],
  TE: [{ from: 1, to: 13, en: 'Arm', zh: '上肢' }, { from: 14, to: 16, en: 'Neck and shoulder', zh: '肩部和颈部' }, { from: 17, to: 23, en: 'Head and face', zh: '头面部' }],
  GB: [{ from: 1, to: 20, en: 'Head', zh: '头部' }, { from: 21, to: 30, en: 'Shoulder to hip', zh: '肩部到髋部' }, { from: 31, to: 44, en: 'Leg', zh: '下肢' }],
  LR: [{ from: 1, to: 9, en: 'Leg', zh: '下肢' }, { from: 10, to: 14, en: 'Groin to chest', zh: '腹股沟到胸部' }],
  GV: [{ from: 1, to: 14, en: 'Back', zh: '腰背部' }, { from: 15, to: 20, en: 'Back and top of the head', zh: '头后部和头顶' }, { from: 21, to: 24, en: 'Front of the head', zh: '头前部' }, { from: 25, to: 28, en: 'Face', zh: '面部' }],
  CV: [{ from: 1, to: 24, en: 'Abdomen, chest and chin', zh: '腹部、胸部和颏部' }],
};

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
function boneZh(node: string): string {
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
  throw new Error(`ref.ts: no Chinese name for the bone "${n}"`);
}

// "Distal phalanx of first finger of foot.l" -> distal phalanx of the big toe; the object names of the body in plain English
const HAND: Record<string, string> = { first: 'thumb', second: 'index finger', third: 'middle finger', fourth: 'ring finger', fifth: 'little finger' };
const FOOT: Record<string, string> = { first: 'big toe', second: 'second toe', third: 'third toe', fourth: 'fourth toe', fifth: 'little toe' };
function boneEn(node: string): string {
  const n = node.replace(/\.(l|r)$/, '');
  let m = n.match(/^Vertebra ([CTL]\d+)$/); if (m) return `${m[1]} vertebra`;
  m = n.match(/^(\w+ phalanx) of (\w+) finger of (hand|foot)$/); if (m) return `${m[1].toLowerCase()} of the ${(m[3] === 'hand' ? HAND : FOOT)[m[2]]}`;
  return n.charAt(0).toLowerCase() + n.slice(1).replace('of sternum', 'of the sternum').replace('medial incisor', 'central incisor');
}
export const boneOf = (node: string, lang: Lang) => (lang === 'zh' ? boneZh(node) : boneEn(node));
export const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

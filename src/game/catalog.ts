import {
  AchievementDefinition,
  BoardIconType,
  CatFamilyId,
  CatFamilyMeta,
  ParkAreaTemplate,
  TileDefinition,
} from './types';

// ============================================================
// 4 CAT FAMILIES (4 大貓咪派系分類，供成就系統使用)
// ============================================================
export const CAT_FAMILIES: Record<CatFamilyId, CatFamilyMeta> = {
  royal: {
    id: 'royal',
    name: '皇家莊園系',
    shortName: '皇家系',
    badgeEmoji: '👑',
    color: '#7C3AED',
    lightBg: '#F5F3FF',
    borderColor: '#C4B5FD',
  },
  oriental: {
    id: 'oriental',
    name: '東方茶韻系',
    shortName: '東方系',
    badgeEmoji: '🏮',
    color: '#DC2626',
    lightBg: '#FEF2F2',
    borderColor: '#FCA5A5',
  },
  forest: {
    id: 'forest',
    name: '森林山野系',
    shortName: '森林系',
    badgeEmoji: '🌲',
    color: '#047857',
    lightBg: '#ECFDF5',
    borderColor: '#6EE7B7',
  },
  exotic: {
    id: 'exotic',
    name: '熱帶秘境系',
    shortName: '秘境系',
    badgeEmoji: '🌴',
    color: '#D97706',
    lightBg: '#FFFBEB',
    borderColor: '#FCD34D',
  },
};

export const CAT_FAMILY_LIST: CatFamilyMeta[] = [
  CAT_FAMILIES.royal,
  CAT_FAMILIES.oriental,
  CAT_FAMILIES.forest,
  CAT_FAMILIES.exotic,
];

// ============================================================
// TIER 1: Green Areas (一級綠化設施, 1~3 cells, 0 pts)
// ============================================================
export const GREEN_TILES: TileDefinition[] = [
  {
    id: 'green_catgrass',
    name: '貓草小花圃',
    catBreed: '小橘貓',
    description: '嫩綠貓草與打滾的小橘貓',
    category: 'green',
    cells: [[0, 0]],
    accentColor: '#65A30D',
    bgColor: '#ECFCCB',
  },
  {
    id: 'green_boardwalk',
    name: '陽光木棧道',
    catBreed: '白貓',
    description: '溫暖木步道與曬太陽的白貓',
    category: 'green',
    cells: [
      [0, 0],
      [1, 0],
    ],
    accentColor: '#84CC16',
    bgColor: '#F7FEE7',
  },
  {
    id: 'green_sakura',
    name: '櫻花散步小徑',
    catBreed: '虎斑貓',
    description: '飄落櫻花瓣與追蝴蝶的虎斑貓',
    category: 'green',
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
    ],
    accentColor: '#EC4899',
    bgColor: '#FCE7F3',
  },
  {
    id: 'green_fountain',
    name: '轉角噴泉飲水機',
    catBreed: '賓士貓',
    description: '潺潺轉角河流噴泉與喝水的賓士貓（可頭尾相接連成長河）',
    category: 'green',
    cells: [
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    accentColor: '#0EA5E9',
    bgColor: '#E0F2FE',
  },
];

// ============================================================
// TIER 2: Animal Houses (二級中型貓舍, 4 cells, 4 tetrominoes, NO 1x4)
// ============================================================
export const HOUSE_TILES: TileDefinition[] = [
  {
    id: 'house_british',
    name: '英倫雙層貓別墅',
    catBreed: '英國短毛貓',
    description: '復古紅磚小屋與圓臉英國短毛貓',
    category: 'house',
    family: 'royal',
    // O-tetromino (2x2)
    cells: [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ],
    accentColor: '#7C3AED',
    bgColor: '#F5F3FF',
  },
  {
    id: 'house_siamese',
    name: '暹羅貓轉角咖啡廳',
    catBreed: '暹羅貓',
    description: '愜意露天咖啡座與優雅暹羅貓',
    category: 'house',
    family: 'oriental',
    // L-tetromino
    cells: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 2],
    ],
    accentColor: '#DC2626',
    bgColor: '#FEF2F2',
  },
  {
    id: 'house_scottish',
    name: '蘇格蘭折耳貓觀景台',
    catBreed: '蘇格蘭折耳貓',
    description: '原木瞭望台與呆萌折耳貓',
    category: 'house',
    family: 'forest',
    // T-tetromino
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
      [1, 1],
    ],
    accentColor: '#047857',
    bgColor: '#ECFDF5',
  },
  {
    id: 'house_abyssinian',
    name: '阿比西尼亞貓跑酷迷宮',
    catBreed: '阿比西尼亞貓',
    description: '高低貓跳台與敏捷阿比西尼亞貓',
    category: 'house',
    family: 'exotic',
    // S-tetromino
    cells: [
      [1, 0],
      [2, 0],
      [0, 1],
      [1, 1],
    ],
    accentColor: '#D97706',
    bgColor: '#FFFBEB',
  },
];

// ============================================================
// TIER 3: Enclosures (三級大型生態區, 5 cells, ALL 12 Pentominoes, 4 families x 3 = 12 choices!)
// ============================================================
export const ENCLOSURE_TILES: TileDefinition[] = [
  // 👑 皇家莊園系 (3座: W, X, I)
  {
    id: 'enc_greece',
    name: '希臘愛琴海階梯莊園',
    catBreed: '布偶貓',
    description: '藍白階梯小屋與慵懶藍眼的布偶貓',
    category: 'enclosure',
    family: 'royal',
    // W-pentomino (staircase!)
    cells: [
      [0, 0],
      [0, 1],
      [1, 1],
      [1, 2],
      [2, 2],
    ],
    basePoints: 8,
    accentColor: '#7C3AED',
    bgColor: '#EDE9FE',
  },
  {
    id: 'enc_persia',
    name: '波斯皇家空中花園',
    catBreed: '波斯貓',
    description: '華麗噴水池與高貴長毛的波斯貓',
    category: 'enclosure',
    family: 'royal',
    // X-pentomino (cross fountain!)
    cells: [
      [1, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [1, 2],
    ],
    basePoints: 8,
    accentColor: '#7C3AED',
    bgColor: '#F3E8FF',
  },
  {
    id: 'enc_versailles',
    name: '凡爾賽鏡廳貓長廊',
    catBreed: '俄羅斯藍貓',
    description: '璀璨水晶吊燈與優雅銀藍毛色的俄羅斯藍貓',
    category: 'enclosure',
    family: 'royal',
    // I-pentomino (1x5 straight royal gallery!)
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [4, 0],
    ],
    basePoints: 7,
    accentColor: '#7C3AED',
    bgColor: '#EDE9FE',
  },
  // 🏮 東方茶韻系 (3座: U, T, F)
  {
    id: 'enc_onsen',
    name: '和風露天溫泉區',
    catBreed: '日本三花貓',
    description: '檜木桶溫泉與頭頂小毛巾的日本三花貓',
    category: 'enclosure',
    family: 'oriental',
    // U-pentomino
    cells: [
      [0, 0],
      [2, 0],
      [0, 1],
      [1, 1],
      [2, 1],
    ],
    basePoints: 7,
    accentColor: '#DC2626',
    bgColor: '#FEE2E2',
  },
  {
    id: 'enc_castle',
    name: '魔法古堡長廊',
    catBreed: '孟買黑貓',
    description: '南瓜燈、巫師帽與神祕孟買黑貓',
    category: 'enclosure',
    family: 'oriental',
    // T-pentomino
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
      [1, 1],
      [1, 2],
    ],
    basePoints: 6,
    accentColor: '#DC2626',
    bgColor: '#FFE4E6',
  },
  {
    id: 'enc_kyoto',
    name: '京都竹林茶室',
    catBreed: '日本短尾貓',
    description: '翠綠竹林、抹茶碗與翹起小短尾的日本短尾貓',
    category: 'enclosure',
    family: 'oriental',
    // F-pentomino
    cells: [
      [1, 0],
      [2, 0],
      [0, 1],
      [1, 1],
      [1, 2],
    ],
    basePoints: 8,
    accentColor: '#DC2626',
    bgColor: '#FEE2E2',
  },
  // 🌲 森林山野系 (3座: P, L, Y)
  {
    id: 'enc_nordic',
    name: '北歐針葉林區',
    catBreed: '挪威森林貓',
    description: '高大松樹林與蓬鬆大尾巴的挪威森林貓',
    category: 'enclosure',
    family: 'forest',
    // P-pentomino
    cells: [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
      [0, 2],
    ],
    basePoints: 7,
    accentColor: '#047857',
    bgColor: '#D1FAE5',
  },
  {
    id: 'enc_canada',
    name: '加拿大落葉松營地',
    catBreed: '緬因貓',
    description: '暖心營火帳篷與體型壯碩的緬因貓',
    category: 'enclosure',
    family: 'forest',
    // L-pentomino
    cells: [
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 3],
    ],
    basePoints: 8,
    accentColor: '#047857',
    bgColor: '#DCFCE7',
  },
  {
    id: 'enc_alps',
    name: '阿爾卑斯木屋牧場',
    catBreed: '西伯利亞貓',
    description: '阿爾卑斯雪山木屋與毛茸茸西伯利亞森林貓',
    category: 'enclosure',
    family: 'forest',
    // Y-pentomino
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [1, 1],
    ],
    basePoints: 7,
    accentColor: '#047857',
    bgColor: '#D1FAE5',
  },
  // 🌴 熱帶秘境系 (3座: Z, V, N)
  {
    id: 'enc_jungle',
    name: '熱帶雨林探險區',
    catBreed: '孟加拉豹貓',
    description: '茂密熱帶藤蔓與豹紋野性的孟加拉豹貓',
    category: 'enclosure',
    family: 'exotic',
    // Z-pentomino
    cells: [
      [0, 0],
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 2],
    ],
    basePoints: 7,
    accentColor: '#D97706',
    bgColor: '#FEF3C7',
  },
  {
    id: 'enc_egypt',
    name: '埃及金字塔沙丘區',
    catBreed: '斯芬克斯無毛貓',
    description: '金色迷你金字塔與神秘優雅的斯芬克斯貓',
    category: 'enclosure',
    family: 'exotic',
    // V-pentomino
    cells: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 2],
    ],
    basePoints: 6,
    accentColor: '#D97706',
    bgColor: '#FEF9C3',
  },
  {
    id: 'enc_sahara',
    name: '摩洛哥藍城綠洲',
    catBreed: '埃及貓',
    description: '棕櫚綠洲拱門與銀色斑點敏捷的埃及貓',
    category: 'enclosure',
    family: 'exotic',
    // N-pentomino
    cells: [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 1],
      [3, 1],
    ],
    basePoints: 7,
    accentColor: '#D97706',
    bgColor: '#FEF3C7',
  },
];

// ============================================================
// EXTENSION PACK: BIG CAT HABITATS (7-cell Heptominoes, 9~11 pts)
// Acquired by discarding 1 Green Area + 1 Animal House from hand!
// ============================================================
export const BIG_CAT_TILES: TileDefinition[] = [
  {
    id: 'bigcat_lion',
    name: '非洲獅王大草原',
    catBreed: '非洲獅',
    description: '金黃草原巨岩與威風凜凜的獅子王',
    category: 'big_cat',
    // 7-cell savannah plateau (3x3 minus 2 corners)
    cells: [
      [1, 0],
      [2, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [0, 2],
      [1, 2],
    ],
    basePoints: 11,
    accentColor: '#B45309',
    bgColor: '#FEF3C7',
  },
  {
    id: 'bigcat_tiger',
    name: '西伯利亞雪虎谷',
    catBreed: '西伯利亞白虎',
    description: '銀白雪松峽谷與優雅霸氣的白虎',
    category: 'big_cat',
    // 7-cell canyon ridge
    cells: [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 1],
      [2, 2],
      [3, 2],
      [1, 2],
    ],
    basePoints: 11,
    accentColor: '#0284C7',
    bgColor: '#E0F2FE',
  },
  {
    id: 'bigcat_snowleopard',
    name: '喜馬拉雅雪豹峰',
    catBreed: '雪豹',
    description: '雲霧雪山峭壁與長尾蓬鬆的雪豹',
    category: 'big_cat',
    // 7-cell mountain peak
    cells: [
      [1, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [0, 2],
      [2, 2],
      [3, 2],
    ],
    basePoints: 10,
    accentColor: '#475569',
    bgColor: '#F1F5F9',
  },
  {
    id: 'bigcat_jaguar',
    name: '美洲豹秘境瀑布',
    catBreed: '美洲豹',
    description: '翡翠雨林瀑布與健美神秘的美洲豹',
    category: 'big_cat',
    // 7-cell waterfall U-arch
    cells: [
      [0, 0],
      [2, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [0, 2],
      [2, 2],
    ],
    basePoints: 10,
    accentColor: '#047857',
    bgColor: '#D1FAE5',
  },
  {
    id: 'bigcat_cheetah',
    name: '獵豹極速沙原',
    catBreed: '獵豹',
    description: '開闊橘紅沙原與飛奔的極速獵豹',
    category: 'big_cat',
    // 7-cell sprint track
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [1, 1],
      [2, 1],
      [3, 1],
    ],
    basePoints: 9,
    accentColor: '#EA580C',
    bgColor: '#FFEDD5',
  },
  {
    id: 'bigcat_clouded',
    name: '雲豹古木樹冠區',
    catBreed: '台灣雲豹',
    description: '參天檜木樹冠與珍稀靈巧的雲豹',
    category: 'big_cat',
    // 7-cell canopy branch
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
      [1, 1],
      [1, 2],
      [2, 2],
      [0, 2],
    ],
    basePoints: 9,
    accentColor: '#6D28D9',
    bgColor: '#EDE9FE',
  },
];

export const ALL_TILES: TileDefinition[] = [
  ...GREEN_TILES,
  ...HOUSE_TILES,
  ...ENCLOSURE_TILES,
  ...BIG_CAT_TILES,
];

export const TILE_MAP: Record<string, TileDefinition> = Object.fromEntries(
  ALL_TILES.map((t) => [t.id, t])
);

// ============================================================
// SUPPLY COUNTS BY PLAYER COUNT
// ============================================================
export function getGreenCounts(playerCount: 2 | 3 | 4): Record<string, number> {
  const threeCellCount = playerCount * 4; // 8 / 12 / 16
  return {
    green_catgrass: 10,
    green_boardwalk: 10,
    green_sakura: threeCellCount,
    green_fountain: threeCellCount,
  };
}

export function getHouseStacks(
  playerCount: 2 | 3 | 4,
  extensionEnabled = false
): Record<string, number[]> {
  const baseStack =
    playerCount === 2
      ? [6, 4, 2]
      : playerCount === 3
        ? [6, 5, 4, 3, 2]
        : [7, 6, 5, 4, 3, 2, 1];
  // Extension Pack adds an extra 8-point luxury Animal House on top of every stack!
  const stack = extensionEnabled ? [8, ...baseStack] : baseStack;
  return Object.fromEntries(HOUSE_TILES.map((t) => [t.id, [...stack]]));
}

export function getStatueStack(
  playerCount: 2 | 3 | 4,
  extensionEnabled = false
): number[] {
  if (extensionEnabled) {
    if (playerCount === 2) return [18, 16, 14, 12, 10, 8, 6, 4, 2, 1];
    if (playerCount === 3) return [18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4];
    return [20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
  }
  if (playerCount === 2) return [16, 14, 12, 10, 8, 6, 4, 2];
  if (playerCount === 3) return [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3];
  return [16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
}

export function getMonorailCarStack(playerCount: 2 | 3 | 4): number[] {
  if (playerCount === 2) return [10, 8, 6, 4, 2];
  if (playerCount === 3) return [10, 9, 8, 7, 6, 5, 4];
  return [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
}

// ============================================================
// 16 PARK AREA BOARDS (4x4: 1 Pit + 6 Icons + 9 Blank)
// ============================================================
const SP: BoardIconType = 'scratching_post';
const LB: BoardIconType = 'litter_box';
const CP: BoardIconType = 'catnip_pot';
const CF: BoardIconType = 'construction_fence';
const PT: BoardIconType = 'pit';
const __: null = null;

// 4 Starting Boards (Entrance along bottom row y=3; NO Catnip Pot on starting boards)
export const STARTING_BOARDS: ParkAreaTemplate[] = [
  {
    id: 'start-1',
    name: '陽光大門園區 A',
    isStarting: true,
    cells: [
      [CF, __, __, LB],
      [__, PT, __, __],
      [SP, __, LB, __],
      [__, SP, __, SP],
    ],
  },
  {
    id: 'start-2',
    name: '陽光大門園區 B',
    isStarting: true,
    cells: [
      [LB, __, __, CF],
      [__, __, PT, __],
      [__, LB, __, SP],
      [SP, __, SP, __],
    ],
  },
  {
    id: 'start-3',
    name: '陽光大門園區 C',
    isStarting: true,
    cells: [
      [SP, __, CF, __],
      [__, LB, __, __],
      [__, __, PT, LB],
      [SP, __, __, SP],
    ],
  },
  {
    id: 'start-4',
    name: '陽光大門園區 D',
    isStarting: true,
    cells: [
      [__, CF, __, SP],
      [__, __, LB, __],
      [LB, PT, __, __],
      [SP, __, __, SP],
    ],
  },
];

// 12 Expansion Boards (each strictly 1 Pit + 6 Icons + 9 Blank, featuring Catnip Pots!)
export const EXPANSION_BOARDS: ParkAreaTemplate[] = [
  {
    id: 'exp-1',
    name: '貓薄荷丘陵',
    isStarting: false,
    cells: [
      [CP, __, __, SP],
      [__, PT, __, LB],
      [__, __, CF, __],
      [SP, __, __, LB],
    ],
  },
  {
    id: 'exp-2',
    name: '銀杏林空地',
    isStarting: false,
    cells: [
      [__, SP, __, CP],
      [LB, __, PT, __],
      [__, CF, __, __],
      [__, __, LB, SP],
    ],
  },
  {
    id: 'exp-3',
    name: '微風草坪',
    isStarting: false,
    cells: [
      [CF, __, CP, __],
      [__, __, __, SP],
      [LB, PT, __, __],
      [__, SP, __, LB],
    ],
  },
  {
    id: 'exp-4',
    name: '暖陽花壇',
    isStarting: false,
    cells: [
      [SP, __, LB, __],
      [__, CP, __, CF],
      [__, __, PT, __],
      [LB, __, __, SP],
    ],
  },
  {
    id: 'exp-5',
    name: '小溪轉彎處',
    isStarting: false,
    cells: [
      [__, CP, __, LB],
      [PT, __, __, __],
      [SP, __, CF, __],
      [__, LB, __, SP],
    ],
  },
  {
    id: 'exp-6',
    name: '木棉樹廣場',
    isStarting: false,
    cells: [
      [LB, __, SP, __],
      [__, __, __, PT],
      [__, CF, CP, __],
      [SP, __, __, LB],
    ],
  },
  {
    id: 'exp-7',
    name: '薰衣草梯田',
    isStarting: false,
    cells: [
      [CP, __, __, CF],
      [__, LB, __, __],
      [__, __, SP, PT],
      [SP, __, LB, __],
    ],
  },
  {
    id: 'exp-8',
    name: '鈴蘭小徑',
    isStarting: false,
    cells: [
      [__, CF, __, CP],
      [__, __, LB, __],
      [PT, SP, __, __],
      [__, LB, __, SP],
    ],
  },
  {
    id: 'exp-9',
    name: '琥珀沙洲',
    isStarting: false,
    cells: [
      [SP, __, CP, __],
      [__, PT, __, __],
      [LB, __, __, CF],
      [__, LB, __, SP],
    ],
  },
  {
    id: 'exp-10',
    name: '晨露竹林',
    isStarting: false,
    cells: [
      [__, LB, __, SP],
      [CP, __, PT, __],
      [__, __, __, LB],
      [CF, __, SP, __],
    ],
  },
  {
    id: 'exp-11',
    name: '向日葵農莊',
    isStarting: false,
    cells: [
      [CF, __, __, LB],
      [__, SP, CP, __],
      [__, PT, __, __],
      [LB, __, __, SP],
    ],
  },
  {
    id: 'exp-12',
    name: '星空觀景坡',
    isStarting: false,
    cells: [
      [__, SP, __, CP],
      [__, __, CF, __],
      [LB, __, PT, __],
      [LB, __, SP, __],
    ],
  },
];

// 4 Extra Expansion Exit Park Areas (added when Extension Pack is enabled for 5-board parks!)
export const EXTENSION_EXPANSION_BOARDS: ParkAreaTemplate[] = [
  {
    id: 'ext-exp-1',
    name: '大貓出口廣場 A',
    isStarting: false,
    cells: [
      [CP, __, __, LB],
      [__, PT, __, __],
      [SP, __, CF, __],
      [__, LB, __, SP],
    ],
  },
  {
    id: 'ext-exp-2',
    name: '大貓出口廣場 B',
    isStarting: false,
    cells: [
      [__, CF, __, CP],
      [LB, __, __, __],
      [__, SP, PT, __],
      [SP, __, LB, __],
    ],
  },
  {
    id: 'ext-exp-3',
    name: '單軌展望園區 C',
    isStarting: false,
    cells: [
      [SP, __, LB, __],
      [__, CP, __, PT],
      [__, __, CF, __],
      [LB, __, __, SP],
    ],
  },
  {
    id: 'ext-exp-4',
    name: '單軌展望園區 D',
    isStarting: false,
    cells: [
      [__, LB, __, SP],
      [PT, __, CF, __],
      [__, __, CP, __],
      [SP, __, LB, __],
    ],
  },
];

export const BOARD_TEMPLATE_MAP: Record<string, ParkAreaTemplate> = Object.fromEntries(
  [...STARTING_BOARDS, ...EXPANSION_BOARDS, ...EXTENSION_EXPANSION_BOARDS].map((b) => [b.id, b])
);

export const ICON_META: Record<
  BoardIconType,
  { name: string; tierLabel: string; shortDesc: string; detailDesc: string; color: string; bg: string }
> = {
  scratching_post: {
    name: '貓抓板',
    tierLabel: '一級獎勵圖示',
    shortDesc: '領取 1 張一級綠化',
    detailDesc:
      '這是一個一級設施圖示。當你的設施蓋到「貓抓板」時，可從中央供應區領取 1 張「一級綠化設施（1～3格，0分）」加入手牌。',
    color: '#4D7C0F',
    bg: '#ECFCCB',
  },
  litter_box: {
    name: '貓砂盆',
    tierLabel: '二級獎勵圖示',
    shortDesc: '領取 1 張二級貓舍（或綠化）',
    detailDesc:
      '這是一個二級設施圖示。當你的設施蓋到「貓砂盆」時，可領取 1 張「二級中型貓舍（4格）」，也可以向下兼容改領 1 張「一級綠化」。',
    color: '#0369A1',
    bg: '#E0F2FE',
  },
  catnip_pot: {
    name: '貓薄荷盆栽',
    tierLabel: '三級獎勵圖示',
    shortDesc: '領取 1 張三級生態區（或貓舍／綠化）',
    detailDesc:
      '這是一個最高級的三級設施圖示！當你的設施蓋到「貓薄荷盆栽」時，可領取 1 張高分「三級大型生態區（5格）」，亦可向下改領二級貓舍或一級綠化。',
    color: '#C2410C',
    bg: '#FFEDD5',
  },
  construction_fence: {
    name: '土地擴建',
    tierLabel: '擴建獎勵圖示',
    shortDesc: '擴建 1 塊新 4×4 公園土地',
    detailDesc:
      '當你的設施蓋到「土地擴建」圖示時，可從兩疊面朝上的土地牌堆中任選 1 塊新 4×4 土地，往現有公園的上方或左右延伸拼接（最多 4 塊，不可往入口下方延伸）。',
    color: '#B45309',
    bg: '#FEF3C7',
  },
  pit: {
    name: '雕像坑洞',
    tierLabel: '不可覆蓋格',
    shortDesc: '不可覆蓋；填滿其餘15格獲得招財貓雕像',
    detailDesc:
      '任何設施板塊都不可蓋在「雕像坑洞」上！當這塊 4×4 土地其餘 15 格全數填滿時，系統會自動頒發目前最高分的「黃金招財貓雕像」放入此坑洞。',
    color: '#92400E',
    bg: '#FDE68A',
  },
};

// ============================================================
// ACHIEVEMENT CARDS (全部 10 種貓貓公園成就 × 3 枚 = 30 枚)
// ============================================================
export const ACHIEVEMENT_CATALOG: AchievementDefinition[] = [
  // 1~4: 四大貓咪派系各 3 座
  {
    id: 'ach_royal',
    name: '皇家莊園鑑賞家',
    description: '建造至少 3 座「皇家莊園系」設施（貓舍或生態區）',
    emoji: '👑',
    ruleType: 'family_count',
    targetFamily: 'royal',
    targetCount: 3,
    points2P: [10, 7],
    points34P: [10, 7, 4],
    accentColor: '#7C3AED',
    bgColor: '#F5F3FF',
  },
  {
    id: 'ach_oriental',
    name: '東方茶韻大師',
    description: '建造至少 3 座「東方茶韻系」設施（貓舍或生態區）',
    emoji: '🏮',
    ruleType: 'family_count',
    targetFamily: 'oriental',
    targetCount: 3,
    points2P: [10, 7],
    points34P: [10, 7, 4],
    accentColor: '#DC2626',
    bgColor: '#FEF2F2',
  },
  {
    id: 'ach_forest',
    name: '森林山野守護者',
    description: '建造至少 3 座「森林山野系」設施（貓舍或生態區）',
    emoji: '🌲',
    ruleType: 'family_count',
    targetFamily: 'forest',
    targetCount: 3,
    points2P: [10, 7],
    points34P: [10, 7, 4],
    accentColor: '#047857',
    bgColor: '#ECFDF5',
  },
  {
    id: 'ach_exotic',
    name: '熱帶秘境探險家',
    description: '建造至少 3 座「熱帶秘境系」設施（貓舍或生態區）',
    emoji: '🌴',
    ruleType: 'family_count',
    targetFamily: 'exotic',
    targetCount: 3,
    points2P: [10, 7],
    points34P: [10, 7, 4],
    accentColor: '#D97706',
    bgColor: '#FFFBEB',
  },
  // 5: 5 座二級中型貓舍且涵蓋全部 4 種不同貓舍造型
  {
    id: 'ach_houses',
    name: '貓舍建築大師',
    description: '建造至少 5 座「二級中型貓舍」，且集齊全部 4 種不同貓舍造型',
    emoji: '🏠',
    ruleType: 'house_count',
    targetCount: 5,
    points2P: [10, 7],
    points34P: [10, 7, 4],
    accentColor: '#0284C7',
    bgColor: '#F0F9FF',
  },
  // 6: 3 座相鄰三級大型生態區
  {
    id: 'ach_adjacent_enclosures',
    name: '生態奇景連城',
    description: '建造 3 座「三級大型生態區」且彼此相鄰連成一片',
    emoji: '🏟️',
    ruleType: 'adjacent_enclosures',
    targetCount: 3,
    points2P: [12, 9],
    points34P: [12, 9, 6],
    accentColor: '#EA580C',
    bgColor: '#FFF7ED',
  },
  // 7: 3 張《櫻花散步小徑》連成一直線
  {
    id: 'ach_sakura_line',
    name: '櫻花連綿大道',
    description: '將 3 張「櫻花散步小徑」首尾相接連成一直線（橫或直 9 格）',
    emoji: '🌸',
    ruleType: 'sakura_straight_line',
    targetDefId: 'green_sakura',
    targetCount: 3,
    points2P: [10, 7],
    points34P: [10, 7, 4],
    accentColor: '#EC4899',
    bgColor: '#FDF2F8',
  },
  // 8: 3 張《轉角噴泉飲水機》頭尾貫穿成一條連續河流
  {
    id: 'ach_fountain_cluster',
    name: '貫穿河流飲水長廊',
    description: '將 3 張「轉角噴泉飲水機」河流頭尾相接，貫穿成一條連續河流',
    emoji: '🌊',
    ruleType: 'river_head_to_tail',
    targetDefId: 'green_fountain',
    targetCount: 3,
    points2P: [10, 7],
    points34P: [10, 7, 4],
    accentColor: '#0EA5E9',
    bgColor: '#F0F9FF',
  },
  // 9: 6 塊一級綠化設施全部彼此相鄰連成一片
  {
    id: 'ach_boardwalk_cluster',
    name: '綿延綠意大公園',
    description: '公園內建造至少 6 塊「一級綠化設施」，且全部彼此相鄰連成同一片綠地',
    emoji: '🌳',
    ruleType: 'adjacent_any_green',
    targetCount: 6,
    points2P: [9, 6],
    points34P: [9, 6, 3],
    accentColor: '#65A30D',
    bgColor: '#F7FEE7',
  },
  // 10: 4 塊不同 4×4 土地各有至少 1 張《貓草小花圃》
  {
    id: 'ach_catgrass_parks',
    name: '處處有貓草',
    description: '在 4 塊不同的 4×4 公園土地上各有至少 1 張「貓草小花圃」',
    emoji: '🌿',
    ruleType: 'tile_on_distinct_boards',
    targetDefId: 'green_catgrass',
    targetCount: 4,
    points2P: [6, 4],
    points34P: [6, 4, 2],
    accentColor: '#16A34A',
    bgColor: '#F0FDF4',
  },
  // 11~14: 擴充包專屬新成就卡
  {
    id: 'ach_big_cats',
    name: '萬獸之王樂園',
    description: '公園內建造至少 2 座 7 格「巨型大貓棲息地」',
    emoji: '🦁',
    ruleType: 'big_cat_count',
    targetCount: 2,
    points2P: [12, 8],
    points34P: [12, 8, 5],
    accentColor: '#B45309',
    bgColor: '#FEF3C7',
    extensionOnly: true,
  },
  {
    id: 'ach_monorail',
    name: '空中單軌環園鐵道',
    description: '在公園上空架設至少 2 節「貓咪高空單軌列車」',
    emoji: '🚝',
    ruleType: 'monorail_count',
    targetCount: 2,
    points2P: [10, 7],
    points34P: [10, 7, 4],
    accentColor: '#EA580C',
    bgColor: '#FFF7ED',
    extensionOnly: true,
  },
  {
    id: 'ach_all_families',
    name: '四大派系大滿貫',
    description: '公園同時擁有全部 4 大貓咪派系（皇家、東方、森林、秘境各至少 1 座）',
    emoji: '🌈',
    ruleType: 'all_four_families',
    targetCount: 4,
    points2P: [10, 7],
    points34P: [10, 7, 4],
    accentColor: '#2563EB',
    bgColor: '#EFF6FF',
    extensionOnly: true,
  },
  {
    id: 'ach_all_greens',
    name: '綠化全圖鑑達人',
    description: '建造全部 4 種不同造型的「一級綠化設施」，且 4 種彼此相鄰連成同一片綠地',
    emoji: '🌸',
    ruleType: 'all_four_green_types',
    targetCount: 4,
    points2P: [9, 6],
    points34P: [9, 6, 3],
    accentColor: '#65A30D',
    bgColor: '#F7FEE7',
    extensionOnly: true,
  },
];

export const ACHIEVEMENT_MAP: Record<string, AchievementDefinition> = Object.fromEntries(
  ACHIEVEMENT_CATALOG.map((a) => [a.id, a])
);

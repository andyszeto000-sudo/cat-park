export type Coord = [number, number]; // [x, y]

export type TileCategory = 'green' | 'house' | 'enclosure' | 'big_cat';

// 4 Cat Park Families (used for Cat Park Achievements)
export type CatFamilyId = 'royal' | 'oriental' | 'forest' | 'exotic';

export interface CatFamilyMeta {
  id: CatFamilyId;
  name: string;
  shortName: string;
  badgeEmoji: string;
  color: string;
  lightBg: string;
  borderColor: string;
}

export type BoardIconType =
  | 'scratching_post' // 手推車 -> 貓抓板 (Green)
  | 'litter_box' // 水泥車 -> 貓砂盆 (House or Green)
  | 'catnip_pot' // 挖土機 -> 貓薄荷盆栽 (Enclosure, House, or Green)
  | 'construction_fence' // 工程隊 -> 施工圍欄 (New 4x4 Park Area)
  | 'pit'; // 坑洞 -> 黃金招財貓雕像

export interface TileDefinition {
  id: string;
  name: string;
  catBreed: string;
  description: string;
  category: TileCategory;
  family?: CatFamilyId; // Defined for all Tier 2 Houses & Tier 3 Enclosures
  cells: Coord[]; // Normalized cells starting at (0,0)
  basePoints?: number; // For enclosures (unique tiles)
  accentColor: string;
  bgColor: string;
}

export interface TileInstance {
  instanceId: string;
  defId: string;
  points: number;
}

export interface ParkAreaTemplate {
  id: string;
  name: string;
  isStarting: boolean;
  // 4x4 grid indexed by [y][x] where y=0 is top, y=3 is bottom (entrance edge for starting boards)
  cells: (BoardIconType | null)[][];
}

export interface PlacedParkArea {
  templateId: string;
  bx: number; // Macro board X coordinate (starting board at bx=0, by=0)
  by: number; // Macro board Y coordinate (must be <= 0, never below starting board)
  statuePoints: number | null; // Awarded Golden Maneki-neko Statue points when all 15 non-pit cells are filled
}

export interface PlacedTile {
  instanceId: string;
  defId: string;
  points: number;
  cells: Coord[]; // Transformed local cells (normalized to minX=0, minY=0)
  anchorX: number; // Global cell X (board bx*4 + lx)
  anchorY: number; // Global cell Y (board by*4 + ly)
  rotation: number; // 0, 1, 2, 3 (x90 deg clockwise)
  flippedX: boolean;
  flippedY: boolean;
}

export type AchievementRuleType =
  | 'family_count' // 特定貓咪派系達 3 座（貓舍+生態區）
  | 'house_count' // 建造至少 5 座二級中型貓舍且集齊 4 種造型
  | 'adjacent_enclosures' // 3 座三級大型生態區彼此相鄰連成一片
  | 'sakura_straight_line' // 3 張櫻花散步小徑（1x3）首尾相接連成一直線
  | 'river_head_to_tail' // 3 張轉角噴泉飲水機（L型河流）頭尾貫穿連成一條連續河流
  | 'adjacent_any_green' // 6 塊一級綠化設施全部彼此相鄰連成一片
  | 'tile_on_distinct_boards' // 4 塊不同 4x4 土地上各有至少 1 張指定板塊（貓草小花圃）
  | 'big_cat_count' // 擴充：建造至少 2 座巨型大貓區
  | 'monorail_count' // 擴充：建成至少 2 節高空單軌列車
  | 'all_four_families' // 擴充：四大貓咪派系各至少 1 座
  | 'all_four_green_types'; // 擴充：收集全部 4 種不同一級綠化且相鄰連片

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  emoji: string;
  ruleType: AchievementRuleType;
  targetFamily?: CatFamilyId;
  targetDefId?: string;
  targetCount: number;
  points2P: number[];
  points34P: number[];
  accentColor: string;
  bgColor: string;
  extensionOnly?: boolean;
}

export interface ActiveAchievement {
  defId: string;
  remainingPoints: number[]; // Descending stack (index 0 = next highest award)
  claimedBy: { playerId: string; playerName: string; points: number }[];
}

export interface ClaimedAchievement {
  defId: string;
  points: number;
}
export type PendingReward =
  | { type: 'tile'; maxTier: TileCategory; sourceIcon: BoardIconType }
  | { type: 'expansion'; sourceIcon: 'construction_fence' }
  | { type: 'monorail_tower'; eligibleCells: Coord[] };

export interface PlayerConfig {
  id: string;
  name: string;
  isAI: boolean;
  avatarColor: string;
  catEmoji: string;
}

export interface MonorailCar {
  id: string;
  from: Coord; // [gx, gy] of tower A
  to: Coord; // [gx, gy] of tower B (orthogonal distance = 3)
  points: number;
}

export interface PlayerState extends PlayerConfig {
  boards: PlacedParkArea[];
  placedTiles: PlacedTile[];
  hand: TileInstance[];
  statues: number[];
  achievements: ClaimedAchievement[];
  monorailTowers: Coord[]; // Global [gx, gy] cells holding elevated monorail towers
  monorailCars: MonorailCar[]; // Elevated monorail cars bridging pairs of towers
}

export interface SupplyState {
  green: Record<string, number>; // defId -> remaining count
  houses: Record<string, number[]>; // defId -> descending stack of point values (index 0 is top / highest)
  enclosures: Record<string, boolean>; // defId -> true if still available
  bigCats: Record<string, boolean>; // Extension Pack: 7-cell Big Cat habitats (true if still available)
  monorailCars: number[]; // Extension Pack: descending stack of elevated monorail car points
  statues: number[]; // descending stack of Golden Maneki-neko Statue values (index 0 is highest)
  expansionPiles: [ParkAreaTemplate[], ParkAreaTemplate[]]; // two face-up piles
}

export interface TurnLogEntry {
  id: number;
  turn: number;
  playerId: string;
  playerName: string;
  message: string;
}

export type GamePhase = 'setup' | 'playing' | 'finished';

export interface GameState {
  phase: GamePhase;
  playerCount: 2 | 3 | 4;
  players: PlayerState[];
  currentPlayerIndex: number;
  turnNumber: number;
  supply: SupplyState;
  achievementsEnabled: boolean;
  extensionEnabled: boolean; // Big Cats + Monorail + 5th Exit Park Board + Extra Achievements
  maxBoardsPerPlayer: number; // 4 in base game, 5 in Extension Pack
  activeAchievements: ActiveAchievement[];
  pendingRewards: PendingReward[];
  endgameTriggeredBy: number | null; // Player index who first filled 4 boards
  remainingFinalTurns: number; // Number of other players who still get 1 final turn
  consecutivePasses: number; // Anti-deadlock counter when all players cannot move
  logs: TurnLogEntry[];
  nextInstanceSeq: number;
}

export interface ScoreBreakdown {
  houses: number;
  enclosures: number;
  bigCats: number;
  monorail: number;
  statues: number;
  achievements: number;
  total: number;
  handTiebreaker: number;
  filledCells: number;
  totalCells: number;
  completedBoards: number;
}

export interface PlacementValidation {
  valid: boolean;
  reason?: string;
  coveredIcons: { icon: BoardIconType; gx: number; gy: number }[];
  worldCells: Coord[];
}

export type GameAction =
  | {
      type: 'PLACE_TILE';
      playerId: string;
      instanceId: string;
      cells: Coord[];
      anchorX: number;
      anchorY: number;
      rotation: number;
      flippedX: boolean;
      flippedY: boolean;
    }
  | {
      type: 'CLAIM_TILE_REWARD';
      playerId: string;
      defId: string;
    }
  | {
      type: 'CLAIM_EXPANSION';
      playerId: string;
      pileIndex: 0 | 1;
      bx: number;
      by: number;
    }
  | {
      type: 'PASS_TURN';
      playerId: string;
      greenDefId?: string;
    }
  | {
      type: 'EXCHANGE_BIG_CAT';
      playerId: string;
      bigCatDefId: string;
      greenInstanceId: string;
      houseInstanceId: string;
    }
  | {
      type: 'PLACE_MONORAIL_TOWER';
      playerId: string;
      cell: Coord | null; // null = skip placing a tower on this green tile
    };

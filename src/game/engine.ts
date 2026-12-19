import {
  ACHIEVEMENT_CATALOG,
  ACHIEVEMENT_MAP,
  BIG_CAT_TILES,
  BOARD_TEMPLATE_MAP,
  ENCLOSURE_TILES,
  EXPANSION_BOARDS,
  EXTENSION_EXPANSION_BOARDS,
  GREEN_TILES,
  HOUSE_TILES,
  ICON_META,
  STARTING_BOARDS,
  TILE_MAP,
  getGreenCounts,
  getHouseStacks,
  getMonorailCarStack,
  getStatueStack,
} from './catalog';
import { getUniqueOrientations } from './geometry';
import {
  AchievementDefinition,
  ActiveAchievement,
  BoardIconType,
  CatFamilyId,
  Coord,
  GameState,
  MonorailCar,
  PendingReward,
  PlacedParkArea,
  PlacedTile,
  PlacementValidation,
  PlayerConfig,
  PlayerState,
  ScoreBreakdown,
  SupplyState,
  TileCategory,
  TileInstance,
} from './types';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface GameInitOptions {
  achievementsEnabled?: boolean;
  extensionEnabled?: boolean;
}

function pickInitialAchievements(
  playerCount: 2 | 3 | 4,
  extensionEnabled: boolean
): ActiveAchievement[] {
  const pool = extensionEnabled
    ? ACHIEVEMENT_CATALOG
    : ACHIEVEMENT_CATALOG.filter((a) => !a.extensionOnly);
  const chosenDefs = shuffle(pool).slice(0, 3);

  return chosenDefs.map((def) => ({
    defId: def.id,
    remainingPoints: playerCount === 2 ? [...def.points2P] : [...def.points34P],
    claimedBy: [],
  }));
}

export function createInitialGameState(
  playerConfigs: PlayerConfig[],
  options: GameInitOptions = {}
): GameState {
  const count = Math.min(4, Math.max(2, playerConfigs.length)) as 2 | 3 | 4;
  const configs = playerConfigs.slice(0, count);
  const achievementsEnabled = options.achievementsEnabled ?? true;
  const extensionEnabled = options.extensionEnabled ?? false;
  const maxBoardsPerPlayer = extensionEnabled ? 5 : 4;

  const green = getGreenCounts(count);
  const houses = getHouseStacks(count, extensionEnabled);
  const enclosures: Record<string, boolean> = Object.fromEntries(
    ENCLOSURE_TILES.map((e) => [e.id, true])
  );
  const bigCats: Record<string, boolean> = Object.fromEntries(
    BIG_CAT_TILES.map((b) => [b.id, extensionEnabled])
  );
  const monorailCars = extensionEnabled ? getMonorailCarStack(count) : [];
  const statues = getStatueStack(count, extensionEnabled);

  const shuffledStarts = shuffle(STARTING_BOARDS);
  const allExpansionBoards = extensionEnabled
    ? [...EXPANSION_BOARDS, ...EXTENSION_EXPANSION_BOARDS]
    : EXPANSION_BOARDS;
  const shuffledExpansions = shuffle(allExpansionBoards);
  const half = Math.ceil(shuffledExpansions.length / 2);
  const expansionPiles: [typeof EXPANSION_BOARDS, typeof EXPANSION_BOARDS] = [
    shuffledExpansions.slice(0, half),
    shuffledExpansions.slice(half),
  ];

  // Starting turn-order handicap tiles:
  // 1st player: 1x1 (green_catgrass)
  // 2nd player: 1x2 (green_boardwalk)
  // 3rd player: in 3P -> 1x3 (green_sakura), in 4P -> 1x2 (green_boardwalk)
  // 4th player: 1x3 (green_sakura)
  const startingTileDefIds: string[] =
    count === 2
      ? ['green_catgrass', 'green_boardwalk']
      : count === 3
        ? ['green_catgrass', 'green_boardwalk', 'green_sakura']
        : ['green_catgrass', 'green_boardwalk', 'green_boardwalk', 'green_sakura'];

  let nextInstanceSeq = 1;

  const players: PlayerState[] = configs.map((cfg, idx) => {
    const startDefId = startingTileDefIds[idx];
    green[startDefId] = Math.max(0, green[startDefId] - 1);
    const startTile: TileInstance = {
      instanceId: `tile-${nextInstanceSeq++}`,
      defId: startDefId,
      points: 0,
    };
    return {
      ...cfg,
      boards: [
        {
          templateId: shuffledStarts[idx].id,
          bx: 0,
          by: 0,
          statuePoints: null,
        },
      ],
      placedTiles: [],
      hand: [startTile],
      statues: [],
      achievements: [],
      monorailTowers: [],
      monorailCars: [],
    };
  });

  const supply: SupplyState = {
    green,
    houses,
    enclosures,
    bigCats,
    monorailCars,
    statues,
    expansionPiles,
  };

  const activeAchievements = achievementsEnabled
    ? pickInitialAchievements(count, extensionEnabled)
    : [];

  return {
    phase: 'playing',
    playerCount: count,
    players,
    currentPlayerIndex: 0,
    turnNumber: 1,
    supply,
    achievementsEnabled,
    extensionEnabled,
    maxBoardsPerPlayer,
    activeAchievements,
    pendingRewards: [],
    endgameTriggeredBy: null,
    remainingFinalTurns: 0,
    consecutivePasses: 0,
    logs: [
      {
        id: 1,
        turn: 1,
        playerId: players[0].id,
        playerName: players[0].name,
        message: `貓貓公園開園啦！${extensionEnabled ? '（🦁 大貓與單軌列車擴充包已啟用）' : ''}${players.length} 位園長就位，由 ${players[0].name} 先手建造！`,
      },
    ],
    nextInstanceSeq,
  };
}

/**
 * Lookup which board and local cell a global cell (gx, gy) belongs to.
 */
export function getCellBoardInfo(
  player: PlayerState,
  gx: number,
  gy: number
): { board: PlacedParkArea; lx: number; ly: number; icon: BoardIconType | null } | null {
  const bx = Math.floor(gx / 4);
  const by = Math.floor(gy / 4);
  const lx = ((gx % 4) + 4) % 4;
  const ly = ((gy % 4) + 4) % 4;

  const board = player.boards.find((b) => b.bx === bx && b.by === by);
  if (!board) return null;

  const tpl = BOARD_TEMPLATE_MAP[board.templateId];
  const icon = tpl.cells[ly][lx];
  return { board, lx, ly, icon };
}

/**
 * Build a Set of occupied global cell keys `"gx,gy"`.
 */
export function getOccupiedCellSet(player: PlayerState): Set<string> {
  const occupied = new Set<string>();
  for (const tile of player.placedTiles) {
    for (const [cx, cy] of tile.cells) {
      occupied.add(`${tile.anchorX + cx},${tile.anchorY + cy}`);
    }
  }
  return occupied;
}

/**
 * Validate placing a tile with normalized `cells` at global `(anchorX, anchorY)`.
 */
export function validatePlacement(
  player: PlayerState,
  cells: Coord[],
  anchorX: number,
  anchorY: number
): PlacementValidation {
  const occupied = getOccupiedCellSet(player);
  const worldCells: Coord[] = cells.map(([cx, cy]) => [anchorX + cx, anchorY + cy]);
  const coveredIcons: { icon: BoardIconType; gx: number; gy: number }[] = [];

  for (const [gx, gy] of worldCells) {
    const info = getCellBoardInfo(player, gx, gy);
    if (!info) {
      return { valid: false, reason: '超出已開拓的公園土地範圍', coveredIcons: [], worldCells };
    }
    if (info.icon === 'pit') {
      return { valid: false, reason: '不可覆蓋雕像坑洞', coveredIcons: [], worldCells };
    }
    if (occupied.has(`${gx},${gy}`)) {
      return { valid: false, reason: '與已放置的設施重疊', coveredIcons: [], worldCells };
    }
    if (info.icon) {
      coveredIcons.push({ icon: info.icon, gx, gy });
    }
  }

  // Adjacency rule: first tile can be placed anywhere on the starting board;
  // every subsequent tile must touch at least one placed tile orthogonally.
  if (player.placedTiles.length > 0) {
    const dirs: Coord[] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    let touchesExisting = false;
    for (const [gx, gy] of worldCells) {
      for (const [dx, dy] of dirs) {
        if (occupied.has(`${gx + dx},${gy + dy}`)) {
          touchesExisting = true;
          break;
        }
      }
      if (touchesExisting) break;
    }
    if (!touchesExisting) {
      return {
        valid: false,
        reason: '必須與公園內已建造的設施相鄰（上下左右）',
        coveredIcons: [],
        worldCells,
      };
    }
  }

  return { valid: true, coveredIcons, worldCells };
}

/**
 * Check whether the player has at least one legal move with any tile in hand.
 */
export function hasAnyLegalMove(player: PlayerState): boolean {
  if (player.hand.length === 0) return false;

  // Determine global bounding range of player's boards
  let minGx = Infinity;
  let maxGx = -Infinity;
  let minGy = Infinity;
  let maxGy = -Infinity;
  for (const b of player.boards) {
    minGx = Math.min(minGx, b.bx * 4);
    maxGx = Math.max(maxGx, b.bx * 4 + 3);
    minGy = Math.min(minGy, b.by * 4);
    maxGy = Math.max(maxGy, b.by * 4 + 3);
  }

  for (const tile of player.hand) {
    const def = TILE_MAP[tile.defId];
    const variants = getUniqueOrientations(def.cells);
    for (const v of variants) {
      for (let gy = minGy; gy <= maxGy; gy++) {
        for (let gx = minGx; gx <= maxGx; gx++) {
          if (validatePlacement(player, v.cells, gx, gy).valid) {
            return true;
          }
        }
      }
    }
  }
  return false;
}

/**
 * Valid macro-grid (bx, by) coordinates where a new 4x4 Park Area can be attached.
 * Rules:
 * - Base game: max 4 boards total.
 * - Extension Pack: max 5 boards total, BUT the 5th board can ONLY be expanded
 *   after all first 4 boards are completely filled (all 4 have Golden Maneki-neko Statues)!
 * - Cannot extend below the starting board (by <= 0)
 * - Orthogonally adjacent to at least one existing board
 */
export function getValidExpansionSlots(player: PlayerState, maxBoards = 4): Coord[] {
  if (player.boards.length >= maxBoards) return [];
  // Extension Pack rule: 5th board is locked until all 4 boards are completely finished!
  if (player.boards.length === 4 && !player.boards.every((b) => b.statuePoints !== null)) {
    return [];
  }

  const existing = new Set(player.boards.map((b) => `${b.bx},${b.by}`));
  const candidates = new Map<string, Coord>();
  const dirs: Coord[] = [
    [1, 0],
    [-1, 0],
    [0, -1], // up
    [0, 1], // down (filtered out by by <= 0)
  ];

  for (const b of player.boards) {
    for (const [dx, dy] of dirs) {
      const nx = b.bx + dx;
      const ny = b.by + dy;
      const key = `${nx},${ny}`;
      if (existing.has(key)) continue;
      if (ny > 0) continue; // Cannot place below starting park board!
      candidates.set(key, [nx, ny]);
    }
  }

  return Array.from(candidates.values()).sort((a, b) =>
    a[1] !== b[1] ? a[1] - b[1] : a[0] - b[0]
  );
}

/**
 * Check if two placed tiles touch orthogonally along at least one cell edge.
 */
function areTilesAdjacent(a: PlacedTile, b: PlacedTile): boolean {
  const aSet = new Set(a.cells.map(([cx, cy]) => `${a.anchorX + cx},${a.anchorY + cy}`));
  const dirs: Coord[] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [cx, cy] of b.cells) {
    const gx = b.anchorX + cx;
    const gy = b.anchorY + cy;
    for (const [dx, dy] of dirs) {
      if (aSet.has(`${gx + dx},${gy + dy}`)) return true;
    }
  }
  return false;
}

/**
 * Find the largest orthogonally-connected cluster size among a list of placed tiles (BFS).
 */
function getMaxAdjacentClusterSize(tiles: PlacedTile[]): number {
  if (tiles.length === 0) return 0;
  const visited = new Set<number>();
  let maxCluster = 0;

  for (let i = 0; i < tiles.length; i++) {
    if (visited.has(i)) continue;
    const queue = [i];
    visited.add(i);
    let size = 0;

    while (queue.length > 0) {
      const curr = queue.shift()!;
      size++;
      for (let j = 0; j < tiles.length; j++) {
        if (!visited.has(j) && areTilesAdjacent(tiles[curr], tiles[j])) {
          visited.add(j);
          queue.push(j);
        }
      }
    }
    if (size > maxCluster) maxCluster = size;
  }
  return maxCluster;
}

/**
 * Find the longest straight-line end-to-end chain of 1x3 Sakura Path tiles (horizontal or vertical).
 * Example: 3 horizontal 1x3 tiles at (0,0)-(2,0), (3,0)-(5,0), (6,0)-(8,0) -> chain length 3!
 */
function getMaxStraightLineSakura(tiles: PlacedTile[]): number {
  if (tiles.length === 0) return 0;

  // Group horizontal 1x3 tiles by y, vertical 1x3 tiles by x
  const horizByY = new Map<number, number[]>(); // y -> list of minX
  const vertByX = new Map<number, number[]>(); // x -> list of minY

  for (const t of tiles) {
    const xs = t.cells.map(([cx]) => t.anchorX + cx);
    const ys = t.cells.map(([, cy]) => t.anchorY + cy);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    if (minY === maxY && maxX - minX === 2) {
      const arr = horizByY.get(minY) ?? [];
      arr.push(minX);
      horizByY.set(minY, arr);
    } else if (minX === maxX && maxY - minY === 2) {
      const arr = vertByX.get(minX) ?? [];
      arr.push(minY);
      vertByX.set(minX, arr);
    }
  }

  let best = 0;
  const checkStarts = (starts: number[]) => {
    const startSet = new Set(starts);
    for (const s of starts) {
      // Only start counting from the head of a chain
      if (startSet.has(s - 3)) continue;
      let len = 1;
      let curr = s;
      while (startSet.has(curr + 3)) {
        len++;
        curr += 3;
      }
      if (len > best) best = len;
    }
  };

  for (const starts of horizByY.values()) checkStarts(starts);
  for (const starts of vertByX.values()) checkStarts(starts);
  return best;
}

/**
 * Extract the two open river-mouth endpoints of an L-shaped 3-cell river tile (`green_fountain`).
 * Each endpoint has its global cell [gx, gy] and outward flow vector [dx, dy] pointing away from the corner cell.
 */
function getRiverTileEndpoints(
  tile: PlacedTile
): { cell: Coord; outDir: Coord }[] {
  const world: Coord[] = tile.cells.map(([cx, cy]) => [
    tile.anchorX + cx,
    tile.anchorY + cy,
  ]);
  if (world.length !== 3) return [];

  // Identify the corner cell (adjacent to BOTH other cells)
  let cornerIdx = -1;
  for (let i = 0; i < 3; i++) {
    let neighbors = 0;
    for (let j = 0; j < 3; j++) {
      if (i === j) continue;
      if (Math.abs(world[i][0] - world[j][0]) + Math.abs(world[i][1] - world[j][1]) === 1) {
        neighbors++;
      }
    }
    if (neighbors === 2) {
      cornerIdx = i;
      break;
    }
  }
  if (cornerIdx === -1) return [];

  const corner = world[cornerIdx];
  const endpoints: { cell: Coord; outDir: Coord }[] = [];
  for (let i = 0; i < 3; i++) {
    if (i === cornerIdx) continue;
    const c = world[i];
    endpoints.push({
      cell: c,
      outDir: [c[0] - corner[0], c[1] - corner[1]],
    });
  }
  return endpoints;
}

/**
 * Find the longest continuous head-to-tail flowing river chain across L-shaped `green_fountain` tiles.
 * Two tiles connect head-to-tail ONLY when an open river mouth of tile A faces directly into
 * an open river mouth of tile B (E1 + D1 === E2 and D2 === -D1).
 */
export function getMaxHeadToTailRiverChain(tiles: PlacedTile[]): number {
  if (tiles.length === 0) return 0;
  const tileEndpoints = tiles.map((t) => getRiverTileEndpoints(t));

  // Build adjacency graph where an edge exists iff two tiles connect head-to-tail seamlessly
  const adj: number[][] = Array.from({ length: tiles.length }, () => []);
  for (let i = 0; i < tiles.length; i++) {
    for (let j = i + 1; j < tiles.length; j++) {
      let connected = false;
      for (const e1 of tileEndpoints[i]) {
        for (const e2 of tileEndpoints[j]) {
          const facesDirectly =
            e1.cell[0] + e1.outDir[0] === e2.cell[0] &&
            e1.cell[1] + e1.outDir[1] === e2.cell[1] &&
            e1.outDir[0] === -e2.outDir[0] &&
            e1.outDir[1] === -e2.outDir[1];
          if (facesDirectly) {
            connected = true;
            break;
          }
        }
        if (connected) break;
      }
      if (connected) {
        adj[i].push(j);
        adj[j].push(i);
      }
    }
  }

  // Each river tile has degree <= 2, so connected components are simple paths or cycles -> component size = chain length!
  const visited = new Set<number>();
  let maxChain = 0;
  for (let i = 0; i < tiles.length; i++) {
    if (visited.has(i)) continue;
    const queue = [i];
    visited.add(i);
    let size = 0;
    while (queue.length > 0) {
      const curr = queue.shift()!;
      size++;
      for (const nxt of adj[curr]) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    if (size > maxChain) maxChain = size;
  }
  return maxChain;
}

/**
 * Evaluate a player's current progress toward an achievement definition.
 */
export function getAchievementProgress(
  player: PlayerState,
  def: AchievementDefinition
): { current: number; target: number; met: boolean } {
  switch (def.ruleType) {
    case 'family_count': {
      let count = 0;
      for (const pt of player.placedTiles) {
        const td = TILE_MAP[pt.defId];
        if (td.family === def.targetFamily) count++;
      }
      return { current: count, target: def.targetCount, met: count >= def.targetCount };
    }
    case 'house_count': {
      // Must build >= targetCount (5) Animal Houses AND include all 4 distinct house types!
      const houses = player.placedTiles.filter((pt) => TILE_MAP[pt.defId].category === 'house');
      const distinctHouseTypes = new Set(houses.map((pt) => pt.defId)).size;
      const met = houses.length >= def.targetCount && distinctHouseTypes >= 4;
      // Show count capped at targetCount-1 if still missing a house type
      const displayCurrent =
        houses.length >= def.targetCount && distinctHouseTypes < 4
          ? def.targetCount - 1
          : Math.min(houses.length, def.targetCount);
      return { current: displayCurrent, target: def.targetCount, met };
    }
    case 'adjacent_enclosures': {
      const enclosures = player.placedTiles.filter(
        (pt) => TILE_MAP[pt.defId].category === 'enclosure'
      );
      const maxCluster = getMaxAdjacentClusterSize(enclosures);
      return { current: maxCluster, target: def.targetCount, met: maxCluster >= def.targetCount };
    }
    case 'sakura_straight_line': {
      const sakuras = player.placedTiles.filter((pt) => pt.defId === (def.targetDefId ?? 'green_sakura'));
      const maxChain = getMaxStraightLineSakura(sakuras);
      return { current: maxChain, target: def.targetCount, met: maxChain >= def.targetCount };
    }
    case 'river_head_to_tail': {
      const rivers = player.placedTiles.filter(
        (pt) => pt.defId === (def.targetDefId ?? 'green_fountain')
      );
      const maxChain = getMaxHeadToTailRiverChain(rivers);
      return { current: maxChain, target: def.targetCount, met: maxChain >= def.targetCount };
    }
    case 'adjacent_any_green': {
      const greens = player.placedTiles.filter(
        (pt) => TILE_MAP[pt.defId].category === 'green'
      );
      const maxCluster = getMaxAdjacentClusterSize(greens);
      return { current: maxCluster, target: def.targetCount, met: maxCluster >= def.targetCount };
    }
    case 'tile_on_distinct_boards': {
      const matching = player.placedTiles.filter((pt) => pt.defId === def.targetDefId);
      const boardKeys = new Set<string>();
      for (const pt of matching) {
        for (const [cx, cy] of pt.cells) {
          const bx = Math.floor((pt.anchorX + cx) / 4);
          const by = Math.floor((pt.anchorY + cy) / 4);
          boardKeys.add(`${bx},${by}`);
        }
      }
      return {
        current: boardKeys.size,
        target: def.targetCount,
        met: boardKeys.size >= def.targetCount,
      };
    }
    case 'big_cat_count': {
      const count = player.placedTiles.filter(
        (pt) => TILE_MAP[pt.defId].category === 'big_cat'
      ).length;
      return { current: count, target: def.targetCount, met: count >= def.targetCount };
    }
    case 'monorail_count': {
      const count = player.monorailCars.length;
      return { current: count, target: def.targetCount, met: count >= def.targetCount };
    }
    case 'all_four_families': {
      const seen = new Set<CatFamilyId>();
      for (const pt of player.placedTiles) {
        const fam = TILE_MAP[pt.defId].family;
        if (fam) seen.add(fam);
      }
      return { current: seen.size, target: 4, met: seen.size >= 4 };
    }
    case 'all_four_green_types': {
      // Must have a single orthogonally-connected cluster of Green Area tiles containing ALL 4 distinct green types!
      const greens = player.placedTiles.filter((pt) => TILE_MAP[pt.defId].category === 'green');
      if (greens.length === 0) return { current: 0, target: 4, met: false };
      const visited = new Set<number>();
      let maxDistinctInCluster = 0;

      for (let i = 0; i < greens.length; i++) {
        if (visited.has(i)) continue;
        const queue = [i];
        visited.add(i);
        const clusterTypes = new Set<string>();
        while (queue.length > 0) {
          const curr = queue.shift()!;
          clusterTypes.add(greens[curr].defId);
          for (let j = 0; j < greens.length; j++) {
            if (!visited.has(j) && areTilesAdjacent(greens[curr], greens[j])) {
              visited.add(j);
              queue.push(j);
            }
          }
        }
        if (clusterTypes.size > maxDistinctInCluster) {
          maxDistinctInCluster = clusterTypes.size;
        }
      }
      return {
        current: maxDistinctInCluster,
        target: 4,
        met: maxDistinctInCluster >= 4,
      };
    }
  }
}

/**
 * Check if a tile category is eligible under a maxTier reward (downward compatibility).
 */
export function isCategoryAllowed(category: TileCategory, maxTier: TileCategory): boolean {
  if (category === 'big_cat') return false; // Big Cats are claimed via discard-exchange, not board icons
  const rank: Record<TileCategory, number> = { green: 1, house: 2, enclosure: 3, big_cat: 4 };
  return rank[category] <= rank[maxTier];
}

/**
 * Check if any claimable tile exists in the supply for a given maxTier.
 */
export function hasAvailableTileForTier(supply: SupplyState, maxTier: TileCategory): boolean {
  if (maxTier === 'enclosure') {
    if (Object.values(supply.enclosures).some(Boolean)) return true;
  }
  if (maxTier === 'enclosure' || maxTier === 'house') {
    if (Object.values(supply.houses).some((stack) => stack.length > 0)) return true;
  }
  return Object.values(supply.green).some((count) => count > 0);
}

/**
 * Check if a specific tileDefId is currently available and allowed for maxTier.
 */
export function canClaimTile(
  supply: SupplyState,
  defId: string,
  maxTier: TileCategory
): boolean {
  const def = TILE_MAP[defId];
  if (!def) return false;
  if (!isCategoryAllowed(def.category, maxTier)) return false;

  if (def.category === 'green') return (supply.green[defId] ?? 0) > 0;
  if (def.category === 'house') return (supply.houses[defId]?.length ?? 0) > 0;
  return Boolean(supply.enclosures[defId]);
}

function appendLog(
  state: GameState,
  player: PlayerState,
  message: string
): GameState['logs'] {
  const nextId = state.logs.length > 0 ? state.logs[state.logs.length - 1].id + 1 : 1;
  return [
    ...state.logs.slice(-49),
    {
      id: nextId,
      turn: state.turnNumber,
      playerId: player.id,
      playerName: player.name,
      message,
    },
  ];
}

/**
 * Advance turn after all pending rewards are resolved.
 */
function advanceTurn(state: GameState): GameState {
  // Check if current player just completed all boards (4 in base, 5 in Extension Pack) -> trigger endgame
  const current = state.players[state.currentPlayerIndex];
  const allComplete =
    current.boards.length >= state.maxBoardsPerPlayer &&
    current.boards.every((b) => b.statuePoints !== null);

  let endgameTriggeredBy = state.endgameTriggeredBy;
  let remainingFinalTurns = state.remainingFinalTurns;
  let logs = state.logs;

  if (endgameTriggeredBy === null && allComplete) {
    endgameTriggeredBy = state.currentPlayerIndex;
    remainingFinalTurns = state.players.length - 1;
    logs = appendLog(
      { ...state, logs },
      current,
      `🎉 ${current.name} 已填滿全部 ${state.maxBoardsPerPlayer} 塊公園土地！進入最終輪，其他園長各剩 1 回合！`
    );
  } else if (endgameTriggeredBy !== null) {
    remainingFinalTurns -= 1;
    if (remainingFinalTurns <= 0) {
      return {
        ...state,
        phase: 'finished',
        endgameTriggeredBy,
        remainingFinalTurns: 0,
        pendingRewards: [],
        logs: appendLog(
          { ...state, logs },
          current,
          `🏆 遊戲結束！所有園長完成建造，開始結算貓貓公園總分！`
        ),
      };
    }
  }

  const nextPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
  const nextTurnNumber =
    nextPlayerIndex === 0 ? state.turnNumber + 1 : state.turnNumber;

  return {
    ...state,
    currentPlayerIndex: nextPlayerIndex,
    turnNumber: nextTurnNumber,
    pendingRewards: [],
    endgameTriggeredBy,
    remainingFinalTurns,
    logs,
  };
}

/**
 * Return all global cells currently occupied by existing monorail towers or spanned by monorail tracks.
 */
export function getOccupiedMonorailTrackCells(player: PlayerState): Set<string> {
  const used = new Set<string>();
  for (const [tx, ty] of player.monorailTowers) {
    used.add(`${tx},${ty}`);
  }
  for (const car of player.monorailCars) {
    const dx = Math.sign(car.to[0] - car.from[0]);
    const dy = Math.sign(car.to[1] - car.from[1]);
    for (let step = 0; step <= 3; step++) {
      used.add(`${car.from[0] + dx * step},${car.from[1] + dy * step}`);
    }
  }
  return used;
}

/**
 * Check if two towers are already connected via existing monorail cars (BFS).
 * Used to strictly prevent forming any closed loop!
 */
function areTowersAlreadyConnected(
  cars: MonorailCar[],
  a: Coord,
  b: Coord
): boolean {
  const key = (c: Coord) => `${c[0]},${c[1]}`;
  const start = key(a);
  const target = key(b);
  if (start === target) return true;

  const adj = new Map<string, string[]>();
  for (const car of cars) {
    const k1 = key(car.from);
    const k2 = key(car.to);
    adj.set(k1, [...(adj.get(k1) ?? []), k2]);
    adj.set(k2, [...(adj.get(k2) ?? []), k1]);
  }

  const visited = new Set<string>([start]);
  const queue = [start];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const next of adj.get(curr) ?? []) {
      if (next === target) return true;
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return false;
}

/**
 * Count how many monorail cars are currently attached to a given tower.
 */
function getTowerDegree(cars: MonorailCar[], tower: Coord): number {
  let deg = 0;
  for (const c of cars) {
    if (
      (c.from[0] === tower[0] && c.from[1] === tower[1]) ||
      (c.to[0] === tower[0] && c.to[1] === tower[1])
    ) {
      deg++;
    }
  }
  return deg;
}

/**
 * Find all existing towers that a new tower at [gx, gy] can legally bridge to
 * without forming a loop, exceeding degree 2 on any tower, or crossing existing tracks.
 */
export function getBridgeableTowersFrom(
  player: PlayerState,
  gx: number,
  gy: number,
  remainingMonorailCarsCount: number
): Coord[] {
  if (remainingMonorailCarsCount <= 0) return [];
  const usedTrackCells = getOccupiedMonorailTrackCells(player);
  const results: Coord[] = [];

  for (const t of player.monorailTowers) {
    const dx = gx - t[0];
    const dy = gy - t[1];
    const isThreeApart =
      (Math.abs(dx) === 3 && dy === 0) || (Math.abs(dy) === 3 && dx === 0);
    if (!isThreeApart) continue;

    // Each tower can connect at most 2 rail segments (a continuous non-branching line)
    if (getTowerDegree(player.monorailCars, t) >= 2) continue;

    // Check intermediate 2 cells do not cross any existing tower or rail track
    const stepX = Math.sign(dx);
    const stepY = Math.sign(dy);
    let blocked = false;
    for (let step = 1; step <= 2; step++) {
      const mx = t[0] + stepX * step;
      const my = t[1] + stepY * step;
      if (usedTrackCells.has(`${mx},${my}`)) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    results.push(t);
  }

  return results;
}

/**
 * Check if a candidate cell [gx, gy] on a newly placed Green Area tile can legally hold a Monorail Tower.
 * Official rule: EVERY newly placed Green Area tile may receive a Monorail Tower on any cell
 * that does not already have a tower or overhead monorail track!
 */
export function canPlaceMonorailTowerAt(
  player: PlayerState,
  gx: number,
  gy: number,
  _remainingMonorailCarsCount?: number
): boolean {
  const usedTrackCells = getOccupiedMonorailTrackCells(player);
  return !usedTrackCells.has(`${gx},${gy}`);
}

/**
 * Compute all empty/non-tower global cells on the player's boards that are exactly 3 steps
 * away from an open-ended tower (degree < 2) and would bridge a new Monorail Car without looping.
 */
export function getNextMonorailTargetCells(
  player: PlayerState,
  remainingMonorailCarsCount: number
): Coord[] {
  if (player.monorailTowers.length === 0 || remainingMonorailCarsCount <= 0) return [];
  const dirs: Coord[] = [
    [3, 0],
    [-3, 0],
    [0, 3],
    [0, -3],
  ];
  const seen = new Set<string>();
  const targets: Coord[] = [];

  for (const tower of player.monorailTowers) {
    if (getTowerDegree(player.monorailCars, tower) >= 2) continue;
    for (const [dx, dy] of dirs) {
      const tx = tower[0] + dx;
      const ty = tower[1] + dy;
      const key = `${tx},${ty}`;
      if (seen.has(key)) continue;
      if (!getCellBoardInfo(player, tx, ty)) continue;
      if (!canPlaceMonorailTowerAt(player, tx, ty)) continue;
      if (getBridgeableTowersFrom(player, tx, ty, remainingMonorailCarsCount).length > 0) {
        seen.add(key);
        targets.push([tx, ty]);
      }
    }
  }
  return targets;
}

/**
 * Remove any pending rewards that cannot possibly be fulfilled (e.g., expansion when already 4/5 boards or empty piles, or empty supply).
 */
function pruneUnfulfillableRewards(state: GameState): GameState {
  const player = state.players[state.currentPlayerIndex];
  const validRewards: PendingReward[] = [];

  for (const r of state.pendingRewards) {
    if (r.type === 'expansion') {
      const hasPile =
        state.supply.expansionPiles[0].length > 0 ||
        state.supply.expansionPiles[1].length > 0;
      const plannedExpansions = validRewards.filter((x) => x.type === 'expansion').length;
      const nextBoardCount = player.boards.length + plannedExpansions;
      // Extension Pack: cannot expand to 5th board until first 4 boards are ALL completely filled!
      const blockedBy4thBoardRule =
        nextBoardCount === 4 && !player.boards.every((b) => b.statuePoints !== null);
      const canExpand = nextBoardCount < state.maxBoardsPerPlayer && !blockedBy4thBoardRule;
      if (hasPile && canExpand) {
        validRewards.push(r);
      }
    } else if (r.type === 'monorail_tower') {
      const stillValid = r.eligibleCells.filter(([gx, gy]) =>
        canPlaceMonorailTowerAt(player, gx, gy, state.supply.monorailCars.length)
      );
      if (stillValid.length > 0) {
        validRewards.push({ type: 'monorail_tower', eligibleCells: stillValid });
      }
    } else {
      if (hasAvailableTileForTier(state.supply, r.maxTier)) {
        validRewards.push(r);
      }
    }
  }

  if (validRewards.length === 0) {
    return advanceTurn({ ...state, pendingRewards: [] });
  }
  return { ...state, pendingRewards: validRewards };
}

/**
 * Place a tile from current player's hand onto their park board.
 */
export function applyPlaceTile(
  state: GameState,
  instanceId: string,
  cells: Coord[],
  anchorX: number,
  anchorY: number,
  rotation: number,
  flippedX: boolean,
  flippedY: boolean
): GameState {
  if (state.phase !== 'playing' || state.pendingRewards.length > 0) return state;

  const player = state.players[state.currentPlayerIndex];
  const tileIdx = player.hand.findIndex((t) => t.instanceId === instanceId);
  if (tileIdx === -1) return state;

  const tile = player.hand[tileIdx];
  const validation = validatePlacement(player, cells, anchorX, anchorY);
  if (!validation.valid) return state;

  const newPlaced: PlacedTile = {
    instanceId: tile.instanceId,
    defId: tile.defId,
    points: tile.points,
    cells,
    anchorX,
    anchorY,
    rotation,
    flippedX,
    flippedY,
  };

  const updatedHand = player.hand.filter((t) => t.instanceId !== instanceId);
  const updatedPlaced = [...player.placedTiles, newPlaced];

  const tileDef = TILE_MAP[tile.defId];

  // Check if any 4x4 board just reached 15/15 filled cells -> award Golden Maneki-neko Statue
  const tempPlayer: PlayerState = {
    ...player,
    hand: updatedHand,
    placedTiles: updatedPlaced,
  };
  const occupied = getOccupiedCellSet(tempPlayer);

  let remainingStatues = [...state.supply.statues];
  const newStatues = [...player.statues];
  const awardedStatueValues: number[] = [];

  const updatedBoards = player.boards.map((board) => {
    if (board.statuePoints !== null) return board;
    const tpl = BOARD_TEMPLATE_MAP[board.templateId];
    let filledCount = 0;
    for (let ly = 0; ly < 4; ly++) {
      for (let lx = 0; lx < 4; lx++) {
        if (tpl.cells[ly][lx] === 'pit') continue;
        if (occupied.has(`${board.bx * 4 + lx},${board.by * 4 + ly}`)) {
          filledCount++;
        }
      }
    }
    if (filledCount === 15 && remainingStatues.length > 0) {
      const statueVal = remainingStatues[0];
      remainingStatues = remainingStatues.slice(1);
      newStatues.push(statueVal);
      awardedStatueValues.push(statueVal);
      return { ...board, statuePoints: statueVal };
    }
    return board;
  });

  // Check achievements immediately after placing a tile
  const newAchievements = [...player.achievements];
  const newlyAwardedAchMsgs: string[] = [];
  const updatedActiveAchievements = state.activeAchievements.map((ach) => {
    if (ach.remainingPoints.length === 0) return ach;
    if (ach.claimedBy.some((c) => c.playerId === player.id)) return ach;
    const achDef = ACHIEVEMENT_MAP[ach.defId];
    if (!achDef) return ach;

    const progress = getAchievementProgress(tempPlayer, achDef);
    if (progress.met) {
      const pts = ach.remainingPoints[0];
      newAchievements.push({ defId: ach.defId, points: pts });
      newlyAwardedAchMsgs.push(`${achDef.emoji}${achDef.name}(+${pts}分)`);
      return {
        ...ach,
        remainingPoints: ach.remainingPoints.slice(1),
        claimedBy: [
          ...ach.claimedBy,
          { playerId: player.id, playerName: player.name, points: pts },
        ],
      };
    }
    return ach;
  });

  const updatedPlayer: PlayerState = {
    ...tempPlayer,
    boards: updatedBoards,
    statues: newStatues,
    achievements: newAchievements,
  };

  const updatedPlayers = state.players.map((p, i) =>
    i === state.currentPlayerIndex ? updatedPlayer : p
  );

  // Convert covered icons into pending rewards (order: expansion first or icon priority: expansion -> catnip -> litter -> scratching)
  const priorityOrder: Record<BoardIconType, number> = {
    construction_fence: 0,
    catnip_pot: 1,
    litter_box: 2,
    scratching_post: 3,
    pit: 4,
  };
  const sortedIcons = [...validation.coveredIcons].sort(
    (a, b) => priorityOrder[a.icon] - priorityOrder[b.icon]
  );

  const pendingRewards: PendingReward[] = [];

  // Extension Pack Rule 1: If player JUST finished all 4 boards (all 4 have statues),
  // automatically unlock the 5th Park Area expansion!
  const wasAll4Done =
    player.boards.length === 4 && player.boards.every((b) => b.statuePoints !== null);
  const nowAll4Done =
    updatedBoards.length === 4 && updatedBoards.every((b) => b.statuePoints !== null);
  const justUnlocked5thBoard = state.extensionEnabled && !wasAll4Done && nowAll4Done;
  if (justUnlocked5thBoard) {
    pendingRewards.push({ type: 'expansion', sourceIcon: 'construction_fence' });
  }

  // Extension Pack Rule 2 & 3: Placing a Green Area tile lets the player freely choose
  // which eligible cell of that green tile receives the next continuous Monorail Tower!
  if (state.extensionEnabled && tileDef.category === 'green') {
    const eligibleTowerCells = validation.worldCells.filter(([gx, gy]) =>
      canPlaceMonorailTowerAt(updatedPlayer, gx, gy, state.supply.monorailCars.length)
    );
    if (eligibleTowerCells.length > 0) {
      pendingRewards.push({ type: 'monorail_tower', eligibleCells: eligibleTowerCells });
    }
  }

  for (const item of sortedIcons) {
    if (item.icon === 'construction_fence') {
      pendingRewards.push({ type: 'expansion', sourceIcon: 'construction_fence' });
    } else if (item.icon === 'catnip_pot') {
      pendingRewards.push({ type: 'tile', maxTier: 'enclosure', sourceIcon: 'catnip_pot' });
    } else if (item.icon === 'litter_box') {
      pendingRewards.push({ type: 'tile', maxTier: 'house', sourceIcon: 'litter_box' });
    } else if (item.icon === 'scratching_post') {
      pendingRewards.push({ type: 'tile', maxTier: 'green', sourceIcon: 'scratching_post' });
    }
  }

  const statueMsg =
    awardedStatueValues.length > 0
      ? ` ✨ 完成土地並獲得 ${awardedStatueValues.map((v) => `${v}分招財貓雕像`).join('、')}！`
      : '';
  const fifthBoardMsg = justUnlocked5thBoard
    ? ` 🗺️ 前 4 塊土地全滿！解鎖第 5 塊公園土地擴建！`
    : '';
  const achMsg =
    newlyAwardedAchMsgs.length > 0
      ? ` 🏆 達成成就：${newlyAwardedAchMsgs.join('、')}！`
      : '';
  const iconMsg =
    sortedIcons.length > 0
      ? `（觸發：${sortedIcons.map((i) => ICON_META[i.icon].name).join(' + ')}）`
      : '';

  let nextState: GameState = {
    ...state,
    players: updatedPlayers,
    supply: {
      ...state.supply,
      statues: remainingStatues,
    },
    activeAchievements: updatedActiveAchievements,
    pendingRewards,
    consecutivePasses: 0,
    logs: appendLog(
      state,
      updatedPlayer,
      `建造了【${tileDef.name}】${tile.points > 0 ? `(${tile.points}分)` : ''}${iconMsg}${statueMsg}${fifthBoardMsg}${achMsg}`
    ),
  };

  return pruneUnfulfillableRewards(nextState);
}

/**
 * Return the highest tile tier currently claimable across ALL pending tile rewards.
 */
export function getHighestPendingTileTier(pendingRewards: PendingReward[]): TileCategory | null {
  const rank: Record<TileCategory, number> = { green: 1, house: 2, enclosure: 3, big_cat: 4 };
  let best: TileCategory | null = null;
  for (const r of pendingRewards) {
    if (r.type === 'tile') {
      if (!best || rank[r.maxTier] > rank[best]) {
        best = r.maxTier;
      }
    }
  }
  return best;
}

export function findBestMatchingTileRewardIndex(
  pendingRewards: PendingReward[],
  supply: SupplyState,
  defId: string
): number {
  const rank: Record<TileCategory, number> = { green: 1, house: 2, enclosure: 3, big_cat: 4 };
  let bestIdx = -1;
  let bestRank = Infinity;

  for (let i = 0; i < pendingRewards.length; i++) {
    const r = pendingRewards[i];
    if (r.type !== 'tile') continue;
    if (!canClaimTile(supply, defId, r.maxTier)) continue;
    if (rank[r.maxTier] < bestRank) {
      bestRank = rank[r.maxTier];
      bestIdx = i;
    }
  }
  return bestIdx;
}

/**
 * Resolve any matching pending tile reward (automatically consuming the lowest eligible tier
 * so players can freely claim Tier 2 before Tier 3 or in any order they like!).
 */
export function applyClaimTileReward(state: GameState, defId: string): GameState {
  if (state.phase !== 'playing' || state.pendingRewards.length === 0) return state;
  const rewardIdx = findBestMatchingTileRewardIndex(state.pendingRewards, state.supply, defId);
  if (rewardIdx === -1) return state;

  const def = TILE_MAP[defId];
  const newSupply: SupplyState = {
    ...state.supply,
    green: { ...state.supply.green },
    houses: { ...state.supply.houses },
    enclosures: { ...state.supply.enclosures },
  };

  let points = 0;
  if (def.category === 'green') {
    newSupply.green[defId] -= 1;
    points = 0;
  } else if (def.category === 'house') {
    const stack = [...newSupply.houses[defId]];
    points = stack.shift()!;
    newSupply.houses[defId] = stack;
  } else {
    newSupply.enclosures[defId] = false;
    points = def.basePoints ?? 6;
  }

  const newTile: TileInstance = {
    instanceId: `tile-${state.nextInstanceSeq}`,
    defId,
    points,
  };

  const player = state.players[state.currentPlayerIndex];
  const updatedPlayer: PlayerState = {
    ...player,
    hand: [...player.hand, newTile],
  };

  const remainingRewards = state.pendingRewards.filter((_, idx) => idx !== rewardIdx);

  const nextState: GameState = {
    ...state,
    players: state.players.map((p, i) =>
      i === state.currentPlayerIndex ? updatedPlayer : p
    ),
    supply: newSupply,
    pendingRewards: remainingRewards,
    nextInstanceSeq: state.nextInstanceSeq + 1,
    logs: appendLog(
      state,
      updatedPlayer,
      `領取了【${def.name}】${points > 0 ? `(${points}分)` : ''}`
    ),
  };

  return pruneUnfulfillableRewards(nextState);
}

/**
 * Resolve any pending expansion reward (players can resolve expansions & tile claims in any order!).
 */
export function applyClaimExpansion(
  state: GameState,
  pileIndex: 0 | 1,
  bx: number,
  by: number
): GameState {
  if (state.phase !== 'playing' || state.pendingRewards.length === 0) return state;
  const rewardIdx = state.pendingRewards.findIndex((r) => r.type === 'expansion');
  if (rewardIdx === -1) return state;

  const pile = state.supply.expansionPiles[pileIndex];
  if (!pile || pile.length === 0) return state;

  const player = state.players[state.currentPlayerIndex];
  const validSlots = getValidExpansionSlots(player, state.maxBoardsPerPlayer);
  if (!validSlots.some(([sx, sy]) => sx === bx && sy === by)) return state;

  const chosenBoard = pile[0];
  const newPiles: [typeof pile, typeof pile] = [
    pileIndex === 0 ? pile.slice(1) : [...state.supply.expansionPiles[0]],
    pileIndex === 1 ? pile.slice(1) : [...state.supply.expansionPiles[1]],
  ];

  const updatedPlayer: PlayerState = {
    ...player,
    boards: [
      ...player.boards,
      {
        templateId: chosenBoard.id,
        bx,
        by,
        statuePoints: null,
      },
    ],
  };

  const remainingRewards = state.pendingRewards.filter((_, idx) => idx !== rewardIdx);

  const nextState: GameState = {
    ...state,
    players: state.players.map((p, i) =>
      i === state.currentPlayerIndex ? updatedPlayer : p
    ),
    supply: {
      ...state.supply,
      expansionPiles: newPiles,
    },
    pendingRewards: remainingRewards,
    logs: appendLog(
      state,
      updatedPlayer,
      `擴建了新土地【${chosenBoard.name}】！`
    ),
  };

  return pruneUnfulfillableRewards(nextState);
}

/**
 * Official pass rule (anti-softlock):
 * When the current player has no legal placement (or no tiles in hand),
 * they pass and take 1 Green Area tile (defaulting to 1x1 貓草小花圃 if available).
 */
export function applyPassTurn(state: GameState, preferredGreenDefId?: string): GameState {
  if (state.phase !== 'playing' || state.pendingRewards.length > 0) return state;
  const player = state.players[state.currentPlayerIndex];

  // Pick requested green tile, or fallback to 1x1 -> 1x2 -> 1x3 -> L
  const fallbackOrder = [
    preferredGreenDefId,
    'green_catgrass',
    'green_boardwalk',
    'green_sakura',
    'green_fountain',
  ].filter(Boolean) as string[];

  const chosenDefId = fallbackOrder.find((id) => (state.supply.green[id] ?? 0) > 0);

  if (!chosenDefId) {
    // No green tiles left at all — increment consecutivePasses and end game if everyone is deadlocked
    const nextPasses = state.consecutivePasses + 1;
    if (nextPasses >= state.players.length) {
      return {
        ...state,
        phase: 'finished',
        consecutivePasses: nextPasses,
        pendingRewards: [],
        logs: appendLog(state, player, `所有園長皆無牌可出且綠化已領完，遊戲提前結束並結算總分！`),
      };
    }
    const nextState: GameState = {
      ...state,
      consecutivePasses: nextPasses,
      logs: appendLog(state, player, `無牌可出，跳過本回合。`),
    };
    return advanceTurn(nextState);
  }

  const def = TILE_MAP[chosenDefId];
  const newGreen = { ...state.supply.green, [chosenDefId]: state.supply.green[chosenDefId] - 1 };
  const newTile: TileInstance = {
    instanceId: `tile-${state.nextInstanceSeq}`,
    defId: chosenDefId,
    points: 0,
  };

  const updatedPlayer: PlayerState = {
    ...player,
    hand: [...player.hand, newTile],
  };

  const nextState: GameState = {
    ...state,
    players: state.players.map((p, i) =>
      i === state.currentPlayerIndex ? updatedPlayer : p
    ),
    supply: {
      ...state.supply,
      green: newGreen,
    },
    consecutivePasses: state.consecutivePasses + 1,
    nextInstanceSeq: state.nextInstanceSeq + 1,
    logs: appendLog(state, updatedPlayer, `無牌可出，跳過回合並領取 1 張【${def.name}】`),
  };

  return advanceTurn(nextState);
}

/**
 * Extension Pack: Place a Monorail Tower on the player's chosen cell of the newly placed Green tile
 * (or pass cell = null to skip placing a tower).
 * Automatically bridges an elevated Monorail Car from the previous end-tower if this is tower #2+.
 * Also re-checks Monorail achievements immediately!
 */
export function applyPlaceMonorailTower(state: GameState, cell: Coord | null): GameState {
  if (state.phase !== 'playing' || state.pendingRewards.length === 0) return state;
  const rewardIdx = state.pendingRewards.findIndex((r) => r.type === 'monorail_tower');
  if (rewardIdx === -1) return state;

  const reward = state.pendingRewards[rewardIdx];
  if (reward.type !== 'monorail_tower') return state;

  const player = state.players[state.currentPlayerIndex];
  const remainingRewards = state.pendingRewards.filter((_, idx) => idx !== rewardIdx);

  // Player chose to skip placing a tower
  if (cell === null) {
    return pruneUnfulfillableRewards({
      ...state,
      pendingRewards: remainingRewards,
      logs: appendLog(state, player, `選擇暫不在這張綠化上架設單軌支柱塔`),
    });
  }

  const isEligible = reward.eligibleCells.some(([gx, gy]) => gx === cell[0] && gy === cell[1]);
  if (!isEligible || !canPlaceMonorailTowerAt(player, cell[0], cell[1], state.supply.monorailCars.length)) {
    return state;
  }

  const bridgeCandidates = getBridgeableTowersFrom(
    player,
    cell[0],
    cell[1],
    state.supply.monorailCars.length
  );

  const updatedTowers: Coord[] = [...player.monorailTowers, cell];
  const updatedCars: MonorailCar[] = [...player.monorailCars];
  let remainingMonorailCars = [...state.supply.monorailCars];
  const gainedPts: number[] = [];

  // Connect to eligible towers at distance 3 — strictly preventing any loop & max degree 2!
  for (const targetTower of bridgeCandidates) {
    if (remainingMonorailCars.length === 0) break;
    if (getTowerDegree(updatedCars, cell) >= 2) break;
    if (getTowerDegree(updatedCars, targetTower) >= 2) continue;
    // Prevent forming a closed loop (if `cell` and `targetTower` are already connected via other cars)
    if (areTowersAlreadyConnected(updatedCars, cell, targetTower)) continue;

    const pts = remainingMonorailCars[0];
    remainingMonorailCars = remainingMonorailCars.slice(1);
    updatedCars.push({
      id: `mono-${state.nextInstanceSeq}-${updatedCars.length}`,
      from: targetTower,
      to: cell,
      points: pts,
    });
    gainedPts.push(pts);
  }

  const logText =
    gainedPts.length > 0
      ? `🚝 架設單軌支柱塔並連通高空貓咪單軌列車 (+${gainedPts.join('、')}分)！`
      : `🗼 在綠化格上架設了 1 座單軌支柱塔！`;

  const tempPlayer: PlayerState = {
    ...player,
    monorailTowers: updatedTowers,
    monorailCars: updatedCars,
  };

  // Re-check achievements (specifically monorail_count!)
  const newAchievements = [...player.achievements];
  const newlyAwardedAchMsgs: string[] = [];
  const updatedActiveAchievements = state.activeAchievements.map((ach) => {
    if (ach.remainingPoints.length === 0) return ach;
    if (ach.claimedBy.some((c) => c.playerId === player.id)) return ach;
    const achDef = ACHIEVEMENT_MAP[ach.defId];
    if (!achDef) return ach;
    if (getAchievementProgress(tempPlayer, achDef).met) {
      const pts = ach.remainingPoints[0];
      newAchievements.push({ defId: ach.defId, points: pts });
      newlyAwardedAchMsgs.push(`${achDef.emoji}${achDef.name}(+${pts}分)`);
      return {
        ...ach,
        remainingPoints: ach.remainingPoints.slice(1),
        claimedBy: [
          ...ach.claimedBy,
          { playerId: player.id, playerName: player.name, points: pts },
        ],
      };
    }
    return ach;
  });

  const updatedPlayer: PlayerState = {
    ...tempPlayer,
    achievements: newAchievements,
  };

  const achMsg =
    newlyAwardedAchMsgs.length > 0 ? ` 🏆 達成成就：${newlyAwardedAchMsgs.join('、')}！` : '';

  return pruneUnfulfillableRewards({
    ...state,
    players: state.players.map((p, i) =>
      i === state.currentPlayerIndex ? updatedPlayer : p
    ),
    supply: {
      ...state.supply,
      monorailCars: remainingMonorailCars,
    },
    activeAchievements: updatedActiveAchievements,
    pendingRewards: remainingRewards,
    logs: appendLog(state, updatedPlayer, `${logText}${achMsg}`),
  });
}

/**
 * Extension Pack: Discard 1 Green Area + 1 Animal House from hand to acquire 1 7-cell Big Cat Habitat!
 * Does NOT end the turn — the player may immediately place the newly acquired Big Cat tile!
 */
export function applyExchangeBigCat(
  state: GameState,
  bigCatDefId: string,
  greenInstanceId: string,
  houseInstanceId: string
): GameState {
  if (!state.extensionEnabled || state.phase !== 'playing' || state.pendingRewards.length > 0) {
    return state;
  }
  if (!state.supply.bigCats[bigCatDefId]) return state;

  const bigCatDef = TILE_MAP[bigCatDefId];
  if (!bigCatDef || bigCatDef.category !== 'big_cat') return state;

  const player = state.players[state.currentPlayerIndex];
  const greenTile = player.hand.find(
    (t) => t.instanceId === greenInstanceId && TILE_MAP[t.defId].category === 'green'
  );
  const houseTile = player.hand.find(
    (t) => t.instanceId === houseInstanceId && TILE_MAP[t.defId].category === 'house'
  );
  if (!greenTile || !houseTile) return state;

  const newBigCat: TileInstance = {
    instanceId: `tile-${state.nextInstanceSeq}`,
    defId: bigCatDefId,
    points: bigCatDef.basePoints ?? 10,
  };

  const updatedHand = [
    ...player.hand.filter(
      (t) => t.instanceId !== greenInstanceId && t.instanceId !== houseInstanceId
    ),
    newBigCat,
  ];

  const updatedPlayer: PlayerState = {
    ...player,
    hand: updatedHand,
  };

  return {
    ...state,
    players: state.players.map((p, i) =>
      i === state.currentPlayerIndex ? updatedPlayer : p
    ),
    supply: {
      ...state.supply,
      bigCats: { ...state.supply.bigCats, [bigCatDefId]: false },
    },
    nextInstanceSeq: state.nextInstanceSeq + 1,
    logs: appendLog(
      state,
      updatedPlayer,
      `🦁 棄掉 1 張綠化＋1 張貓舍，換取了 7 格巨型大貓區【${bigCatDef.name}】(${newBigCat.points}分)！`
    ),
  };
}

/**
 * Compute detailed score breakdown for a player.
 */
export function calculateScore(player: PlayerState): ScoreBreakdown {
  let houses = 0;
  let enclosures = 0;
  let bigCats = 0;
  let filledCells = 0;

  for (const tile of player.placedTiles) {
    const def = TILE_MAP[tile.defId];
    filledCells += tile.cells.length;
    if (def.category === 'house') houses += tile.points;
    else if (def.category === 'enclosure') enclosures += tile.points;
    else if (def.category === 'big_cat') bigCats += tile.points;
  }

  const monorail = player.monorailCars.reduce((a, b) => a + b.points, 0);
  const statues = player.statues.reduce((a, b) => a + b, 0);
  const achievements = player.achievements.reduce((a, b) => a + b.points, 0);
  const handTiebreaker = player.hand.reduce((a, b) => a + b.points, 0);
  const completedBoards = player.boards.filter((b) => b.statuePoints !== null).length;

  return {
    houses,
    enclosures,
    bigCats,
    monorail,
    statues,
    achievements,
    total: houses + enclosures + bigCats + monorail + statues + achievements,
    handTiebreaker,
    filledCells,
    totalCells: player.boards.length * 15,
    completedBoards,
  };
}

/**
 * Helper to get all supply tiles sorted by category for UI rendering.
 */
export const SUPPLY_CATALOG = {
  green: GREEN_TILES,
  houses: HOUSE_TILES,
  enclosures: ENCLOSURE_TILES,
};

import {
  ACHIEVEMENT_MAP,
  BIG_CAT_TILES,
  BOARD_TEMPLATE_MAP,
  ENCLOSURE_TILES,
  GREEN_TILES,
  HOUSE_TILES,
  TILE_MAP,
} from './catalog';
import {
  canClaimTile,
  getAchievementProgress,
  getBridgeableTowersFrom,
  getCellBoardInfo,
  getOccupiedCellSet,
  getValidExpansionSlots,
  validatePlacement,
} from './engine';
import { getUniqueOrientations } from './geometry';
import { BoardIconType, Coord, GameState, PlayerState, TileCategory } from './types';

export interface AIPlacementChoice {
  instanceId: string;
  cells: Coord[];
  anchorX: number;
  anchorY: number;
  rotation: number;
  flippedX: boolean;
  flippedY: boolean;
  score: number;
}

const ICON_WEIGHTS: Record<BoardIconType, number> = {
  catnip_pot: 28,
  construction_fence: 24,
  litter_box: 16,
  scratching_post: 8,
  pit: -999,
};

/**
 * Evaluate how many isolated 1x1 empty cells exist after a hypothetical placement.
 * Fewer isolated holes = better board hygiene for fitting tetrominoes & pentominoes!
 */
function countIsolatedHoles(player: PlayerState, extraCells: Coord[]): number {
  const occupied = getOccupiedCellSet(player);
  for (const [gx, gy] of extraCells) {
    occupied.add(`${gx},${gy}`);
  }

  const boardLookup = new Set<string>();
  const pitLookup = new Set<string>();
  for (const b of player.boards) {
    const tpl = BOARD_TEMPLATE_MAP[b.templateId];
    for (let ly = 0; ly < 4; ly++) {
      for (let lx = 0; lx < 4; lx++) {
        const key = `${b.bx * 4 + lx},${b.by * 4 + ly}`;
        boardLookup.add(key);
        if (tpl.cells[ly][lx] === 'pit') pitLookup.add(key);
      }
    }
  }

  let isolated = 0;
  const dirs: Coord[] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  for (const key of boardLookup) {
    if (occupied.has(key) || pitLookup.has(key)) continue;
    const [gx, gy] = key.split(',').map(Number);
    let freeNeighbors = 0;
    for (const [dx, dy] of dirs) {
      const nk = `${gx + dx},${gy + dy}`;
      if (boardLookup.has(nk) && !occupied.has(nk) && !pitLookup.has(nk)) {
        freeNeighbors++;
      }
    }
    if (freeNeighbors === 0) isolated++;
  }
  return isolated;
}

/**
 * Check how many boards would be newly completed by placing `extraCells`.
 */
function countNewlyCompletedBoards(player: PlayerState, extraCells: Coord[]): number {
  const occupied = getOccupiedCellSet(player);
  for (const [gx, gy] of extraCells) {
    occupied.add(`${gx},${gy}`);
  }
  let newlyDone = 0;
  for (const b of player.boards) {
    if (b.statuePoints !== null) continue;
    const tpl = BOARD_TEMPLATE_MAP[b.templateId];
    let filled = 0;
    for (let ly = 0; ly < 4; ly++) {
      for (let lx = 0; lx < 4; lx++) {
        if (tpl.cells[ly][lx] === 'pit') continue;
        if (occupied.has(`${b.bx * 4 + lx},${b.by * 4 + ly}`)) filled++;
      }
    }
    if (filled === 15) newlyDone++;
  }
  return newlyDone;
}

/**
 * Evaluate achievement bonus value if player places/acquires a tile of `defId`.
 * When `hypotheticalPlacement` is provided, evaluates exact post-placement spatial progress!
 */
function scoreAchievementSynergy(
  state: GameState,
  player: PlayerState,
  defId: string,
  hypotheticalPlacement?: { cells: Coord[]; anchorX: number; anchorY: number }
): number {
  if (!state.achievementsEnabled || state.activeAchievements.length === 0) return 0;
  const def = TILE_MAP[defId];
  if (!def) return 0;

  let bonus = 0;
  const simulatedPlayer: PlayerState | null = hypotheticalPlacement
    ? {
        ...player,
        placedTiles: [
          ...player.placedTiles,
          {
            instanceId: '__sim__',
            defId,
            points: 0,
            cells: hypotheticalPlacement.cells,
            anchorX: hypotheticalPlacement.anchorX,
            anchorY: hypotheticalPlacement.anchorY,
            rotation: 0,
            flippedX: false,
            flippedY: false,
          },
        ],
      }
    : null;

  for (const ach of state.activeAchievements) {
    if (ach.remainingPoints.length === 0) continue;
    if (ach.claimedBy.some((c) => c.playerId === player.id)) continue;
    const achDef = ACHIEVEMENT_MAP[ach.defId];
    if (!achDef) continue;

    const before = getAchievementProgress(player, achDef);
    const nextPts = ach.remainingPoints[0];

    if (simulatedPlayer) {
      const after = getAchievementProgress(simulatedPlayer, achDef);
      if (after.met && !before.met) {
        bonus += nextPts * 4.2;
      } else if (after.current > before.current) {
        bonus += nextPts * 1.4;
      }
      continue;
    }

    // Reward claiming synergy (without placement coordinates yet)
    let advances = false;
    if (achDef.ruleType === 'family_count' && def.family === achDef.targetFamily) {
      advances = true;
    } else if (achDef.ruleType === 'house_count' && def.category === 'house') {
      advances = true;
    } else if (achDef.ruleType === 'adjacent_enclosures' && def.category === 'enclosure') {
      advances = true;
    } else if (
      achDef.ruleType === 'adjacent_any_green' &&
      def.category === 'green'
    ) {
      advances = true;
    } else if (
      (achDef.ruleType === 'sakura_straight_line' ||
        achDef.ruleType === 'river_head_to_tail' ||
        achDef.ruleType === 'tile_on_distinct_boards') &&
      def.id === achDef.targetDefId
    ) {
      advances = true;
    }

    if (advances) {
      bonus += before.current + 1 >= before.target ? nextPts * 3.0 : nextPts * 1.1;
    }
  }
  return bonus;
}

/**
 * Choose the best tile placement for the AI player.
 * Returns null if no legal move exists (so AI should pass).
 */
export function chooseAIPlacement(state: GameState): AIPlacementChoice | null {
  const player = state.players[state.currentPlayerIndex];
  if (player.hand.length === 0) return null;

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

  let best: AIPlacementChoice | null = null;
  const topStatue = state.supply.statues[0] ?? 0;

  for (const tile of player.hand) {
    const def = TILE_MAP[tile.defId];
    const variants = getUniqueOrientations(def.cells);

    for (const v of variants) {
      for (let gy = minGy; gy <= maxGy; gy++) {
        for (let gx = minGx; gx <= maxGx; gx++) {
          const check = validatePlacement(player, v.cells, gx, gy);
          if (!check.valid) continue;

          let score = 0;
          // 1. Points, size & exact spatial achievement synergy of placed tile
          score += tile.points * 3.5;
          score += v.cells.length * 2.2;
          score += scoreAchievementSynergy(state, player, tile.defId, {
            cells: v.cells,
            anchorX: gx,
            anchorY: gy,
          });

          // 2. Icons covered
          for (const cov of check.coveredIcons) {
            if (cov.icon === 'construction_fence' && player.boards.length >= state.maxBoardsPerPlayer) {
              continue; // Useless if already at max boards
            }
            score += ICON_WEIGHTS[cov.icon];
          }

          // 2b. Extension Pack Monorail bridge bonus when placing a Green Area tile!
          if (
            state.extensionEnabled &&
            def.category === 'green' &&
            player.monorailTowers.length > 0 &&
            state.supply.monorailCars.length > 0
          ) {
            const topMonoPts = state.supply.monorailCars[0];
            const canBridge = check.worldCells.some(
              ([cx, cy]) =>
                getBridgeableTowersFrom(player, cx, cy, state.supply.monorailCars.length).length > 0
            );
            if (canBridge) {
              score += topMonoPts * 3.8;
            }
          }

          // 3. Completing a 4x4 board -> claim top Golden Maneki-neko Statue!
          const newlyCompleted = countNewlyCompletedBoards(player, check.worldCells);
          if (newlyCompleted > 0) {
            score += newlyCompleted * (30 + topStatue * 2.5);
          }

          // 4. Penalize creating isolated 1x1 dead holes (unless we have a 1x1 in hand)
          const isolatedHoles = countIsolatedHoles(player, check.worldCells);
          const has1x1 = player.hand.some(
            (h) => h.defId === 'green_catgrass' && h.instanceId !== tile.instanceId
          );
          score -= isolatedHoles * (has1x1 ? 6 : 22);

          // 5. Small jitter for natural variety among ties
          score += Math.random() * 0.6;

          if (!best || score > best.score) {
            best = {
              instanceId: tile.instanceId,
              cells: v.cells,
              anchorX: gx,
              anchorY: gy,
              rotation: v.rotation,
              flippedX: v.flippedX,
              flippedY: v.flippedY,
              score,
            };
          }
        }
      }
    }
  }

  return best;
}

/**
 * Choose which tile to claim from supply for a pending tile reward.
 */
export function chooseAITileReward(state: GameState, maxTier: TileCategory): string | null {
  const player = state.players[state.currentPlayerIndex];

  // Helper: check if a candidate shape can currently fit anywhere on player's board
  const canFitNow = (defId: string): boolean => {
    const def = TILE_MAP[defId];
    let minGx = Infinity,
      maxGx = -Infinity,
      minGy = Infinity,
      maxGy = -Infinity;
    for (const b of player.boards) {
      minGx = Math.min(minGx, b.bx * 4);
      maxGx = Math.max(maxGx, b.bx * 4 + 3);
      minGy = Math.min(minGy, b.by * 4);
      maxGy = Math.max(maxGy, b.by * 4 + 3);
    }
    for (const v of getUniqueOrientations(def.cells)) {
      for (let gy = minGy; gy <= maxGy; gy++) {
        for (let gx = minGx; gx <= maxGx; gx++) {
          if (validatePlacement(player, v.cells, gx, gy).valid) return true;
        }
      }
    }
    return false;
  };

  // 1. Try Enclosures first (highest points + achievement synergy)
  if (maxTier === 'enclosure') {
    const availEnc = ENCLOSURE_TILES.filter((e) =>
      canClaimTile(state.supply, e.id, maxTier)
    ).sort(
      (a, b) =>
        (b.basePoints ?? 0) * 3 +
        scoreAchievementSynergy(state, player, b.id) -
        ((a.basePoints ?? 0) * 3 + scoreAchievementSynergy(state, player, a.id))
    );

    const fittingEnc = availEnc.find((e) => canFitNow(e.id));
    if (fittingEnc) return fittingEnc.id;
    if (availEnc.length > 0 && player.boards.length < 4) return availEnc[0].id;
  }

  // 2. Try Animal Houses (highest top stack value + achievement synergy)
  if (maxTier === 'enclosure' || maxTier === 'house') {
    const availHouses = HOUSE_TILES.filter((h) =>
      canClaimTile(state.supply, h.id, maxTier)
    ).sort(
      (a, b) =>
        (state.supply.houses[b.id]?.[0] ?? 0) * 3 +
        scoreAchievementSynergy(state, player, b.id) -
        ((state.supply.houses[a.id]?.[0] ?? 0) * 3 + scoreAchievementSynergy(state, player, a.id))
    );

    const fittingHouse = availHouses.find((h) => canFitNow(h.id));
    if (fittingHouse) return fittingHouse.id;
    if (availHouses.length > 0 && player.boards.length < 4) return availHouses[0].id;
  }

  // 3. Green Areas: prefer 1x1 if we have isolated gaps, otherwise 1x2 or 1x3 that fits
  const availGreen = GREEN_TILES.filter((g) => canClaimTile(state.supply, g.id, maxTier));
  if (availGreen.length === 0) return null;

  // Check if player has few remaining cells on a board -> 1x1 or 1x2 is golden
  const preferenceOrder =
    player.boards.length >= 3
      ? ['green_catgrass', 'green_boardwalk', 'green_fountain', 'green_sakura']
      : ['green_fountain', 'green_sakura', 'green_boardwalk', 'green_catgrass'];

  for (const id of preferenceOrder) {
    if (canClaimTile(state.supply, id, maxTier) && canFitNow(id)) {
      return id;
    }
  }
  return availGreen[0].id;
}

/**
 * Extension Pack AI: pick the best eligible cell on a newly placed green tile for a Monorail Tower.
 * Strongly prefers any cell that immediately bridges a new Monorail Car!
 */
export function chooseAIMonorailTower(state: GameState, eligibleCells: Coord[]): Coord | null {
  if (eligibleCells.length === 0) return null;
  const player = state.players[state.currentPlayerIndex];

  let best = eligibleCells[0];
  let bestScore = -1;
  const dirs: Coord[] = [
    [3, 0],
    [-3, 0],
    [0, 3],
    [0, -3],
  ];
  for (const cell of eligibleCells) {
    const bridges = getBridgeableTowersFrom(
      player,
      cell[0],
      cell[1],
      state.supply.monorailCars.length
    ).length;
    let s = bridges * 50;
    for (const [dx, dy] of dirs) {
      if (getCellBoardInfo(player, cell[0] + dx, cell[1] + dy)) s += 2;
      else if (cell[1] + dy <= 3) s += 1;
    }
    if (s > bestScore) {
      bestScore = s;
      best = cell;
    }
  }
  return best;
}

/**
 * Extension Pack AI: decide whether to discard 1 Green + 1 low-value House for a 7-cell Big Cat Habitat.
 */
export function chooseAIBigCatExchange(
  state: GameState
): { bigCatDefId: string; greenInstanceId: string; houseInstanceId: string } | null {
  if (!state.extensionEnabled || state.pendingRewards.length > 0) return null;
  const player = state.players[state.currentPlayerIndex];
  const greenTile = player.hand.find((t) => TILE_MAP[t.defId].category === 'green');
  const houseTiles = player.hand
    .filter((t) => TILE_MAP[t.defId].category === 'house')
    .sort((a, b) => a.points - b.points); // Discard lowest-point house first
  if (!greenTile || houseTiles.length === 0) return null;
  const houseTile = houseTiles[0];

  const availBigCats = BIG_CAT_TILES.filter((b) => state.supply.bigCats[b.id]).sort(
    (a, b) => (b.basePoints ?? 0) - (a.basePoints ?? 0)
  );
  if (availBigCats.length === 0) return null;

  // Only trade if the Big Cat is worth more than the discarded house AND fits on the board!
  let minGx = Infinity,
    maxGx = -Infinity,
    minGy = Infinity,
    maxGy = -Infinity;
  for (const b of player.boards) {
    minGx = Math.min(minGx, b.bx * 4);
    maxGx = Math.max(maxGx, b.bx * 4 + 3);
    minGy = Math.min(minGy, b.by * 4);
    maxGy = Math.max(maxGy, b.by * 4 + 3);
  }

  for (const bc of availBigCats) {
    if ((bc.basePoints ?? 0) <= houseTile.points + 1) continue;
    for (const v of getUniqueOrientations(bc.cells)) {
      for (let gy = minGy; gy <= maxGy; gy++) {
        for (let gx = minGx; gx <= maxGx; gx++) {
          if (validatePlacement(player, v.cells, gx, gy).valid) {
            return {
              bigCatDefId: bc.id,
              greenInstanceId: greenTile.instanceId,
              houseInstanceId: houseTile.instanceId,
            };
          }
        }
      }
    }
  }
  return null;
}

/**
 * Choose which expansion pile (0 or 1) and macro slot (bx, by) for AI.
 */
export function chooseAIExpansion(
  state: GameState
): { pileIndex: 0 | 1; bx: number; by: number } | null {
  const player = state.players[state.currentPlayerIndex];
  const slots = getValidExpansionSlots(player, state.maxBoardsPerPlayer);
  if (slots.length === 0) return null;

  // Score the top board of each pile by icon richness (more catnip_pot = better!)
  const scorePile = (pileIdx: 0 | 1): number => {
    const top = state.supply.expansionPiles[pileIdx][0];
    if (!top) return -999;
    let s = 0;
    for (const row of top.cells) {
      for (const cell of row) {
        if (cell && cell !== 'pit') s += ICON_WEIGHTS[cell];
      }
    }
    return s;
  };

  const s0 = scorePile(0);
  const s1 = scorePile(1);
  const pileIndex: 0 | 1 = s0 >= s1 ? 0 : 1;

  // Pick slot that keeps the 2x2 compact (prefer adjacent to multiple boards)
  let bestSlot = slots[0];
  let bestNeighbors = -1;
  for (const [bx, by] of slots) {
    let neighbors = 0;
    for (const b of player.boards) {
      if (Math.abs(b.bx - bx) + Math.abs(b.by - by) === 1) neighbors++;
    }
    if (neighbors > bestNeighbors) {
      bestNeighbors = neighbors;
      bestSlot = [bx, by];
    }
  }

  return { pileIndex, bx: bestSlot[0], by: bestSlot[1] };
}

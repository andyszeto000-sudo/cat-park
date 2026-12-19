import React from 'react';
import {
  ACHIEVEMENT_MAP,
  BIG_CAT_TILES,
  CAT_FAMILIES,
  CAT_FAMILY_LIST,
  ENCLOSURE_TILES,
  GREEN_TILES,
  HOUSE_TILES,
  ICON_META,
  TILE_MAP,
} from '../game/catalog';
import {
  canClaimTile,
  getAchievementProgress,
  getHighestPendingTileTier,
} from '../game/engine';
import {
  ActiveAchievement,
  ParkAreaTemplate,
  PendingReward,
  PlayerState,
  SupplyState,
} from '../game/types';
import { BoardIconSVG, ManekiNekoStatueSVG, TileArtSVG } from './CatIllustrations';
import { useHoverTooltip } from './HoverInfoTooltip';

interface SupplyBoardProps {
  supply: SupplyState;
  activeAchievements: ActiveAchievement[];
  viewedPlayer: PlayerState;
  pendingRewards: PendingReward[];
  isHumanTurn: boolean;
  extensionEnabled: boolean;
  canExchangeBigCat: boolean;
  selectedExpansionPile: 0 | 1;
  onClaimTile: (defId: string) => void;
  onExchangeBigCat: (bigCatDefId: string) => void;
  onSelectExpansionPile: (pileIndex: 0 | 1) => void;
}

const MiniBoardPreview: React.FC<{ template: ParkAreaTemplate }> = ({ template }) => (
  <div className="grid grid-cols-4 gap-0.5 p-1 bg-[#EFE9D5] rounded-lg border border-[#C6B18F] w-[82px] h-[82px]">
    {template.cells.map((row, y) =>
      row.map((icon, x) => (
        <div
          key={`${x}-${y}`}
          className="flex items-center justify-center bg-[#F8F4E8]/80 rounded-[3px]"
        >
          {icon && <BoardIconSVG icon={icon} size={16} />}
        </div>
      ))
    )}
  </div>
);

export const SupplyBoard: React.FC<SupplyBoardProps> = ({
  supply,
  activeAchievements,
  viewedPlayer,
  pendingRewards,
  isHumanTurn,
  extensionEnabled,
  canExchangeBigCat,
  selectedExpansionPile,
  onClaimTile,
  onExchangeBigCat,
  onSelectExpansionPile,
}) => {
  const { showTooltip, moveTooltip, hideTooltip } = useHoverTooltip();
  const tileRewardTier = isHumanTurn ? getHighestPendingTileTier(pendingRewards) : null;
  const isExpansionReward =
    isHumanTurn && pendingRewards.some((r) => r.type === 'expansion');

  // Clearly count remaining claimable facilities by tier so players know exact quota & types!
  const tileRewardCounts = { enclosure: 0, house: 0, green: 0 };
  let expansionRewardCount = 0;
  if (isHumanTurn) {
    for (const r of pendingRewards) {
      if (r.type === 'tile') {
        if (r.maxTier === 'enclosure') tileRewardCounts.enclosure++;
        else if (r.maxTier === 'house') tileRewardCounts.house++;
        else if (r.maxTier === 'green') tileRewardCounts.green++;
      } else if (r.type === 'expansion') {
        expansionRewardCount++;
      }
    }
  }
  const totalClaimableTiles =
    tileRewardCounts.enclosure + tileRewardCounts.house + tileRewardCounts.green;

  const rewardSummaryParts: string[] = [];
  if (tileRewardCounts.enclosure > 0) {
    rewardSummaryParts.push(`三級生態區(或以下) ×${tileRewardCounts.enclosure}`);
  }
  if (tileRewardCounts.house > 0) {
    rewardSummaryParts.push(`二級貓舍(或以下) ×${tileRewardCounts.house}`);
  }
  if (tileRewardCounts.green > 0) {
    rewardSummaryParts.push(`一級綠化 ×${tileRewardCounts.green}`);
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl border-2 border-[#E5D3B3] shadow-sm p-3.5 flex flex-col gap-3.5">
      {/* Header & Active Reward Prompt */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="text-sm font-black text-[#4A3525] flex items-center gap-1.5">
          <span>🏪</span>
          <span>中央供應區（剩餘牌堆一覽）</span>
        </h2>
        {totalClaimableTiles > 0 && (
          <div className="px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-extrabold shadow animate-pulse flex items-center gap-1.5 flex-wrap">
            <span>🎁 尚可領取共 {totalClaimableTiles} 張設施：</span>
            <span className="bg-white/20 px-2 py-0.5 rounded-lg">
              {rewardSummaryParts.join(' ＋ ')}
            </span>
          </div>
        )}
        {expansionRewardCount > 0 && (
          <div className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-extrabold shadow animate-pulse">
            🗺️ 尚可擴建 {expansionRewardCount} 塊 4×4 土地（選下方牌堆再點公園空格）
          </div>
        )}
      </div>

      {/* Active Achievements Board (進階成就系統) */}
      {activeAchievements.length > 0 && (
        <div className="bg-gradient-to-br from-[#FFF9EB] to-[#FEF3C7]/60 rounded-xl p-2.5 border border-amber-300/90">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black text-amber-950 flex items-center gap-1">
              <span>🏆</span>
              <span>本局進階成就（先達先領最高分）</span>
            </span>
            <span className="text-[10px] text-amber-800/80">
              目前進度：{viewedPlayer.name}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {activeAchievements.map((ach) => {
              const def = ACHIEVEMENT_MAP[ach.defId];
              if (!def) return null;
              const prog = getAchievementProgress(viewedPlayer, def);
              const myClaim = ach.claimedBy.find((c) => c.playerId === viewedPlayer.id);
              const pct = Math.min(100, Math.round((prog.current / prog.target) * 100));
              return (
                <div
                  key={ach.defId}
                  style={{
                    backgroundColor: myClaim ? def.bgColor : '#FFFFFF',
                    borderColor: myClaim ? def.accentColor : '#E7D5B3',
                  }}
                  className="rounded-xl p-2 border flex flex-col justify-between gap-1.5 shadow-2xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-black text-[#3E2718] flex items-center gap-1 truncate">
                        <span>{def.emoji}</span>
                        <span className="truncate">{def.name}</span>
                      </span>
                      {ach.remainingPoints.length > 0 ? (
                        <span
                          style={{ backgroundColor: def.accentColor }}
                          className="shrink-0 text-[10px] font-black text-white px-1.5 py-0.5 rounded-full"
                        >
                          {ach.remainingPoints[0]}分
                        </span>
                      ) : (
                        <span className="shrink-0 text-[9px] font-bold text-stone-400 bg-stone-100 px-1.5 py-0.5 rounded-full">
                          已領完
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-stone-600 leading-snug mt-0.5">
                      {def.description}
                    </div>
                  </div>

                  {/* Progress bar & remaining stack */}
                  <div>
                    <div className="flex items-center justify-between text-[9px] font-bold mb-0.5">
                      <span style={{ color: def.accentColor }}>
                        {myClaim
                          ? `✅ 已獲得 +${myClaim.points}分`
                          : `進度 ${Math.min(prog.current, prog.target)} / ${prog.target}`}
                      </span>
                      {ach.remainingPoints.length > 1 && (
                        <span className="text-stone-400">
                          剩餘：{ach.remainingPoints.join('→')}
                        </span>
                      )}
                    </div>
                    <div className="w-full h-1.5 bg-stone-200/80 rounded-full overflow-hidden">
                      <div
                        style={{
                          width: `${pct}%`,
                          backgroundColor: def.accentColor,
                        }}
                        className="h-full rounded-full transition-all duration-300"
                      />
                    </div>
                    {ach.claimedBy.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {ach.claimedBy.map((c) => (
                          <span
                            key={c.playerId}
                            className="text-[9px] bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded font-bold"
                          >
                            {c.playerName} +{c.points}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Golden Maneki-neko Statues Track */}
      <div className="bg-amber-50/80 rounded-xl p-2 border border-amber-200/80">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold text-amber-900">
            🐱 黃金招財貓雕像（剩餘 {supply.statues.length} 座）
          </span>
          <span className="text-[10px] text-amber-800/75">
            填滿單塊 4×4 土地自動獲得最高分雕像
          </span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {supply.statues.length === 0 ? (
            <span className="text-xs text-stone-400">已全數領取完畢</span>
          ) : (
            supply.statues.map((pts, idx) => (
              <div
                key={`${pts}-${idx}`}
                onMouseEnter={(e) => showTooltip({ kind: 'statue', points: pts }, e)}
                onMouseMove={moveTooltip}
                onMouseLeave={hideTooltip}
                className={`shrink-0 transition-transform cursor-help ${
                  idx === 0 ? 'scale-105 ring-2 ring-amber-400 rounded-lg' : 'opacity-75'
                }`}
              >
                <ManekiNekoStatueSVG points={pts} size={32} />
              </div>
            ))
          )}
        </div>
      </div>

      {/* Extension Pack: Monorail Track & 7-cell Big Cat Habitats */}
      {extensionEnabled && (
        <div className="space-y-3 bg-gradient-to-br from-orange-50/90 to-amber-50/70 rounded-xl p-2.5 border border-orange-300/90">
          {/* Elevated Monorail Cars Stack */}
          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[11px] font-black text-orange-950">
                🚝 貓咪高空單軌列車（剩餘 {supply.monorailCars.length} 節）
              </span>
              <span className="text-[10px] text-orange-800/80">
                放置綠化自動立塔，兩塔相距 3 格即連通領分
              </span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {supply.monorailCars.length === 0 ? (
                <span className="text-[11px] text-stone-400">已全數架設完畢</span>
              ) : (
                supply.monorailCars.map((pts, idx) => (
                  <span
                    key={`${pts}-${idx}`}
                    className={`shrink-0 px-2 py-0.5 rounded-lg text-xs font-black border ${
                      idx === 0
                        ? 'bg-orange-500 text-white border-orange-600 shadow-xs'
                        : 'bg-white text-orange-800 border-orange-200 opacity-80'
                    }`}
                  >
                    🚝 {pts}分
                  </span>
                ))
              )}
            </div>
          </div>

          {/* 7-cell Big Cat Habitats */}
          <div>
            <div className="flex items-center justify-between gap-1 mb-1.5 flex-wrap">
              <span className="text-xs font-black text-amber-950">
                🦁 擴充：7 格巨型大貓棲息地（棄 1 綠化＋1 貓舍換取）
              </span>
              {canExchangeBigCat && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-orange-500 text-white animate-pulse">
                  ✨ 手牌符合條件！點擊即可換取
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {BIG_CAT_TILES.map((def) => {
                const available = Boolean(supply.bigCats[def.id]);
                const clickable = available && canExchangeBigCat;
                return (
                  <button
                    key={def.id}
                    type="button"
                    disabled={!clickable}
                    onClick={() => clickable && onExchangeBigCat(def.id)}
                    onMouseEnter={(e) =>
                      showTooltip({ kind: 'tile', defId: def.id, points: def.basePoints }, e)
                    }
                    onMouseMove={moveTooltip}
                    onMouseLeave={hideTooltip}
                    className={`relative rounded-xl p-2 border text-left transition-all flex flex-col items-center justify-between gap-1 ${
                      !available
                        ? 'bg-stone-100/70 border-stone-200 opacity-40 grayscale cursor-not-allowed'
                        : clickable
                          ? 'bg-amber-100/95 border-orange-500 hover:bg-amber-200 hover:-translate-y-0.5 cursor-pointer animate-pulse-ring shadow-sm'
                          : 'bg-white/90 border-amber-200 cursor-default'
                    }`}
                  >
                    <div className="h-[62px] flex items-center justify-center">
                      <TileArtSVG
                        defId={def.id}
                        cells={def.cells}
                        cellSize={15}
                        points={def.basePoints}
                      />
                    </div>
                    <div className="w-full text-center">
                      <div className="text-[11px] font-bold text-[#3E2E23] leading-tight truncate">
                        {def.name}
                      </div>
                      <div className="text-[10px] text-stone-500 flex items-center justify-center gap-1">
                        <span>{def.catBreed}</span>
                        <span className="font-black text-amber-700">
                          {available ? `${def.basePoints}分` : '已領取'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tier 3: Enclosures (8 Pentominoes grouped by 4 Cat Families) */}
      <div>
        <div className="flex items-center justify-between gap-1.5 mb-1.5 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
            <span className="text-xs font-extrabold text-[#5C3A21]">
              三級大型生態區（5格 · 4大貓咪派系各 3 座，共 12 座）
            </span>
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            {CAT_FAMILY_LIST.map((fam) => (
              <span
                key={fam.id}
                style={{
                  backgroundColor: fam.lightBg,
                  color: fam.color,
                  borderColor: fam.borderColor,
                }}
                className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full border"
              >
                {fam.badgeEmoji} {fam.shortName}
              </span>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ENCLOSURE_TILES.map((def) => {
            const available = supply.enclosures[def.id];
            const fam = def.family ? CAT_FAMILIES[def.family] : null;
            const clickable =
              tileRewardTier !== null && canClaimTile(supply, def.id, tileRewardTier);
            return (
              <button
                key={def.id}
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onClaimTile(def.id)}
                onMouseEnter={(e) =>
                  showTooltip({ kind: 'tile', defId: def.id, points: def.basePoints }, e)
                }
                onMouseMove={moveTooltip}
                onMouseLeave={hideTooltip}
                style={
                  available && fam && !clickable
                    ? { borderColor: fam.borderColor, backgroundColor: `${fam.lightBg}70` }
                    : undefined
                }
                className={`relative rounded-xl p-2 border text-left transition-all flex flex-col items-center justify-between gap-1 ${
                  !available
                    ? 'bg-stone-100/70 border-stone-200 opacity-40 grayscale cursor-not-allowed'
                    : clickable
                      ? 'bg-orange-50/90 border-orange-400 hover:bg-orange-100 hover:-translate-y-0.5 cursor-pointer animate-pulse-ring shadow-sm'
                      : 'cursor-default'
                }`}
              >
                {fam && (
                  <span
                    style={{
                      backgroundColor: fam.lightBg,
                      color: fam.color,
                      borderColor: fam.borderColor,
                    }}
                    className="absolute top-1 right-1 text-[9px] font-extrabold px-1.5 py-0.2 rounded-full border leading-tight"
                  >
                    {fam.badgeEmoji} {fam.shortName}
                  </span>
                )}
                <div className="h-[68px] flex items-center justify-center pt-2">
                  <TileArtSVG
                    defId={def.id}
                    cells={def.cells}
                    cellSize={18}
                    points={def.basePoints}
                  />
                </div>
                <div className="w-full text-center">
                  <div className="text-[11px] font-bold text-[#3E2E23] leading-tight truncate">
                    {def.name}
                  </div>
                  <div className="text-[10px] text-stone-500 flex items-center justify-center gap-1">
                    <span>{def.catBreed}</span>
                    <span className="font-black text-orange-600">
                      {available ? `${def.basePoints}分` : '已領取'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tier 2: Animal Houses (4 Tetrominoes — 1 per Cat Family) */}
      <div>
        <div className="flex items-center gap-1.5 mb-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
          <span className="text-xs font-extrabold text-[#5C3A21]">
            二級中型貓舍（4格 · 對應 4 大貓咪派系）
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {HOUSE_TILES.map((def) => {
            const stack = supply.houses[def.id] ?? [];
            const topPts = stack[0];
            const available = stack.length > 0;
            const fam = def.family ? CAT_FAMILIES[def.family] : null;
            const clickable =
              tileRewardTier !== null && canClaimTile(supply, def.id, tileRewardTier);
            return (
              <button
                key={def.id}
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onClaimTile(def.id)}
                onMouseEnter={(e) =>
                  showTooltip(
                    { kind: 'tile', defId: def.id, points: topPts ?? 0, remaining: stack.length },
                    e
                  )
                }
                onMouseMove={moveTooltip}
                onMouseLeave={hideTooltip}
                style={
                  available && fam && !clickable
                    ? { borderColor: fam.borderColor, backgroundColor: `${fam.lightBg}70` }
                    : undefined
                }
                className={`relative rounded-xl p-2 border text-left transition-all flex flex-col items-center justify-between gap-1 ${
                  !available
                    ? 'bg-stone-100/70 border-stone-200 opacity-40 grayscale cursor-not-allowed'
                    : clickable
                      ? 'bg-sky-50/90 border-sky-400 hover:bg-sky-100 hover:-translate-y-0.5 cursor-pointer animate-pulse-ring shadow-sm'
                      : 'cursor-default'
                }`}
              >
                {fam && (
                  <span
                    style={{
                      backgroundColor: fam.lightBg,
                      color: fam.color,
                      borderColor: fam.borderColor,
                    }}
                    className="absolute top-1 right-1 text-[9px] font-extrabold px-1.5 py-0.2 rounded-full border leading-tight"
                  >
                    {fam.badgeEmoji} {fam.shortName}
                  </span>
                )}
                <div className="h-[58px] flex items-center justify-center pt-2">
                  <TileArtSVG
                    defId={def.id}
                    cells={def.cells}
                    cellSize={20}
                    points={topPts ?? 0}
                    showBadge={available}
                  />
                </div>
                <div className="w-full text-center">
                  <div className="text-[11px] font-bold text-[#3E2E23] leading-tight truncate">
                    {def.name}
                  </div>
                  <div className="text-[10px] text-stone-500">
                    {def.catBreed} · 剩 <strong className="text-sky-700">{stack.length}</strong> 張
                  </div>
                  {available && (
                    <div className="text-[9px] text-stone-400 mt-0.5 truncate">
                      牌堆：{stack.join(' → ')}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tier 1: Green Areas (1~3 cells, 0 pts) */}
      <div>
        <div className="flex items-center gap-1.5 mb-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-lime-500" />
          <span className="text-xs font-extrabold text-[#5C3A21]">
            一級綠化設施（1~3格 · 0分 · 任何設施圖示皆可向下兼容領取）
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {GREEN_TILES.map((def) => {
            const count = supply.green[def.id] ?? 0;
            const available = count > 0;
            const clickable =
              tileRewardTier !== null && canClaimTile(supply, def.id, tileRewardTier);
            return (
              <button
                key={def.id}
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onClaimTile(def.id)}
                onMouseEnter={(e) =>
                  showTooltip({ kind: 'tile', defId: def.id, points: 0, remaining: count }, e)
                }
                onMouseMove={moveTooltip}
                onMouseLeave={hideTooltip}
                className={`relative rounded-xl p-2 border transition-all flex flex-col items-center justify-between gap-1 ${
                  !available
                    ? 'bg-stone-100/70 border-stone-200 opacity-40 cursor-not-allowed'
                    : clickable
                      ? 'bg-lime-50/95 border-lime-500 hover:bg-lime-100 hover:-translate-y-0.5 cursor-pointer animate-pulse-ring shadow-sm'
                      : 'bg-[#FFFDF9] border-[#E8D9BE] cursor-default'
                }`}
              >
                <div className="h-[46px] flex items-center justify-center">
                  <TileArtSVG
                    defId={def.id}
                    cells={def.cells}
                    cellSize={20}
                    showBadge={false}
                  />
                </div>
                <div className="w-full text-center">
                  <div className="text-[11px] font-bold text-[#3E2E23] leading-tight truncate">
                    {def.name}
                  </div>
                  <div className="text-[10px] text-stone-500">
                    {def.catBreed} · 剩 <strong className="text-lime-700">{count}</strong> 張
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Park Area Expansion Piles (2 Face-Up Stacks of 6) */}
      <div className="bg-[#FAF3E3] rounded-xl p-2.5 border border-[#E2CDA8]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-extrabold text-[#5C3A21]">
            🗺️ 公園擴建土地牌堆（兩疊面朝上）
          </span>
          <span className="text-[10px] text-stone-500">覆蓋「土地擴建」圖示時擇一擴建</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {([0, 1] as const).map((pileIdx) => {
            const pile = supply.expansionPiles[pileIdx];
            const topBoard = pile[0];
            const isSelected = isExpansionReward && selectedExpansionPile === pileIdx;
            return (
              <button
                key={pileIdx}
                type="button"
                disabled={!isExpansionReward || !topBoard}
                onClick={() => onSelectExpansionPile(pileIdx)}
                className={`rounded-xl p-2 border-2 flex items-center gap-2.5 text-left transition-all ${
                  isSelected
                    ? 'bg-amber-100 border-amber-500 ring-2 ring-amber-300 cursor-pointer'
                    : isExpansionReward && topBoard
                      ? 'bg-white border-amber-300 hover:bg-amber-50 cursor-pointer'
                      : 'bg-white/75 border-[#E5D3B3] cursor-default'
                }`}
              >
                {topBoard ? (
                  <>
                    <MiniBoardPreview template={topBoard} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-extrabold text-[#4A3525]">
                        牌堆 {pileIdx === 0 ? 'A' : 'B'}（剩 {pile.length} 塊）
                      </div>
                      <div className="text-xs font-bold text-amber-800 truncate">
                        {topBoard.name}
                      </div>
                      <div className="text-[10px] text-stone-500 mt-0.5">
                        {isSelected ? '✅ 已選中，請點公園空格' : '4×4（含 1 格貓薄荷）'}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-stone-400 py-4 text-center w-full">
                    牌堆 {pileIdx === 0 ? 'A' : 'B'} 已空
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Icon Legend */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1 border-t border-[#EFE3CE]">
        {(['scratching_post', 'litter_box', 'catnip_pot', 'construction_fence'] as const).map(
          (ic) => (
            <div
              key={ic}
              onMouseEnter={(e) => showTooltip({ kind: 'icon', icon: ic }, e)}
              onMouseMove={moveTooltip}
              onMouseLeave={hideTooltip}
              className="flex items-center gap-1.5 bg-[#FDF9F1] hover:bg-amber-50 rounded-lg px-2 py-1 border border-[#EFE3CE] cursor-help"
            >
              <BoardIconSVG icon={ic} size={22} />
              <div className="min-w-0">
                <div className="text-[10px] font-bold text-[#4A3525] leading-tight">
                  {ICON_META[ic].name}
                </div>
                <div className="text-[9px] text-stone-500 leading-tight truncate">
                  {ICON_META[ic].shortDesc}
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

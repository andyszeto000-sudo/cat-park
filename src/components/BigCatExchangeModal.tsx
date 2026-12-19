import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { CAT_FAMILIES, TILE_MAP } from '../game/catalog';
import { TileInstance } from '../game/types';
import { TileArtSVG } from './CatIllustrations';

interface BigCatExchangeModalProps {
  bigCatDefId: string;
  hand: TileInstance[];
  onConfirm: (bigCatDefId: string, greenInstanceId: string, houseInstanceId: string) => void;
  onCancel: () => void;
}

export const BigCatExchangeModal: React.FC<BigCatExchangeModalProps> = ({
  bigCatDefId,
  hand,
  onConfirm,
  onCancel,
}) => {
  const bigCatDef = TILE_MAP[bigCatDefId];

  const greenTiles = useMemo(
    () => hand.filter((t) => TILE_MAP[t.defId]?.category === 'green'),
    [hand]
  );
  const houseTiles = useMemo(
    () =>
      hand
        .filter((t) => TILE_MAP[t.defId]?.category === 'house')
        .sort((a, b) => a.points - b.points),
    [hand]
  );

  const [selectedGreenId, setSelectedGreenId] = useState<string>(
    greenTiles[0]?.instanceId ?? ''
  );
  const [selectedHouseId, setSelectedHouseId] = useState<string>(
    houseTiles[0]?.instanceId ?? ''
  );

  if (!bigCatDef) return null;

  const canConfirm = Boolean(
    selectedGreenId &&
      selectedHouseId &&
      greenTiles.some((t) => t.instanceId === selectedGreenId) &&
      houseTiles.some((t) => t.instanceId === selectedHouseId)
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onCancel}
    >
      <div
        className="bg-[#FFFDF8] rounded-3xl border-2 border-orange-300 shadow-2xl max-w-lg w-full max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-100 via-orange-100 to-yellow-100 px-5 py-4 border-b border-orange-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-1.5 bg-white rounded-xl border border-orange-200 shadow-2xs shrink-0">
              <TileArtSVG
                defId={bigCatDef.id}
                cells={bigCatDef.cells}
                cellSize={14}
                points={bigCatDef.basePoints}
              />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-extrabold text-orange-800">
                🦁 換取 7 格巨型大貓棲息地
              </div>
              <h2 className="text-base font-black text-[#3E2718] truncate">
                {bigCatDef.name}（{bigCatDef.basePoints} 分）
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="w-8 h-8 rounded-xl bg-white/90 hover:bg-orange-100 text-stone-600 flex items-center justify-center border border-orange-200 cursor-pointer shrink-0"
            aria-label="取消"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body: Pick 1 Green + 1 House from hand */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Step 1: Choose 1 Green Area tile to discard */}
          <div>
            <div className="text-xs font-black text-[#4A3525] mb-2 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-lime-500 text-white text-[11px] flex items-center justify-center">
                1
              </span>
              <span>選擇要棄掉的 1 張「一級綠化設施」</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {greenTiles.map((tile) => {
                const def = TILE_MAP[tile.defId];
                const isSel = selectedGreenId === tile.instanceId;
                return (
                  <button
                    key={tile.instanceId}
                    type="button"
                    onClick={() => setSelectedGreenId(tile.instanceId)}
                    className={`rounded-2xl p-2.5 border-2 flex flex-col items-center justify-between gap-1.5 transition-all cursor-pointer ${
                      isSel
                        ? 'bg-lime-50 border-lime-500 ring-2 ring-lime-300 shadow-sm'
                        : 'bg-white border-[#E5D3B3] hover:bg-lime-50/40'
                    }`}
                  >
                    <div className="h-[52px] flex items-center justify-center">
                      <TileArtSVG
                        defId={tile.defId}
                        cells={def.cells}
                        cellSize={18}
                        showBadge={false}
                      />
                    </div>
                    <div className="text-center">
                      <div className="text-[11px] font-extrabold text-[#3E2E23] leading-tight">
                        {def.name}
                      </div>
                      <div className="text-[10px] text-stone-500">
                        佔 {def.cells.length} 格 · 0分
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Choose 1 Animal House tile to discard */}
          <div>
            <div className="text-xs font-black text-[#4A3525] mb-2 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-sky-500 text-white text-[11px] flex items-center justify-center">
                2
              </span>
              <span>選擇要棄掉的 1 張「二級中型貓舍」</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {houseTiles.map((tile) => {
                const def = TILE_MAP[tile.defId];
                const fam = def.family ? CAT_FAMILIES[def.family] : null;
                const isSel = selectedHouseId === tile.instanceId;
                return (
                  <button
                    key={tile.instanceId}
                    type="button"
                    onClick={() => setSelectedHouseId(tile.instanceId)}
                    className={`rounded-2xl p-2.5 border-2 flex flex-col items-center justify-between gap-1.5 transition-all cursor-pointer ${
                      isSel
                        ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-300 shadow-sm'
                        : 'bg-white border-[#E5D3B3] hover:bg-sky-50/40'
                    }`}
                  >
                    <div className="h-[56px] flex items-center justify-center">
                      <TileArtSVG
                        defId={tile.defId}
                        cells={def.cells}
                        cellSize={18}
                        points={tile.points}
                      />
                    </div>
                    <div className="text-center">
                      <div className="text-[11px] font-extrabold text-[#3E2E23] leading-tight">
                        {def.name}
                      </div>
                      <div className="text-[10px] text-stone-500 flex items-center justify-center gap-1 mt-0.5">
                        {fam && (
                          <span style={{ color: fam.color }} className="font-bold">
                            {fam.badgeEmoji}
                            {fam.shortName}
                          </span>
                        )}
                        <span className="font-black text-sky-700">{tile.points}分</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-orange-200 bg-[#FFFBF2] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            disabled={!canConfirm}
            onClick={() =>
              canConfirm && onConfirm(bigCatDef.id, selectedGreenId, selectedHouseId)
            }
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:opacity-40 text-white font-black text-xs shadow cursor-pointer"
          >
            ✅ 確認棄牌並換取【{bigCatDef.name}】
          </button>
        </div>
      </div>
    </div>
  );
};

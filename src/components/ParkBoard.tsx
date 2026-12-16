import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BOARD_TEMPLATE_MAP, ICON_META, TILE_MAP } from '../game/catalog';
import { getValidExpansionSlots, validatePlacement } from '../game/engine';
import { getBoundingBox } from '../game/geometry';
import { Coord, PlacedParkArea, PlayerState, TileInstance } from '../game/types';
import { BoardIconSVG, ManekiNekoStatueSVG, TileArtSVG } from './CatIllustrations';

interface ParkBoardProps {
  player: PlayerState;
  isInteractive: boolean;
  selectedTile: TileInstance | null;
  transformedCells: Coord[];
  rotation: number;
  flippedX: boolean;
  flippedY: boolean;
  expansionMode: boolean;
  selectedExpansionPile: 0 | 1;
  onPlaceTile: (anchorX: number, anchorY: number) => void;
  onSelectExpansionSlot: (bx: number, by: number) => void;
  cellSize?: number;
  zoomedOut?: boolean;
}

export const ParkBoard: React.FC<ParkBoardProps> = ({
  player,
  isInteractive,
  selectedTile,
  transformedCells,
  expansionMode,
  onPlaceTile,
  onSelectExpansionSlot,
  cellSize = 54,
  zoomedOut = false,
}) => {
  const [hoverCell, setHoverCell] = useState<Coord | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(680);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) setContainerWidth(el.clientWidth);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const validExpansionSlots = useMemo(
    () => (expansionMode && isInteractive ? getValidExpansionSlots(player) : []),
    [expansionMode, isInteractive, player]
  );

  // Compute macro-grid bounds including existing boards AND expansion slots
  const { minBx, maxBx, minBy, maxBy } = useMemo(() => {
    let mnX = 0;
    let mxX = 0;
    let mnY = 0;
    let mxY = 0;
    for (const b of player.boards) {
      mnX = Math.min(mnX, b.bx);
      mxX = Math.max(mxX, b.bx);
      mnY = Math.min(mnY, b.by);
      mxY = Math.max(mxY, b.by);
    }
    for (const [sx, sy] of validExpansionSlots) {
      mnX = Math.min(mnX, sx);
      mxX = Math.max(mxX, sx);
      mnY = Math.min(mnY, sy);
      mxY = Math.max(mxY, sy);
    }
    return { minBx: mnX, maxBx: mxX, minBy: mnY, maxBy: mxY };
  }, [player.boards, validExpansionSlots]);

  const colsBoards = maxBx - minBx + 1;
  const rowsBoards = maxBy - minBy + 1;
  const totalCols = colsBoards * 4;
  const totalRows = rowsBoards * 4;
  const originGx = minBx * 4;
  const originGy = minBy * 4;

  // Dynamically scale cellSize: when zoomedOut is ON, fit ALL boards & expansion slots cleanly inside containerWidth
  const effectiveCellSize = useMemo(() => {
    if (zoomedOut) {
      const maxFitByWidth = Math.floor((containerWidth - 16) / Math.max(1, totalCols));
      const maxFitByHeight = Math.floor(420 / Math.max(1, totalRows));
      return Math.max(20, Math.min(34, maxFitByWidth, maxFitByHeight));
    }
    return colsBoards >= 4
      ? Math.min(cellSize, 36)
      : colsBoards === 3
        ? Math.min(cellSize, 42)
        : rowsBoards >= 3
          ? Math.min(cellSize, 44)
          : cellSize;
  }, [zoomedOut, containerWidth, totalCols, totalRows, colsBoards, rowsBoards, cellSize]);

  const boardLookup = useMemo(() => {
    const map = new Map<string, PlacedParkArea>();
    for (const b of player.boards) {
      map.set(`${b.bx},${b.by}`, b);
    }
    return map;
  }, [player.boards]);

  const expansionSet = useMemo(
    () => new Set(validExpansionSlots.map(([x, y]) => `${x},${y}`)),
    [validExpansionSlots]
  );

  // Compute anchor from hovered cell so the tile centers nicely under the cursor
  const previewAnchor: Coord | null = useMemo(() => {
    if (!hoverCell || !selectedTile || !isInteractive || expansionMode) return null;
    const { width, height } = getBoundingBox(transformedCells);
    const offsetX = Math.floor((width - 1) / 2);
    const offsetY = Math.floor((height - 1) / 2);
    return [hoverCell[0] - offsetX, hoverCell[1] - offsetY];
  }, [hoverCell, selectedTile, isInteractive, expansionMode, transformedCells]);

  const validation = useMemo(() => {
    if (!previewAnchor || !selectedTile) return null;
    return validatePlacement(player, transformedCells, previewAnchor[0], previewAnchor[1]);
  }, [previewAnchor, selectedTile, player, transformedCells]);

  const coveredIconKeys = useMemo(() => {
    const set = new Set<string>();
    if (validation?.valid) {
      for (const c of validation.coveredIcons) {
        set.add(`${c.gx},${c.gy}`);
      }
    }
    return set;
  }, [validation]);

  const getCellFromClientXY = (clientX: number, clientY: number): Coord | null => {
    if (!gridRef.current) return null;
    const rect = gridRef.current.getBoundingClientRect();
    const rx = clientX - rect.left;
    const ry = clientY - rect.top;
    const col = Math.floor(rx / effectiveCellSize);
    const row = Math.floor(ry / effectiveCellSize);
    if (col < 0 || col >= totalCols || row < 0 || row >= totalRows) return null;
    return [originGx + col, originGy + row];
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (!isInteractive || !selectedTile || expansionMode) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const cell = getCellFromClientXY(e.clientX, e.clientY);
    if (cell && (!hoverCell || cell[0] !== hoverCell[0] || cell[1] !== hoverCell[1])) {
      setHoverCell(cell);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isInteractive || !selectedTile || expansionMode) return;
    const cell = getCellFromClientXY(e.clientX, e.clientY);
    if (!cell) return;
    const { width, height } = getBoundingBox(transformedCells);
    const ax = cell[0] - Math.floor((width - 1) / 2);
    const ay = cell[1] - Math.floor((height - 1) / 2);
    const check = validatePlacement(player, transformedCells, ax, ay);
    if (check.valid) {
      onPlaceTile(ax, ay);
      setHoverCell(null);
    }
  };

  const handleBoardClick = (e: React.MouseEvent) => {
    if (!isInteractive || !selectedTile || expansionMode) return;
    const cell = getCellFromClientXY(e.clientX, e.clientY);
    if (!cell) return;
    const { width, height } = getBoundingBox(transformedCells);
    const ax = cell[0] - Math.floor((width - 1) / 2);
    const ay = cell[1] - Math.floor((height - 1) / 2);
    const check = validatePlacement(player, transformedCells, ax, ay);
    if (check.valid) {
      onPlaceTile(ax, ay);
      setHoverCell(null);
    } else {
      // On touch devices, show red/feedback preview for the tapped cell
      setHoverCell(cell);
    }
  };

  return (
    <div ref={wrapperRef} className="w-full flex flex-col items-center">
      {/* Hover Feedback Banner */}
      <div className="mb-2 min-h-[28px] flex items-center justify-center">
        {expansionMode && isInteractive ? (
          <div className="px-3 py-1 rounded-full bg-amber-100 border border-amber-400 text-amber-900 text-xs font-bold flex items-center gap-1.5 animate-pulse">
            <span>🗺️</span>
            <span>請點擊下方虛線空格，可自由向上及左右擴建新 4×4 土地（最多 4 塊，不可往入口下方延伸）</span>
          </div>
        ) : validation && selectedTile ? (
          validation.valid ? (
            <div className="px-3 py-1 rounded-full bg-emerald-100 border border-emerald-400 text-emerald-900 text-xs font-bold flex items-center gap-2">
              <span>✅ 可放置【{TILE_MAP[selectedTile.defId].name}】</span>
              {validation.coveredIcons.length > 0 && (
                <span className="text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                  觸發：{validation.coveredIcons.map((c) => ICON_META[c.icon].name).join(' + ')}
                </span>
              )}
            </div>
          ) : (
            <div className="px-3 py-1 rounded-full bg-rose-100 border border-rose-400 text-rose-800 text-xs font-bold">
              ❌ {validation.reason}
            </div>
          )
        ) : isInteractive && selectedTile ? (
          <div className="text-xs text-amber-900/70 font-medium">
            移動游標至公園格線上預覽放置位置（按 <kbd className="px-1.5 py-0.5 bg-amber-100 rounded border border-amber-300 font-bold">R</kbd> 旋轉、<kbd className="px-1.5 py-0.5 bg-amber-100 rounded border border-amber-300 font-bold">F</kbd> 翻轉）
          </div>
        ) : (
          <div className="text-xs text-stone-500">
            {player.boards.length}/4 塊土地 · 已放置 {player.placedTiles.length} 座設施
          </div>
        )}
      </div>

      {/* Main Park Canvas */}
      <div
        ref={gridRef}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onMouseLeave={() => setHoverCell(null)}
        onClick={handleBoardClick}
        style={{
          width: totalCols * effectiveCellSize,
          height: totalRows * effectiveCellSize,
        }}
        className="relative rounded-2xl select-none"
      >
        {/* 1. Render 4x4 Park Area Boards & Expansion Slots */}
        {Array.from({ length: rowsBoards }).map((_, rIdx) =>
          Array.from({ length: colsBoards }).map((__, cIdx) => {
            const bx = minBx + cIdx;
            const by = minBy + rIdx;
            const board = boardLookup.get(`${bx},${by}`);
            const isExpandable = expansionSet.has(`${bx},${by}`);
            const left = cIdx * 4 * effectiveCellSize;
            const top = rIdx * 4 * effectiveCellSize;
            const boardPx = 4 * effectiveCellSize;

            if (board) {
              const tpl = BOARD_TEMPLATE_MAP[board.templateId];
              return (
                <div
                  key={`board-${bx}-${by}`}
                  style={{ left, top, width: boardPx, height: boardPx }}
                  className={`absolute rounded-xl border-2 transition-shadow ${
                    board.statuePoints !== null
                      ? 'border-amber-400 bg-[#F3F8E2] shadow-md'
                      : 'border-[#B69B74] bg-[#EFE9D5] shadow-sm'
                  }`}
                >
                  {/* 4x4 Cells */}
                  <div className="grid grid-cols-4 grid-rows-4 w-full h-full">
                    {tpl.cells.map((row, ly) =>
                      row.map((icon, lx) => {
                        const gx = bx * 4 + lx;
                        const gy = by * 4 + ly;
                        const isCoveredHighlight = coveredIconKeys.has(`${gx},${gy}`);
                        return (
                          <div
                            key={`${lx}-${ly}`}
                            onMouseEnter={() => {
                              if (isInteractive && selectedTile && !expansionMode) {
                                setHoverCell([gx, gy]);
                              }
                            }}
                            style={{ width: effectiveCellSize, height: effectiveCellSize }}
                            className={`relative flex items-center justify-center border border-[#D4C3A3]/70 ${
                              isCoveredHighlight
                                ? 'bg-amber-200/70 ring-2 ring-inset ring-amber-500 z-10'
                                : ''
                            }`}
                          >
                            {icon && (
                              <div
                                title={`${ICON_META[icon].name}：${ICON_META[icon].shortDesc}`}
                                className={`transition-transform ${
                                  isCoveredHighlight ? 'scale-110' : ''
                                }`}
                              >
                                {icon === 'pit' && board.statuePoints !== null ? (
                                  <ManekiNekoStatueSVG
                                    points={board.statuePoints}
                                    size={Math.round(effectiveCellSize * 0.88)}
                                  />
                                ) : (
                                  <BoardIconSVG
                                    icon={icon}
                                    size={Math.round(effectiveCellSize * 0.72)}
                                  />
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Entrance Gate Banner on bottom edge of Starting Board */}
                  {tpl.isStarting && (
                    <div className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#8B5A2B] text-amber-50 text-[11px] font-bold tracking-wider shadow border border-amber-200 whitespace-nowrap z-20 pointer-events-none">
                      🐾 貓貓公園入口
                    </div>
                  )}

                  {/* Board Name Tag */}
                  <div className="absolute top-0.5 right-1 text-[9px] font-bold text-[#8C7355]/75 pointer-events-none">
                    {tpl.name}
                  </div>
                </div>
              );
            }

            if (isExpandable) {
              return (
                <button
                  key={`exp-${bx}-${by}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectExpansionSlot(bx, by);
                  }}
                  style={{ left: left + 4, top: top + 4, width: boardPx - 8, height: boardPx - 8 }}
                  className="absolute rounded-xl border-3 border-dashed border-amber-500 bg-amber-100/75 hover:bg-amber-200/90 text-amber-900 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer animate-pulse-ring z-30"
                >
                  <span className="text-2xl">🏗️</span>
                  <span className="text-xs font-extrabold">擴建新公園土地</span>
                  <span className="text-[10px] text-amber-800/80">點擊放置 4×4 版圖</span>
                </button>
              );
            }

            return null;
          })
        )}

        {/* 2. Render Placed Polyomino Tiles */}
        {player.placedTiles.map((pt) => {
          const left = (pt.anchorX - originGx) * effectiveCellSize;
          const top = (pt.anchorY - originGy) * effectiveCellSize;
          return (
            <div
              key={pt.instanceId}
              style={{ left, top }}
              className="absolute pointer-events-none z-10 transition-all duration-200"
              title={`${TILE_MAP[pt.defId].name} (${TILE_MAP[pt.defId].catBreed})`}
            >
              <TileArtSVG
                defId={pt.defId}
                cells={pt.cells}
                cellSize={effectiveCellSize}
                points={pt.points}
              />
            </div>
          );
        })}

        {/* 3. Render Ghost Hover Projection (Green = Valid / Red = Invalid) */}
        {isInteractive && selectedTile && !expansionMode && previewAnchor && validation && (
          <div
            style={{
              left: (previewAnchor[0] - originGx) * effectiveCellSize,
              top: (previewAnchor[1] - originGy) * effectiveCellSize,
            }}
            className="absolute pointer-events-none z-30"
          >
            {/* Semi-transparent cat tile preview */}
            <div className={validation.valid ? 'opacity-85' : 'opacity-45'}>
              <TileArtSVG
                defId={selectedTile.defId}
                cells={transformedCells}
                cellSize={effectiveCellSize}
                points={selectedTile.points}
              />
            </div>
            {/* Clear Green / Red Overlay per cell */}
            {transformedCells.map(([cx, cy], idx) => (
              <div
                key={idx}
                style={{
                  left: cx * effectiveCellSize + 1,
                  top: cy * effectiveCellSize + 1,
                  width: effectiveCellSize - 2,
                  height: effectiveCellSize - 2,
                }}
                className={`absolute rounded-lg border-2 ${
                  validation.valid
                    ? 'bg-emerald-400/30 border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                    : 'bg-rose-500/40 border-rose-600'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

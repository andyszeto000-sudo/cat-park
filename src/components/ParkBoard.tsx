import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  FlipHorizontal2,
  RotateCw,
  X,
} from 'lucide-react';
import { BOARD_TEMPLATE_MAP, ICON_META, TILE_MAP } from '../game/catalog';
import {
  getBridgeableTowersFrom,
  getNextMonorailTargetCells,
  getValidExpansionSlots,
  validatePlacement,
} from '../game/engine';
import { getBoundingBox } from '../game/geometry';
import { Coord, PlacedParkArea, PlayerState, TileInstance } from '../game/types';
import { BoardIconSVG, ManekiNekoStatueSVG, TileArtSVG } from './CatIllustrations';
import { useHoverTooltip } from './HoverInfoTooltip';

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
  onSelectMonorailTower?: (cell: Coord | null) => void;
  onRotateTile?: () => void;
  onFlipTileX?: () => void;
  cellSize?: number;
  zoomedOut?: boolean;
  maxBoards?: number;
  extensionEnabled?: boolean;
  remainingMonorailCars?: number;
  monorailEligibleCells?: Coord[];
}

export const ParkBoard: React.FC<ParkBoardProps> = ({
  player,
  isInteractive,
  selectedTile,
  transformedCells,
  expansionMode,
  onPlaceTile,
  onSelectExpansionSlot,
  onSelectMonorailTower,
  onRotateTile,
  onFlipTileX,
  cellSize = 54,
  zoomedOut = false,
  maxBoards = 4,
  extensionEnabled = false,
  remainingMonorailCars = 0,
  monorailEligibleCells = [],
}) => {
  const [hoverCell, setHoverCell] = useState<Coord | null>(null);
  // Auto-detect phone / iPad / touch screen -> ALWAYS require explicit "確認放置" button!
  const [requireConfirm, setRequireConfirm] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(pointer: coarse)').matches ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.innerWidth < 1024
    );
  });

  // Pinned preview anchor (two-step placement + finger drag + nudge pad)
  const [pinnedAnchor, setPinnedAnchor] = useState<Coord | null>(null);
  const [confirmReady, setConfirmReady] = useState<boolean>(false);
  const isTouchDraggingRef = useRef<boolean>(false);
  const lastPointerTypeRef = useRef<string>(requireConfirm ? 'touch' : 'mouse');

  const [containerWidth, setContainerWidth] = useState<number>(680);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const { showTooltip, moveTooltip, hideTooltip } = useHoverTooltip();

  // Clear preview whenever selected tile changes or interactive mode ends
  useEffect(() => {
    setPinnedAnchor(null);
    setHoverCell(null);
    setConfirmReady(false);
  }, [selectedTile?.instanceId, isInteractive, expansionMode]);

  // 450ms anti-misclick guard whenever preview locks or moves
  useEffect(() => {
    if (!pinnedAnchor) {
      setConfirmReady(false);
      return;
    }
    setConfirmReady(false);
    const timer = window.setTimeout(() => setConfirmReady(true), 450);
    return () => window.clearTimeout(timer);
  }, [pinnedAnchor?.[0], pinnedAnchor?.[1]]);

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
    () => (expansionMode && isInteractive ? getValidExpansionSlots(player, maxBoards) : []),
    [expansionMode, isInteractive, player, maxBoards]
  );

  const isPickingMonorailTower = isInteractive && monorailEligibleCells.length > 0;

  const nextMonorailTargets = useMemo(
    () =>
      extensionEnabled
        ? getNextMonorailTargetCells(player, remainingMonorailCars)
        : [],
    [extensionEnabled, player, remainingMonorailCars]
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

  // Dynamically scale cellSize:
  // - When zoomedOut is ON, fit ALL boards & expansion slots cleanly inside containerWidth
  // - Even when zoomedOut is OFF, auto-fit narrow screens (iPhone/iPad portrait) so boards never clip
  const effectiveCellSize = useMemo(() => {
    const maxFitByWidth = Math.floor((containerWidth - 12) / Math.max(1, totalCols));
    if (zoomedOut) {
      const maxFitByHeight = Math.floor(420 / Math.max(1, totalRows));
      return Math.max(20, Math.min(34, maxFitByWidth, maxFitByHeight));
    }
    const baseSize =
      colsBoards >= 4
        ? Math.min(cellSize, 36)
        : colsBoards === 3
          ? Math.min(cellSize, 42)
          : rowsBoards >= 3
            ? Math.min(cellSize, 44)
            : cellSize;
    return Math.max(26, Math.min(baseSize, maxFitByWidth));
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

  // Compute anchor: touch pinnedAnchor takes precedence, otherwise mouse hoverCell
  const previewAnchor: Coord | null = useMemo(() => {
    if (!selectedTile || !isInteractive || expansionMode) return null;
    if (pinnedAnchor) return pinnedAnchor;
    if (!hoverCell) return null;
    const { width, height } = getBoundingBox(transformedCells);
    const offsetX = Math.floor((width - 1) / 2);
    const offsetY = Math.floor((height - 1) / 2);
    return [hoverCell[0] - offsetX, hoverCell[1] - offsetY];
  }, [pinnedAnchor, hoverCell, selectedTile, isInteractive, expansionMode, transformedCells]);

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
    if (requireConfirm) {
      setPinnedAnchor([ax, ay]);
      return;
    }
    const check = validatePlacement(player, transformedCells, ax, ay);
    if (check.valid) {
      onPlaceTile(ax, ay);
      setHoverCell(null);
    }
  };

  const getAnchorForClientXY = (
    clientX: number,
    clientY: number,
    liftForFinger = false
  ): Coord | null => {
    // Lift touch target slightly upward so fingertip does not hide the tile on iPhone/iPad
    const adjustedY = liftForFinger ? clientY - effectiveCellSize * 0.55 : clientY;
    const cell = getCellFromClientXY(clientX, adjustedY) ?? getCellFromClientXY(clientX, clientY);
    if (!cell) return null;
    const { width, height } = getBoundingBox(transformedCells);
    return [cell[0] - Math.floor((width - 1) / 2), cell[1] - Math.floor((height - 1) / 2)];
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    lastPointerTypeRef.current = e.pointerType;
    if (e.pointerType !== 'mouse' && !requireConfirm) {
      // Auto-enable confirm mode the moment any touch/pen input is detected
      setRequireConfirm(true);
    }
    if (!requireConfirm && e.pointerType === 'mouse') return;
    if (!isInteractive || !selectedTile || expansionMode) return;

    const anchor = getAnchorForClientXY(e.clientX, e.clientY, false);
    if (!anchor) return;

    // NEVER auto-place on board tap/drag when in confirm mode!
    // Player MUST explicitly press the green "確認放置" button below the board.
    isTouchDraggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }
    setPinnedAnchor(anchor);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isTouchDraggingRef.current) return;
    if (!isInteractive || !selectedTile || expansionMode) return;
    const anchor = getAnchorForClientXY(e.clientX, e.clientY, e.pointerType !== 'mouse');
    if (anchor && (!pinnedAnchor || anchor[0] !== pinnedAnchor[0] || anchor[1] !== pinnedAnchor[1])) {
      setPinnedAnchor(anchor);
    }
  };

  const handlePointerUp = () => {
    isTouchDraggingRef.current = false;
  };

  const handleBoardClick = (e: React.MouseEvent) => {
    if (!isInteractive || !selectedTile || expansionMode) return;
    const anchor = getAnchorForClientXY(e.clientX, e.clientY, false);
    if (!anchor) return;

    // On phones, iPads, or whenever confirm mode is active: NEVER place on board click!
    if (requireConfirm || lastPointerTypeRef.current !== 'mouse') {
      setPinnedAnchor(anchor);
      return;
    }

    const check = validatePlacement(player, transformedCells, anchor[0], anchor[1]);
    if (check.valid) {
      onPlaceTile(anchor[0], anchor[1]);
      setHoverCell(null);
    }
  };

  const nudgePinned = (dx: number, dy: number) => {
    if (!pinnedAnchor) return;
    setPinnedAnchor([pinnedAnchor[0] + dx, pinnedAnchor[1] + dy]);
  };

  const confirmPinnedPlacement = () => {
    if (!pinnedAnchor || !validation?.valid) return;
    onPlaceTile(pinnedAnchor[0], pinnedAnchor[1]);
    setPinnedAnchor(null);
  };

  return (
    <div ref={wrapperRef} className="w-full flex flex-col items-center">
      {/* Hover Feedback & Confirm Mode Toggle Banner */}
      <div className="mb-2 min-h-[28px] w-full flex items-center justify-between gap-2 flex-wrap">
        <div className="flex-1 flex items-center justify-center">
        {isPickingMonorailTower ? (
          <div className="px-3 py-1 rounded-full bg-orange-100 border border-orange-400 text-orange-950 text-xs font-bold flex items-center gap-2 flex-wrap justify-center">
            <span>
              🗼 請點選剛放置的綠色設施上閃爍的格子來架設單軌支柱塔（標有 🚝 的格子可立即連通高空單軌列車！）
            </span>
            {onSelectMonorailTower && (
              <button
                type="button"
                onClick={() => onSelectMonorailTower(null)}
                className="px-2 py-0.5 rounded-lg bg-white hover:bg-stone-100 text-stone-700 border border-stone-300 text-[11px] font-extrabold cursor-pointer"
              >
                略過不立塔
              </button>
            )}
          </div>
        ) : expansionMode && isInteractive ? (
          <div className="px-3 py-1 rounded-full bg-amber-100 border border-amber-400 text-amber-900 text-xs font-bold flex items-center gap-1.5 animate-pulse">
            <span>🗺️</span>
            <span>請點擊下方虛線空格，可自由向上及左右擴建新 4×4 土地（最多 {maxBoards} 塊，不可往入口下方延伸）</span>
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
          <div className="text-xs text-amber-900/75 font-medium text-center">
            <span className="hidden sm:inline">
              移動游標預覽點擊放置（<kbd className="px-1.5 py-0.5 bg-amber-100 rounded border border-amber-300 font-bold">R</kbd> 旋轉、<kbd className="px-1.5 py-0.5 bg-amber-100 rounded border border-amber-300 font-bold">F</kbd> 翻轉）
            </span>
            <span className="sm:hidden">
              👆 點擊或滑動棋盤預覽位置，微調後按「確認放置」
            </span>
          </div>
        ) : (
          <div className="text-xs text-stone-500">
            {player.boards.length}/{maxBoards} 塊土地 · 已放置 {player.placedTiles.length} 座設施
          </div>
        )}
        </div>
        {isInteractive && !expansionMode && (
          <button
            type="button"
            onClick={() => {
              setRequireConfirm((v) => !v);
              setPinnedAnchor(null);
            }}
            className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-extrabold border transition-colors cursor-pointer ${
              requireConfirm
                ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                : 'bg-stone-100 text-stone-600 border-stone-300'
            }`}
            title="開啟時：點擊棋盤只會預覽，必須按「確認放置」按鈕才真正放下"
          >
            {requireConfirm ? '🛡️ 確認才放：開' : '🖱️ 點擊即放'}
          </button>
        )}
      </div>

      {/* Main Park Canvas */}
      <div
        ref={gridRef}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseLeave={() => setHoverCell(null)}
        onClick={handleBoardClick}
        style={{
          width: totalCols * effectiveCellSize,
          height: totalRows * effectiveCellSize,
          touchAction: isInteractive && selectedTile && !expansionMode ? 'none' : 'manipulation',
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
                            onMouseEnter={(e) => {
                              if (isInteractive && selectedTile && !expansionMode) {
                                setHoverCell([gx, gy]);
                              }
                              if (icon) {
                                if (icon === 'pit' && board.statuePoints !== null) {
                                  showTooltip({ kind: 'statue', points: board.statuePoints }, e);
                                } else {
                                  showTooltip({ kind: 'icon', icon }, e);
                                }
                              }
                            }}
                            onMouseMove={(e) => {
                              if (icon) moveTooltip(e);
                            }}
                            onMouseLeave={() => {
                              if (icon) hideTooltip();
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

        {/* 2b. Extension Pack: Elevated Monorail Towers & Cars Overlay */}
        {(player.monorailTowers.length > 0 || player.monorailCars.length > 0) && (
          <svg
            width={totalCols * effectiveCellSize}
            height={totalRows * effectiveCellSize}
            className="absolute inset-0 pointer-events-none z-20 overflow-visible"
          >
            {/* Elevated Monorail Tracks & Cars */}
            {player.monorailCars.map((car) => {
              const x1 = (car.from[0] - originGx + 0.5) * effectiveCellSize;
              const y1 = (car.from[1] - originGy + 0.5) * effectiveCellSize;
              const x2 = (car.to[0] - originGx + 0.5) * effectiveCellSize;
              const y2 = (car.to[1] - originGy + 0.5) * effectiveCellSize;
              const mx = (x1 + x2) / 2;
              const my = (y1 + y2) / 2;
              return (
                <g key={car.id}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#7C2D12"
                    strokeWidth={Math.max(5, effectiveCellSize * 0.14)}
                    strokeLinecap="round"
                    opacity="0.75"
                  />
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#FB923C"
                    strokeWidth={Math.max(3, effectiveCellSize * 0.08)}
                    strokeDasharray="6 4"
                    strokeLinecap="round"
                  />
                  <rect
                    x={mx - 15}
                    y={my - 10}
                    width={30}
                    height={20}
                    rx={7}
                    fill="#EA580C"
                    stroke="#FEF08A"
                    strokeWidth="1.8"
                  />
                  <text
                    x={mx}
                    y={my + 4}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="900"
                    fill="#FFFFFF"
                    fontFamily="Fredoka, sans-serif"
                  >
                    🚝{car.points}
                  </text>
                </g>
              );
            })}

            {/* Monorail Towers (highlight latest/head tower with golden ring) */}
            {player.monorailTowers.map(([tx, ty], idx) => {
              const cx = (tx - originGx + 0.5) * effectiveCellSize;
              const cy = (ty - originGy + 0.5) * effectiveCellSize;
              const isHead = idx === player.monorailTowers.length - 1;
              return (
                <g key={`tower-${idx}`} transform={`translate(${cx}, ${cy})`}>
                  {isHead && (
                    <circle
                      r={Math.max(11, effectiveCellSize * 0.28)}
                      fill="none"
                      stroke="#FACC15"
                      strokeWidth="2.2"
                      strokeDasharray="3 2"
                    />
                  )}
                  <circle
                    r={Math.max(7, effectiveCellSize * 0.19)}
                    fill="#FFF7ED"
                    stroke="#EA580C"
                    strokeWidth="2"
                  />
                  <circle r={Math.max(3, effectiveCellSize * 0.08)} fill="#EA580C" />
                </g>
              );
            })}

            {/* Subtle target guide rings showing valid next 3-step monorail extension cells */}
            {isInteractive &&
              !isPickingMonorailTower &&
              nextMonorailTargets.map(([gx, gy], idx) => {
                const cx = (gx - originGx + 0.5) * effectiveCellSize;
                const cy = (gy - originGy + 0.5) * effectiveCellSize;
                return (
                  <g key={`mono-target-${idx}`} transform={`translate(${cx}, ${cy})`} opacity="0.72">
                    <circle
                      r={Math.max(9, effectiveCellSize * 0.26)}
                      fill="#FFF7ED"
                      fillOpacity="0.45"
                      stroke="#F97316"
                      strokeWidth="1.6"
                      strokeDasharray="3 2"
                    />
                    <text
                      x={0}
                      y={3.5}
                      textAnchor="middle"
                      fontSize={Math.max(9, effectiveCellSize * 0.22)}
                      fontWeight="900"
                      fill="#C2410C"
                    >
                      🚝
                    </text>
                  </g>
                );
              })}
          </svg>
        )}

        {/* 2c. Interactive Monorail Tower Picker Buttons on Newly Placed Green Tile */}
        {isPickingMonorailTower &&
          onSelectMonorailTower &&
          monorailEligibleCells.map(([gx, gy], idx) => {
            const left = (gx - originGx) * effectiveCellSize + 3;
            const top = (gy - originGy) * effectiveCellSize + 3;
            const size = effectiveCellSize - 6;
            const willBridge =
              getBridgeableTowersFrom(player, gx, gy, remainingMonorailCars).length > 0;
            return (
              <button
                key={`pick-tower-${idx}`}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectMonorailTower([gx, gy]);
                }}
                style={{ left, top, width: size, height: size }}
                className="absolute z-40 rounded-xl bg-orange-500/90 hover:bg-orange-600 active:scale-95 text-white border-2 border-yellow-200 shadow-lg flex flex-col items-center justify-center animate-pulse-ring cursor-pointer"
                title={willBridge ? '點此立塔並連通高空單軌列車！' : '點此架設單軌支柱塔'}
              >
                <span className="text-sm leading-none">{willBridge ? '🚝' : '🗼'}</span>
                <span className="text-[9px] font-black leading-tight mt-0.5">
                  {willBridge ? '連軌' : '立塔'}
                </span>
              </button>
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

      {/* Touch Precision Dock (iPhone / iPad friendly 2-step placement & 1-cell nudge controls) */}
      {isInteractive && selectedTile && !expansionMode && pinnedAnchor && (
        <div className="mt-5 w-full max-w-md bg-[#FFF9EB] border-2 border-amber-400 rounded-2xl p-2.5 shadow-md flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            {/* 4-Way 1-Cell Nudge Pad */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => nudgePinned(-1, 0)}
                className="w-10 h-10 rounded-xl bg-white hover:bg-amber-100 active:scale-95 border border-amber-300 flex items-center justify-center text-amber-900 shadow-2xs cursor-pointer"
                aria-label="往左移一格"
              >
                <ArrowLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => nudgePinned(0, -1)}
                className="w-10 h-10 rounded-xl bg-white hover:bg-amber-100 active:scale-95 border border-amber-300 flex items-center justify-center text-amber-900 shadow-2xs cursor-pointer"
                aria-label="往上移一格"
              >
                <ArrowUp size={18} />
              </button>
              <button
                type="button"
                onClick={() => nudgePinned(0, 1)}
                className="w-10 h-10 rounded-xl bg-white hover:bg-amber-100 active:scale-95 border border-amber-300 flex items-center justify-center text-amber-900 shadow-2xs cursor-pointer"
                aria-label="往下移一格"
              >
                <ArrowDown size={18} />
              </button>
              <button
                type="button"
                onClick={() => nudgePinned(1, 0)}
                className="w-10 h-10 rounded-xl bg-white hover:bg-amber-100 active:scale-95 border border-amber-300 flex items-center justify-center text-amber-900 shadow-2xs cursor-pointer"
                aria-label="往右移一格"
              >
                <ArrowRight size={18} />
              </button>
            </div>

            {/* Quick Rotate / Flip right on the preview */}
            <div className="flex items-center gap-1">
              {onRotateTile && (
                <button
                  type="button"
                  onClick={onRotateTile}
                  className="h-10 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 active:scale-95 border border-amber-300 text-amber-950 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCw size={15} />
                  <span>旋轉</span>
                </button>
              )}
              {onFlipTileX && (
                <button
                  type="button"
                  onClick={onFlipTileX}
                  className="h-10 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 active:scale-95 border border-amber-300 text-amber-950 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  <FlipHorizontal2 size={15} />
                  <span>翻轉</span>
                </button>
              )}
            </div>
          </div>

          {/* Big Confirm / Cancel Row */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!validation?.valid || !confirmReady}
              onClick={confirmPinnedPlacement}
              className="flex-1 h-11 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-stone-300 disabled:text-stone-500 active:scale-[0.99] text-white font-black text-sm shadow flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Check size={18} />
              <span>
                {!validation?.valid
                  ? '此位置無法放置（請微調或旋轉）'
                  : !confirmReady
                    ? '鎖定位置中...'
                    : `確認放置【${TILE_MAP[selectedTile.defId].name}】`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPinnedAnchor(null)}
              className="h-11 px-3.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
              aria-label="取消預覽"
            >
              <X size={16} />
              <span>取消</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

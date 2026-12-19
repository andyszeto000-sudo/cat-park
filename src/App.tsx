import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RotateCw,
  FlipHorizontal2,
  FlipVertical2,
  SkipForward,
  RefreshCw,
  Home,
  Copy,
  Check,
  LogOut,
  ZoomOut,
  ZoomIn,
  BookOpen,
} from 'lucide-react';
import {
  chooseAIBigCatExchange,
  chooseAIExpansion,
  chooseAIMonorailTower,
  chooseAIPlacement,
  chooseAITileReward,
} from './game/ai';
import { CAT_FAMILIES, ICON_META, TILE_MAP } from './game/catalog';
import {
  applyClaimExpansion,
  applyClaimTileReward,
  applyExchangeBigCat,
  applyPassTurn,
  applyPlaceMonorailTower,
  applyPlaceTile,
  calculateScore,
  createInitialGameState,
  hasAnyLegalMove,
} from './game/engine';
import { transformCells } from './game/geometry';
import { Coord, GameState, PlayerConfig } from './game/types';
import { RoomSnapshot, socketClient } from './multiplayer/socketAdapter';
import { BigCatExchangeModal } from './components/BigCatExchangeModal';
import { TileArtSVG } from './components/CatIllustrations';
import { GameOverModal } from './components/GameOverModal';
import { HoverTooltipProvider, useHoverTooltip } from './components/HoverInfoTooltip';
import { OnlineRoomLobby } from './components/OnlineRoomLobby';
import { ParkBoard } from './components/ParkBoard';
import { RulebookModal } from './components/RulebookModal';
import { SetupScreen } from './components/SetupScreen';
import { SupplyBoard } from './components/SupplyBoard';

function CatParkApp() {
  const { showTooltip, moveTooltip, hideTooltip } = useHoverTooltip();
  const [showRulebook, setShowRulebook] = useState<boolean>(false);
  const [lastConfigs, setLastConfigs] = useState<PlayerConfig[] | null>(null);
  const [lastAchievementsEnabled, setLastAchievementsEnabled] = useState<boolean>(true);
  const [lastExtensionEnabled, setLastExtensionEnabled] = useState<boolean>(false);
  const [localGameState, setLocalGameState] = useState<GameState | null>(null);

  // Online multiplayer room state
  const [onlineRoom, setOnlineRoom] = useState<RoomSnapshot | null>(null);
  const [myOnlinePlayerId, setMyOnlinePlayerId] = useState<string | null>(null);
  const [copiedRoomLink, setCopiedRoomLink] = useState<boolean>(false);

  // Viewing tab (allows switching between own park and AI/opponent parks)
  const [viewedPlayerIndex, setViewedPlayerIndex] = useState<number>(0);

  // Selected tile in hand & transform state
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [rotation, setRotation] = useState<number>(0);
  const [flippedX, setFlippedX] = useState<boolean>(false);
  const [flippedY, setFlippedY] = useState<boolean>(false);

  // Selected expansion pile (0 or 1) when resolving construction_fence reward
  const [selectedExpansionPile, setSelectedExpansionPile] = useState<0 | 1>(0);

  // Zoom Out / Overview toggle to see all boards & expansion slots at once
  const [isZoomedOut, setIsZoomedOut] = useState<boolean>(false);

  // Allow dismissing GameOverModal to admire finished parks before restarting
  const [showGameOverModal, setShowGameOverModal] = useState<boolean>(true);

  // Big Cat discard-exchange modal target (lets player choose WHICH green & house tiles to trade!)
  const [pendingBigCatExchangeId, setPendingBigCatExchangeId] = useState<string | null>(null);

  // Subscribe to live online room updates
  useEffect(() => {
    const unsub = socketClient.onRoomUpdate((snapshot) => {
      setOnlineRoom(snapshot);
    });
    return unsub;
  }, []);

  const isOnlineMode = Boolean(onlineRoom);
  const gameState: GameState | null = isOnlineMode
    ? onlineRoom?.status === 'playing'
      ? onlineRoom.gameState
      : null
    : localGameState;

  const handleStartLocalGame = (
    configs: PlayerConfig[],
    achievementsEnabled = true,
    extensionEnabled = false
  ) => {
    setLastConfigs(configs);
    setLastAchievementsEnabled(achievementsEnabled);
    setLastExtensionEnabled(extensionEnabled);
    const initial = createInitialGameState(configs, { achievementsEnabled, extensionEnabled });
    setLocalGameState(initial);
    setViewedPlayerIndex(0);
    setSelectedTileId(initial.players[0].hand[0]?.instanceId ?? null);
    setRotation(0);
    setFlippedX(false);
    setFlippedY(false);
  };

  const handleCreateOnlineRoom = async (opts: {
    playerName: string;
    maxPlayers: 2 | 3 | 4;
    achievementsEnabled: boolean;
    extensionEnabled: boolean;
  }) => {
    const { room, playerId } = await socketClient.createRoom(opts);
    setOnlineRoom(room);
    setMyOnlinePlayerId(playerId);
    setLocalGameState(null);
  };

  const handleJoinOnlineRoom = async (opts: { roomId: string; playerName: string }) => {
    const { room, playerId } = await socketClient.joinRoom(opts);
    setOnlineRoom(room);
    setMyOnlinePlayerId(playerId);
    setLocalGameState(null);
  };

  const handleLeaveOnlineRoom = () => {
    socketClient.leaveRoom();
    setOnlineRoom(null);
    setMyOnlinePlayerId(null);
    setSelectedTileId(null);
  };

  const currentPlayer = gameState ? gameState.players[gameState.currentPlayerIndex] : null;
  const viewedPlayer = gameState ? gameState.players[viewedPlayerIndex] ?? gameState.players[0] : null;
  const isHumanTurn = Boolean(
    gameState &&
      gameState.phase === 'playing' &&
      currentPlayer &&
      !currentPlayer.isAI &&
      (!isOnlineMode || currentPlayer.id === myOnlinePlayerId)
  );
  const activeReward = gameState?.pendingRewards[0] ?? null;

  // Automatically open GameOverModal when a match transitions into 'finished'
  useEffect(() => {
    if (gameState?.phase === 'finished') {
      setShowGameOverModal(true);
    }
  }, [gameState?.phase]);

  // Auto-switch view to own park when your turn begins
  useEffect(() => {
    if (!gameState || gameState.phase !== 'playing') return;
    const active = gameState.players[gameState.currentPlayerIndex];
    const isMyTurn = !active.isAI && (!isOnlineMode || active.id === myOnlinePlayerId);
    if (isMyTurn) {
      setViewedPlayerIndex(gameState.currentPlayerIndex);
      if (
        gameState.pendingRewards.length === 0 &&
        active.hand.length > 0 &&
        !active.hand.some((t) => t.instanceId === selectedTileId)
      ) {
        setSelectedTileId(active.hand[0].instanceId);
        setRotation(0);
        setFlippedX(false);
        setFlippedY(false);
      }
    } else if (isOnlineMode && myOnlinePlayerId && gameState.turnNumber === 1 && gameState.logs.length <= 1) {
      const myIdx = gameState.players.findIndex((p) => p.id === myOnlinePlayerId);
      if (myIdx !== -1) setViewedPlayerIndex(myIdx);
    }
  }, [
    gameState?.currentPlayerIndex,
    gameState?.pendingRewards.length,
    gameState?.phase,
    isOnlineMode,
    myOnlinePlayerId,
  ]);

  // Auto-select available expansion pile if the currently selected pile is empty
  useEffect(() => {
    if (!gameState) return;
    if (
      gameState.supply.expansionPiles[selectedExpansionPile].length === 0 &&
      gameState.supply.expansionPiles[selectedExpansionPile === 0 ? 1 : 0].length > 0
    ) {
      setSelectedExpansionPile(selectedExpansionPile === 0 ? 1 : 0);
    }
  }, [gameState?.supply.expansionPiles, selectedExpansionPile]);

  // Keyboard shortcuts: R = rotate 90°, F = flip horizontally, Shift+F = flip vertically, Esc = deselect
  const handleRotate = useCallback(() => {
    setRotation((r) => (r + 1) % 4);
  }, []);

  const handleFlipX = useCallback(() => {
    setFlippedX((f) => !f);
  }, []);

  const handleFlipY = useCallback(() => {
    setFlippedY((f) => !f);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRotate();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        if (e.shiftKey) handleFlipY();
        else handleFlipX();
      } else if (e.key === 'Escape') {
        setSelectedTileId(null);
      } else if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        setIsZoomedOut((z) => !z);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRotate, handleFlipX, handleFlipY]);

  // Automated AI Turn Runner (Local mode only; in Online mode the authoritative server runs AI turns)
  useEffect(() => {
    if (isOnlineMode) return;
    if (!localGameState || localGameState.phase !== 'playing') return;
    const active = localGameState.players[localGameState.currentPlayerIndex];
    if (!active.isAI) return;

    const timer = window.setTimeout(() => {
      setLocalGameState((prev) => {
        if (!prev || prev.phase !== 'playing') return prev;
        const p = prev.players[prev.currentPlayerIndex];
        if (!p.isAI) return prev;

        // 1. Resolve pending rewards first
        if (prev.pendingRewards.length > 0) {
          const rew = prev.pendingRewards[0];
          if (rew.type === 'expansion') {
            const expChoice = chooseAIExpansion(prev);
            if (expChoice) {
              return applyClaimExpansion(prev, expChoice.pileIndex, expChoice.bx, expChoice.by);
            }
          } else if (rew.type === 'monorail_tower') {
            const cell = chooseAIMonorailTower(prev, rew.eligibleCells);
            return applyPlaceMonorailTower(prev, cell);
          } else {
            const defId = chooseAITileReward(prev, rew.maxTier);
            if (defId) {
              return applyClaimTileReward(prev, defId);
            }
          }
          return prev;
        }

        // 2. Extension Pack: AI may exchange 1 Green + 1 House for a Big Cat before placing
        let working = prev;
        const exchange = chooseAIBigCatExchange(working);
        if (exchange) {
          working = applyExchangeBigCat(
            working,
            exchange.bigCatDefId,
            exchange.greenInstanceId,
            exchange.houseInstanceId
          );
        }

        // 3. Place best tile or pass
        const move = chooseAIPlacement(working);
        if (move) {
          return applyPlaceTile(
            working,
            move.instanceId,
            move.cells,
            move.anchorX,
            move.anchorY,
            move.rotation,
            move.flippedX,
            move.flippedY
          );
        }
        return applyPassTurn(working, 'green_catgrass');
      });
    }, 620);

    return () => window.clearTimeout(timer);
  }, [localGameState, isOnlineMode]);

  const selectedTile = useMemo(() => {
    if (!currentPlayer || !isHumanTurn || activeReward) return null;
    return currentPlayer.hand.find((t) => t.instanceId === selectedTileId) ?? null;
  }, [currentPlayer, isHumanTurn, activeReward, selectedTileId]);

  const transformedCells = useMemo(() => {
    if (!selectedTile) return [];
    const def = TILE_MAP[selectedTile.defId];
    return transformCells(def.cells, rotation, flippedX, flippedY);
  }, [selectedTile, rotation, flippedX, flippedY]);

  const humanCanMove = useMemo(() => {
    if (!currentPlayer || !isHumanTurn || activeReward) return true;
    return hasAnyLegalMove(currentPlayer);
  }, [currentPlayer, isHumanTurn, activeReward]);

  // Render Online Waiting Lobby if in an online room before game starts
  if (onlineRoom && onlineRoom.status === 'lobby') {
    return (
      <OnlineRoomLobby
        room={onlineRoom}
        myClientId={socketClient.clientId}
        onAddAI={() => socketClient.addAI()}
        onRemoveSeat={(seatId) => socketClient.removeSeat(seatId)}
        onToggleAchievements={(enabled) => socketClient.toggleAchievements(enabled)}
        onToggleExtension={(enabled) => socketClient.toggleExtension(enabled)}
        onStartGame={() => socketClient.startGame()}
        onLeaveRoom={handleLeaveOnlineRoom}
      />
    );
  }

  if (!gameState || !currentPlayer || !viewedPlayer) {
    return (
      <>
        <SetupScreen
          onStartGame={handleStartLocalGame}
          onCreateOnlineRoom={handleCreateOnlineRoom}
          onJoinOnlineRoom={handleJoinOnlineRoom}
          onOpenRulebook={() => setShowRulebook(true)}
        />
        {showRulebook && <RulebookModal onClose={() => setShowRulebook(false)} />}
      </>
    );
  }

  const isViewingActiveHuman =
    isHumanTurn && viewedPlayerIndex === gameState.currentPlayerIndex;

  const handlePlaceTile = (anchorX: number, anchorY: number) => {
    if (!selectedTile) return;
    if (isOnlineMode) {
      socketClient.sendAction({
        type: 'PLACE_TILE',
        playerId: currentPlayer.id,
        instanceId: selectedTile.instanceId,
        cells: transformedCells,
        anchorX,
        anchorY,
        rotation,
        flippedX,
        flippedY,
      });
    } else {
      setLocalGameState((prev) =>
        prev
          ? applyPlaceTile(
              prev,
              selectedTile.instanceId,
              transformedCells,
              anchorX,
              anchorY,
              rotation,
              flippedX,
              flippedY
            )
          : prev
      );
    }
    setSelectedTileId(null);
    setRotation(0);
    setFlippedX(false);
    setFlippedY(false);
  };

  const handleClaimTile = (defId: string) => {
    if (isOnlineMode) {
      socketClient.sendAction({
        type: 'CLAIM_TILE_REWARD',
        playerId: currentPlayer.id,
        defId,
      });
    } else {
      setLocalGameState((prev) => (prev ? applyClaimTileReward(prev, defId) : prev));
    }
  };

  const handleSelectExpansionSlot = (bx: number, by: number) => {
    if (isOnlineMode) {
      socketClient.sendAction({
        type: 'CLAIM_EXPANSION',
        playerId: currentPlayer.id,
        pileIndex: selectedExpansionPile,
        bx,
        by,
      });
    } else {
      setLocalGameState((prev) =>
        prev ? applyClaimExpansion(prev, selectedExpansionPile, bx, by) : prev
      );
    }
  };

  const handleSelectMonorailTower = (cell: Coord | null) => {
    if (isOnlineMode) {
      socketClient.sendAction({
        type: 'PLACE_MONORAIL_TOWER',
        playerId: currentPlayer.id,
        cell,
      });
    } else {
      setLocalGameState((prev) => (prev ? applyPlaceMonorailTower(prev, cell) : prev));
    }
  };

  const handlePass = () => {
    if (isOnlineMode) {
      socketClient.sendAction({
        type: 'PASS_TURN',
        playerId: currentPlayer.id,
        greenDefId: 'green_catgrass',
      });
    } else {
      setLocalGameState((prev) => (prev ? applyPassTurn(prev, 'green_catgrass') : prev));
    }
  };

  // Extension Pack: Check if current human can exchange 1 Green + 1 House for a 7-cell Big Cat
  const canExchangeBigCat = Boolean(
    isHumanTurn &&
      gameState.extensionEnabled &&
      gameState.pendingRewards.length === 0 &&
      currentPlayer.hand.some((t) => TILE_MAP[t.defId].category === 'green') &&
      currentPlayer.hand.some((t) => TILE_MAP[t.defId].category === 'house')
  );

  const handleExchangeBigCat = (bigCatDefId: string) => {
    if (!canExchangeBigCat) return;
    setPendingBigCatExchangeId(bigCatDefId);
  };

  const handleConfirmExchangeBigCat = (
    bigCatDefId: string,
    greenInstanceId: string,
    houseInstanceId: string
  ) => {
    setPendingBigCatExchangeId(null);
    if (isOnlineMode) {
      socketClient.sendAction({
        type: 'EXCHANGE_BIG_CAT',
        playerId: currentPlayer.id,
        bigCatDefId,
        greenInstanceId,
        houseInstanceId,
      });
    } else {
      setLocalGameState((prev) =>
        prev
          ? applyExchangeBigCat(prev, bigCatDefId, greenInstanceId, houseInstanceId)
          : prev
      );
    }
  };

  const handleCopyOnlineLink = async () => {
    if (!onlineRoom) return;
    const url = `${window.location.origin}/?room=${onlineRoom.roomId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedRoomLink(true);
      setTimeout(() => setCopiedRoomLink(false), 1800);
    } catch {
      window.prompt('複製房間邀請連結：', url);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation & Live Scoreboard Bar */}
      <header className="sticky top-0 z-40 bg-[#FFFBF2]/95 backdrop-blur-md border-b-2 border-[#E6D3B1] px-4 py-2.5 shadow-xs">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3 flex-wrap">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🐾</span>
            <div>
              <div className="text-base font-black text-[#3E2718] leading-none">
                貓貓公園 <span className="text-amber-600 text-xs font-extrabold">Cat Park</span>
              </div>
              <div className="text-[11px] text-[#7C5D41] mt-0.5">
                第 {gameState.turnNumber} 回合 ·{' '}
                {gameState.endgameTriggeredBy !== null ? (
                  <span className="text-rose-600 font-bold">
                    最終輪（剩 {gameState.remainingFinalTurns} 位園長）
                  </span>
                ) : (
                  <span>
                    輪到 <strong className="text-amber-800">{currentPlayer.name}</strong>
                    {currentPlayer.isAI ? '（思考中...）' : ''}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Player Tabs (Switch to inspect any opponent / AI park!) */}
          <div className="flex items-center gap-2 flex-wrap">
            {gameState.players.map((p, idx) => {
              const sc = calculateScore(p);
              const isCurrent = idx === gameState.currentPlayerIndex && gameState.phase === 'playing';
              const isViewed = idx === viewedPlayerIndex;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setViewedPlayerIndex(idx)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    isViewed
                      ? 'bg-amber-100 border-amber-500 shadow-xs'
                      : 'bg-white border-[#E6D3B1] hover:bg-amber-50/60'
                  }`}
                >
                  <div
                    style={{ backgroundColor: p.avatarColor }}
                    className={`w-7 h-7 rounded-full text-white flex items-center justify-center text-sm shrink-0 ${
                      isCurrent ? 'ring-2 ring-offset-1 ring-amber-500' : ''
                    }`}
                  >
                    {p.catEmoji}
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-[#3E2E23] flex items-center gap-1">
                      <span>{p.name}</span>
                      {isCurrent && (
                        <span className="text-[9px] px-1.5 py-0.2 bg-amber-500 text-white rounded-full">
                          行動中
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-stone-500">
                      <strong className="text-amber-800">{sc.total} 分</strong> · 土地{' '}
                      {p.boards.length}/{gameState.maxBoardsPerPlayer} · 手牌 {p.hand.length}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Utility Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowRulebook(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border border-emerald-300 text-xs font-extrabold transition-colors cursor-pointer"
              title="開啟詳細遊戲說明書"
            >
              <BookOpen size={15} />
              <span>說明書</span>
            </button>
            {onlineRoom ? (
              <>
                <button
                  type="button"
                  onClick={handleCopyOnlineLink}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-extrabold cursor-pointer"
                  title="複製房間邀請連結"
                >
                  {copiedRoomLink ? <Check size={14} /> : <Copy size={14} />}
                  <span>房號 {onlineRoom.roomId}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLeaveOnlineRoom}
                  className="p-2 rounded-xl bg-stone-100 hover:bg-rose-100 text-stone-700 hover:text-rose-700 transition-colors cursor-pointer"
                  title="離開線上房間"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() =>
                    lastConfigs &&
                    handleStartLocalGame(
                      lastConfigs,
                      lastAchievementsEnabled,
                      lastExtensionEnabled
                    )
                  }
                  className="p-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 transition-colors cursor-pointer"
                  title="重新開局"
                >
                  <RefreshCw size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setLocalGameState(null)}
                  className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors cursor-pointer"
                  title="返回大廳設定"
                >
                  <Home size={16} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto p-4 grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left/Center Column: Active Park Board + Player Hand + Controls */}
        <section className="xl:col-span-7 flex flex-col gap-4">
          {/* Post-Game Park Appreciation Banner (when modal is dismissed) */}
          {gameState.phase === 'finished' && !showGameOverModal && (
            <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-2xl px-4 py-3 shadow-md flex items-center justify-between gap-3 flex-wrap">
              <div className="text-sm font-extrabold">
                🏆 遊戲已結束 — 公園鑑賞模式！可點上方玩家分頁與「縮小全覽」欣賞所有完成作品
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowGameOverModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-white text-emerald-800 text-xs font-black shadow-xs cursor-pointer"
                >
                  📊 查看結算排行榜
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onlineRoom) {
                      if (onlineRoom.hostClientId === socketClient.clientId) {
                        socketClient.returnToLobby();
                      } else {
                        handleLeaveOnlineRoom();
                      }
                    } else if (lastConfigs) {
                      handleStartLocalGame(
                        lastConfigs,
                        lastAchievementsEnabled,
                        lastExtensionEnabled
                      );
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-black shadow-xs cursor-pointer"
                >
                  🔄 再玩一局
                </button>
              </div>
            </div>
          )}

          {/* Active Reward Alert Bar (shows ALL pending rewards — claimable in any order!) */}
          {isHumanTurn && gameState.pendingRewards.length > 0 && (
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl px-4 py-3 shadow-md flex items-center justify-between gap-3 flex-wrap">
              <div className="text-sm font-extrabold flex items-center gap-1.5 flex-wrap">
                <span>🎁 待領取獎勵（可自由選擇先後順序）：</span>
                {gameState.pendingRewards.map((r, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-full bg-white/20 border border-white/40 text-xs font-black"
                  >
                    {r.type === 'expansion'
                      ? '🗺️ 土地擴建 (4×4)'
                      : r.type === 'monorail_tower'
                        ? '🗼 選擇綠化格架設單軌塔'
                        : `${ICON_META[r.sourceIcon].name}（${
                            r.maxTier === 'enclosure'
                              ? '可領三級以下'
                              : r.maxTier === 'house'
                                ? '可領二級以下'
                                : '一級綠化'
                          }）`}
                  </span>
                ))}
              </div>
              {viewedPlayerIndex !== gameState.currentPlayerIndex && (
                <button
                  type="button"
                  onClick={() => setViewedPlayerIndex(gameState.currentPlayerIndex)}
                  className="px-3 py-1 rounded-lg bg-white text-amber-800 text-xs font-black shrink-0 cursor-pointer"
                >
                  切回我的公園
                </button>
              )}
            </div>
          )}

          {/* Park Board Card */}
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl border-2 border-[#E5D3B3] shadow-sm p-4 sm:p-5 flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-3 pb-2 border-b border-[#F1E6D2]">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-lg">{viewedPlayer.catEmoji}</span>
                <h2 className="text-base font-black text-[#3E2718]">
                  {viewedPlayer.name} 的貓貓公園
                </h2>
                {viewedPlayerIndex !== gameState.currentPlayerIndex && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 font-bold">
                    觀戰模式
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setIsZoomedOut((z) => !z)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                    isZoomedOut
                      ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                      : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300'
                  }`}
                  title="切換全覽縮放（快捷鍵 Z）"
                >
                  {isZoomedOut ? <ZoomIn size={14} /> : <ZoomOut size={14} />}
                  <span>{isZoomedOut ? '恢復放大 (Z)' : '縮小全覽 (Z)'}</span>
                </button>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-[#6B4E37]">
                {(() => {
                  const sc = calculateScore(viewedPlayer);
                  return (
                    <>
                      <span>貓舍 {sc.houses}</span>
                      <span>生態區 {sc.enclosures}</span>
                      {gameState.extensionEnabled && <span>大貓 {sc.bigCats}</span>}
                      {gameState.extensionEnabled && <span>單軌 {sc.monorail}</span>}
                      <span>雕像 {sc.statues}</span>
                      {gameState.achievementsEnabled && <span>成就 {sc.achievements}</span>}
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-black">
                        總分 {sc.total}
                      </span>
                    </>
                  );
                })()}
              </div>
            </div>

            {/* Interactive 4x4 ~ 8x8 Park Grid */}
            <div className="w-full overflow-x-auto py-3 flex justify-center">
              <ParkBoard
                player={viewedPlayer}
                isInteractive={isViewingActiveHuman}
                selectedTile={selectedTile}
                transformedCells={transformedCells}
                rotation={rotation}
                flippedX={flippedX}
                flippedY={flippedY}
                expansionMode={
                  isHumanTurn && gameState.pendingRewards.some((r) => r.type === 'expansion')
                }
                selectedExpansionPile={selectedExpansionPile}
                onPlaceTile={handlePlaceTile}
                onSelectExpansionSlot={handleSelectExpansionSlot}
                onSelectMonorailTower={handleSelectMonorailTower}
                onRotateTile={handleRotate}
                onFlipTileX={handleFlipX}
                cellSize={viewedPlayer.boards.length >= 3 ? 48 : 56}
                zoomedOut={isZoomedOut}
                maxBoards={gameState.maxBoardsPerPlayer}
                extensionEnabled={gameState.extensionEnabled}
                remainingMonorailCars={gameState.supply.monorailCars.length}
                monorailEligibleCells={
                  isViewingActiveHuman
                    ? (gameState.pendingRewards.find((r) => r.type === 'monorail_tower')
                        ?.eligibleCells ?? [])
                    : []
                }
              />
            </div>
          </div>

          {/* Player Hand & Manipulation Bar */}
          <div className="bg-white/95 rounded-2xl border-2 border-[#E5D3B3] shadow-sm p-4">
            <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
              <div className="text-sm font-black text-[#3E2718] flex items-center gap-2">
                <span>🎒</span>
                <span>
                  {viewedPlayer.name} 的個人手牌（{viewedPlayer.hand.length} 張）
                </span>
              </div>

              {/* Rotate / Flip / Pass Controls */}
              {isViewingActiveHuman && !activeReward && (
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    disabled={!selectedTile}
                    onClick={handleRotate}
                    className="inline-flex items-center gap-1 px-3 py-2 sm:py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 active:scale-95 disabled:opacity-40 text-amber-900 text-xs font-bold cursor-pointer"
                    title="旋轉 90° (快捷鍵 R)"
                  >
                    <RotateCw size={15} />
                    <span>旋轉 (R)</span>
                  </button>
                  <button
                    type="button"
                    disabled={!selectedTile}
                    onClick={handleFlipX}
                    className="inline-flex items-center gap-1 px-3 py-2 sm:py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 active:scale-95 disabled:opacity-40 text-amber-900 text-xs font-bold cursor-pointer"
                    title="水平翻轉 (快捷鍵 F)"
                  >
                    <FlipHorizontal2 size={15} />
                    <span>水平翻轉 (F)</span>
                  </button>
                  <button
                    type="button"
                    disabled={!selectedTile}
                    onClick={handleFlipY}
                    className="inline-flex items-center gap-1 px-3 py-2 sm:py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 active:scale-95 disabled:opacity-40 text-amber-900 text-xs font-bold cursor-pointer"
                    title="垂直翻轉 (快捷鍵 Shift+F)"
                  >
                    <FlipVertical2 size={15} />
                    <span>垂直翻轉</span>
                  </button>
                  <button
                    type="button"
                    disabled={humanCanMove}
                    onClick={handlePass}
                    className={`inline-flex items-center gap-1 px-3 py-2 sm:py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                      !humanCanMove
                        ? 'bg-rose-500 hover:bg-rose-600 text-white shadow animate-pulse cursor-pointer'
                        : 'bg-stone-100 text-stone-400 cursor-not-allowed'
                    }`}
                    title={
                      humanCanMove
                        ? '目前仍有可放置的板塊，必須放置 1 張'
                        : '無牌可出！點擊跳過回合並領取 1×1 貓草小花圃'
                    }
                  >
                    <SkipForward size={15} />
                    <span>無牌跳過 (+1×1 綠化)</span>
                  </button>
                </div>
              )}
            </div>

            {viewedPlayer.hand.length === 0 ? (
              <div className="py-6 text-center text-xs text-stone-400 bg-[#FDF9F1] rounded-xl border border-dashed border-[#E2CDA8]">
                目前手牌為空
                {isViewingActiveHuman && !activeReward
                  ? ' — 請點擊上方「無牌跳過」領取 1×1 貓草小花圃！'
                  : ''}
              </div>
            ) : (
              <div className="flex items-stretch gap-2.5 overflow-x-auto pb-1">
                {viewedPlayer.hand.map((tile) => {
                  const def = TILE_MAP[tile.defId];
                  const isSel = isViewingActiveHuman && selectedTile?.instanceId === tile.instanceId;
                  const displayCells = isSel ? transformedCells : def.cells;
                  return (
                    <div
                      key={tile.instanceId}
                      draggable={isViewingActiveHuman && !activeReward}
                      onMouseEnter={(e) =>
                        showTooltip({ kind: 'tile', defId: tile.defId, points: tile.points }, e)
                      }
                      onMouseMove={moveTooltip}
                      onMouseLeave={hideTooltip}
                      onDragStart={(e) => {
                        if (!isViewingActiveHuman || activeReward) return;
                        if (selectedTileId !== tile.instanceId) {
                          setSelectedTileId(tile.instanceId);
                          setRotation(0);
                          setFlippedX(false);
                          setFlippedY(false);
                        }
                        e.dataTransfer.setData('text/plain', tile.instanceId);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onClick={() => {
                        if (!isViewingActiveHuman || activeReward) return;
                        if (selectedTileId === tile.instanceId) {
                          handleRotate();
                        } else {
                          setSelectedTileId(tile.instanceId);
                          setRotation(0);
                          setFlippedX(false);
                          setFlippedY(false);
                        }
                      }}
                      className={`shrink-0 min-w-[116px] rounded-2xl p-2.5 border-2 flex flex-col items-center justify-between gap-1.5 transition-all ${
                        isSel
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 -translate-y-1 shadow-md cursor-grab active:cursor-grabbing'
                          : isViewingActiveHuman && !activeReward
                            ? 'bg-[#FFFDF9] border-[#E5D3B3] hover:border-amber-400 hover:bg-amber-50/40 cursor-pointer'
                            : 'bg-[#FAF7F0] border-[#EAE0CE] opacity-85'
                      }`}
                    >
                      <div className="h-[74px] flex items-center justify-center">
                        <TileArtSVG
                          defId={tile.defId}
                          cells={displayCells}
                          cellSize={22}
                          points={tile.points}
                        />
                      </div>
                      <div className="text-center">
                        <div className="text-[11px] font-extrabold text-[#3E2E23] leading-tight">
                          {def.name}
                        </div>
                        <div className="text-[10px] text-stone-500 flex items-center justify-center gap-1 flex-wrap mt-0.5">
                          {def.family && (
                            <span
                              style={{
                                backgroundColor: CAT_FAMILIES[def.family].lightBg,
                                color: CAT_FAMILIES[def.family].color,
                                borderColor: CAT_FAMILIES[def.family].borderColor,
                              }}
                              className="text-[9px] font-bold px-1 rounded border"
                            >
                              {CAT_FAMILIES[def.family].badgeEmoji} {CAT_FAMILIES[def.family].shortName}
                            </span>
                          )}
                          <span>
                            {def.catBreed} {tile.points > 0 ? `· ${tile.points}分` : '· 0分'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Compact Turn Activity Log */}
          <div className="bg-white/80 rounded-2xl border border-[#E6D3B1] p-3">
            <div className="text-xs font-extrabold text-[#5C3A21] mb-1.5">📜 園區建造紀錄</div>
            <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
              {[...gameState.logs].reverse().map((entry) => (
                <div key={entry.id} className="text-[11px] text-[#5C4532] flex gap-1.5">
                  <span className="text-stone-400 shrink-0">T{entry.turn}</span>
                  <span className="font-bold text-amber-900 shrink-0">{entry.playerName}:</span>
                  <span>{entry.message}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right Column: Full Central Supply Board */}
        <aside className="xl:col-span-5">
          <SupplyBoard
            supply={gameState.supply}
            activeAchievements={gameState.activeAchievements}
            viewedPlayer={viewedPlayer}
            pendingRewards={gameState.pendingRewards}
            isHumanTurn={isHumanTurn}
            extensionEnabled={gameState.extensionEnabled}
            canExchangeBigCat={canExchangeBigCat}
            selectedExpansionPile={selectedExpansionPile}
            onClaimTile={handleClaimTile}
            onExchangeBigCat={handleExchangeBigCat}
            onSelectExpansionPile={setSelectedExpansionPile}
          />
        </aside>
      </main>

      {/* Rulebook Pop-up Modal */}
      {showRulebook && <RulebookModal onClose={() => setShowRulebook(false)} />}

      {/* Big Cat Discard-Exchange Picker Modal */}
      {pendingBigCatExchangeId && canExchangeBigCat && (
        <BigCatExchangeModal
          bigCatDefId={pendingBigCatExchangeId}
          hand={currentPlayer.hand}
          onConfirm={handleConfirmExchangeBigCat}
          onCancel={() => setPendingBigCatExchangeId(null)}
        />
      )}

      {/* Victory & Score Breakdown Modal */}
      {gameState.phase === 'finished' && showGameOverModal && (
        <GameOverModal
          state={gameState}
          onInspectBoard={() => setShowGameOverModal(false)}
          onRestart={() => {
            if (onlineRoom) {
              if (onlineRoom.hostClientId === socketClient.clientId) {
                socketClient.returnToLobby();
              } else {
                handleLeaveOnlineRoom();
              }
            } else if (lastConfigs) {
              handleStartLocalGame(lastConfigs, lastAchievementsEnabled, lastExtensionEnabled);
            }
          }}
          onBackToSetup={() => {
            if (onlineRoom) handleLeaveOnlineRoom();
            else setLocalGameState(null);
          }}
        />
      )}
    </div>
  );
}

export function App() {
  return (
    <HoverTooltipProvider>
      <CatParkApp />
    </HoverTooltipProvider>
  );
}

export default App;

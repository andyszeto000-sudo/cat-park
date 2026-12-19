import express from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { Server, Socket } from 'socket.io';
import {
  applyClaimExpansion,
  applyClaimTileReward,
  applyExchangeBigCat,
  applyPassTurn,
  applyPlaceMonorailTower,
  applyPlaceTile,
  createInitialGameState,
} from '../src/game/engine';
import {
  chooseAIBigCatExchange,
  chooseAIExpansion,
  chooseAIMonorailTower,
  chooseAIPlacement,
  chooseAITileReward,
} from '../src/game/ai';
import { GameAction, GameState, PlayerConfig } from '../src/game/types';

export interface RoomSeat extends PlayerConfig {
  socketId: string | null; // null for AI or temporarily disconnected human
  clientId: string; // stable per-browser identity for reconnects
  connected: boolean;
}

export interface RoomSnapshot {
  roomId: string;
  hostClientId: string;
  maxPlayers: 2 | 3 | 4;
  achievementsEnabled: boolean;
  extensionEnabled: boolean;
  status: 'lobby' | 'playing';
  seats: RoomSeat[];
  gameState: GameState | null;
}

interface InternalRoom extends RoomSnapshot {
  aiTimer: NodeJS.Timeout | null;
  lastActivityAt: number;
}

const AVATAR_COLORS = ['#F97316', '#3B82F6', '#EC4899', '#10B981'];
const AI_NAMES = ['布偶貓 AI', '三花貓 AI', '緬因貓 AI', '英短貓 AI'];

const rooms = new Map<string, InternalRoom>();

function generateRoomId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 50; attempt++) {
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return `C${Math.floor(100 + Math.random() * 900)}`;
}

function toSnapshot(room: InternalRoom): RoomSnapshot {
  return {
    roomId: room.roomId,
    hostClientId: room.hostClientId,
    maxPlayers: room.maxPlayers,
    achievementsEnabled: room.achievementsEnabled,
    extensionEnabled: room.extensionEnabled,
    status: room.status,
    seats: room.seats,
    gameState: room.gameState,
  };
}

function clearAITimer(room: InternalRoom) {
  if (room.aiTimer) {
    clearTimeout(room.aiTimer);
    room.aiTimer = null;
  }
}

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

function broadcastRoom(room: InternalRoom) {
  room.lastActivityAt = Date.now();
  io.to(room.roomId).emit('room:update', toSnapshot(room));
}

function scheduleAITurnIfNeeded(room: InternalRoom) {
  clearAITimer(room);
  if (room.status !== 'playing' || !room.gameState || room.gameState.phase !== 'playing') {
    return;
  }
  const active = room.gameState.players[room.gameState.currentPlayerIndex];
  if (!active || !active.isAI) return;

  room.aiTimer = setTimeout(() => {
    room.aiTimer = null;
    if (!room.gameState || room.gameState.phase !== 'playing') return;
    const p = room.gameState.players[room.gameState.currentPlayerIndex];
    if (!p || !p.isAI) return;

    let nextState = room.gameState;
    if (nextState.pendingRewards.length > 0) {
      const rew = nextState.pendingRewards[0];
      if (rew.type === 'expansion') {
        const exp = chooseAIExpansion(nextState);
        if (exp) {
          nextState = applyClaimExpansion(nextState, exp.pileIndex, exp.bx, exp.by);
        }
      } else if (rew.type === 'monorail_tower') {
        const cell = chooseAIMonorailTower(nextState, rew.eligibleCells);
        nextState = applyPlaceMonorailTower(nextState, cell);
      } else {
        const defId = chooseAITileReward(nextState, rew.maxTier);
        if (defId) {
          nextState = applyClaimTileReward(nextState, defId);
        }
      }
    } else {
      // Extension Pack: AI may trade 1 Green + 1 House for a 7-cell Big Cat first
      const exchange = chooseAIBigCatExchange(nextState);
      if (exchange) {
        nextState = applyExchangeBigCat(
          nextState,
          exchange.bigCatDefId,
          exchange.greenInstanceId,
          exchange.houseInstanceId
        );
      }
      const move = chooseAIPlacement(nextState);
      if (move) {
        nextState = applyPlaceTile(
          nextState,
          move.instanceId,
          move.cells,
          move.anchorX,
          move.anchorY,
          move.rotation,
          move.flippedX,
          move.flippedY
        );
      } else {
        nextState = applyPassTurn(nextState, 'green_catgrass');
      }
    }

    room.gameState = nextState;
    broadcastRoom(room);
    scheduleAITurnIfNeeded(room);
  }, 650);
}

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, rooms: rooms.size });
});

// Serve built Vite frontend in production (single-service deploy!)
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        }
      },
    })
  );
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/socket.io') || req.path.startsWith('/api')) {
      return next();
    }
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Track socket -> { roomId, clientId }
const socketMeta = new Map<string, { roomId: string; clientId: string }>();

function leaveCurrentRoom(socket: Socket, removeSeatIfLobby = true) {
  const meta = socketMeta.get(socket.id);
  if (!meta) return;
  socketMeta.delete(socket.id);

  const room = rooms.get(meta.roomId);
  if (!room) return;
  socket.leave(meta.roomId);

  const seatIdx = room.seats.findIndex((s) => s.clientId === meta.clientId);
  if (seatIdx !== -1) {
    if (room.status === 'lobby' && removeSeatIfLobby) {
      room.seats.splice(seatIdx, 1);
      // Reassign host if host left
      if (room.hostClientId === meta.clientId) {
        const nextHuman = room.seats.find((s) => !s.isAI);
        if (nextHuman) {
          room.hostClientId = nextHuman.clientId;
        } else {
          clearAITimer(room);
          rooms.delete(room.roomId);
          return;
        }
      }
    } else {
      room.seats[seatIdx].connected = false;
      room.seats[seatIdx].socketId = null;
    }
  }

  // Clean up empty rooms
  const hasAnyConnectedHuman = room.seats.some((s) => !s.isAI && s.connected);
  if (room.status === 'lobby' && !hasAnyConnectedHuman) {
    clearAITimer(room);
    rooms.delete(room.roomId);
    return;
  }

  broadcastRoom(room);
}

io.on('connection', (socket) => {
  socket.on(
    'room:create',
    (
      payload: {
        playerName: string;
        clientId: string;
        maxPlayers?: 2 | 3 | 4;
        achievementsEnabled?: boolean;
        extensionEnabled?: boolean;
      },
      ack?: (res: { ok: boolean; room?: RoomSnapshot; playerId?: string; error?: string }) => void
    ) => {
      leaveCurrentRoom(socket, true);

      const roomId = generateRoomId();
      const maxPlayers = ([2, 3, 4].includes(payload.maxPlayers ?? 4)
        ? payload.maxPlayers
        : 4) as 2 | 3 | 4;
      const hostName = (payload.playerName || '橘貓房主').trim().slice(0, 16) || '橘貓房主';
      const playerId = `p-${payload.clientId.slice(0, 8)}`;

      const hostSeat: RoomSeat = {
        id: playerId,
        name: hostName,
        isAI: false,
        avatarColor: AVATAR_COLORS[0],
        catEmoji: '🐱',
        socketId: socket.id,
        clientId: payload.clientId,
        connected: true,
      };

      const room: InternalRoom = {
        roomId,
        hostClientId: payload.clientId,
        maxPlayers,
        achievementsEnabled: payload.achievementsEnabled ?? true,
        extensionEnabled: payload.extensionEnabled ?? false,
        status: 'lobby',
        seats: [hostSeat],
        gameState: null,
        aiTimer: null,
        lastActivityAt: Date.now(),
      };

      rooms.set(roomId, room);
      socket.join(roomId);
      socketMeta.set(socket.id, { roomId, clientId: payload.clientId });

      const snap = toSnapshot(room);
      ack?.({ ok: true, room: snap, playerId });
      broadcastRoom(room);
    }
  );

  socket.on(
    'room:join',
    (
      payload: { roomId: string; playerName: string; clientId: string },
      ack?: (res: { ok: boolean; room?: RoomSnapshot; playerId?: string; error?: string }) => void
    ) => {
      const code = (payload.roomId || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) {
        ack?.({ ok: false, error: `找不到房間代碼「${code}」，請確認房號是否正確` });
        return;
      }

      // Check reconnect for existing clientId
      const existingSeat = room.seats.find((s) => !s.isAI && s.clientId === payload.clientId);
      if (existingSeat) {
        existingSeat.socketId = socket.id;
        existingSeat.connected = true;
        socket.join(code);
        socketMeta.set(socket.id, { roomId: code, clientId: payload.clientId });
        const snap = toSnapshot(room);
        ack?.({ ok: true, room: snap, playerId: existingSeat.id });
        broadcastRoom(room);
        return;
      }

      if (room.status !== 'lobby') {
        ack?.({ ok: false, error: '此房間遊戲已開始，無法中途加入' });
        return;
      }

      if (room.seats.length >= room.maxPlayers) {
        ack?.({ ok: false, error: `此房間人數已滿（上限 ${room.maxPlayers} 人）` });
        return;
      }

      leaveCurrentRoom(socket, true);

      const seatIdx = room.seats.length;
      const cleanName =
        (payload.playerName || `貓咪園長 ${seatIdx + 1}`).trim().slice(0, 16) ||
        `貓咪園長 ${seatIdx + 1}`;
      const playerId = `p-${payload.clientId.slice(0, 8)}`;

      const newSeat: RoomSeat = {
        id: playerId,
        name: cleanName,
        isAI: false,
        avatarColor: AVATAR_COLORS[seatIdx % AVATAR_COLORS.length],
        catEmoji: '🐱',
        socketId: socket.id,
        clientId: payload.clientId,
        connected: true,
      };

      room.seats.push(newSeat);
      socket.join(code);
      socketMeta.set(socket.id, { roomId: code, clientId: payload.clientId });

      const snap = toSnapshot(room);
      ack?.({ ok: true, room: snap, playerId });
      broadcastRoom(room);
    }
  );

  socket.on('room:add_ai', () => {
    const meta = socketMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomId);
    if (!room || room.status !== 'lobby' || room.hostClientId !== meta.clientId) return;
    if (room.seats.length >= room.maxPlayers) return;

    const aiCount = room.seats.filter((s) => s.isAI).length;
    const idx = room.seats.length;
    const aiId = `ai-${Date.now().toString(36)}-${idx}`;
    room.seats.push({
      id: aiId,
      name: AI_NAMES[aiCount % AI_NAMES.length],
      isAI: true,
      avatarColor: AVATAR_COLORS[idx % AVATAR_COLORS.length],
      catEmoji: '🤖',
      socketId: null,
      clientId: aiId,
      connected: true,
    });
    broadcastRoom(room);
  });

  socket.on('room:remove_seat', (payload: { seatId: string }) => {
    const meta = socketMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomId);
    if (!room || room.status !== 'lobby' || room.hostClientId !== meta.clientId) return;
    const idx = room.seats.findIndex((s) => s.id === payload.seatId);
    if (idx === -1) return;
    if (room.seats[idx].clientId === room.hostClientId) return; // Cannot kick host
    room.seats.splice(idx, 1);
    broadcastRoom(room);
  });

  socket.on('room:toggle_achievements', (payload: { enabled: boolean }) => {
    const meta = socketMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomId);
    if (!room || room.status !== 'lobby' || room.hostClientId !== meta.clientId) return;
    room.achievementsEnabled = Boolean(payload.enabled);
    broadcastRoom(room);
  });

  socket.on('room:toggle_extension', (payload: { enabled: boolean }) => {
    const meta = socketMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomId);
    if (!room || room.status !== 'lobby' || room.hostClientId !== meta.clientId) return;
    room.extensionEnabled = Boolean(payload.enabled);
    broadcastRoom(room);
  });

  socket.on(
    'room:start',
    (ack?: (res: { ok: boolean; error?: string }) => void) => {
      const meta = socketMeta.get(socket.id);
      if (!meta) return;
      const room = rooms.get(meta.roomId);
      if (!room || room.hostClientId !== meta.clientId) {
        ack?.({ ok: false, error: '只有房主可以開始遊戲' });
        return;
      }
      if (room.seats.length < 2) {
        ack?.({ ok: false, error: '至少需要 2 位玩家（可先新增 AI 機器人補位）' });
        return;
      }

      const configs: PlayerConfig[] = room.seats.map((s) => ({
        id: s.id,
        name: s.name,
        isAI: s.isAI,
        avatarColor: s.avatarColor,
        catEmoji: s.catEmoji,
      }));

      room.status = 'playing';
      room.gameState = createInitialGameState(configs, {
        achievementsEnabled: room.achievementsEnabled,
        extensionEnabled: room.extensionEnabled,
      });
      broadcastRoom(room);
      scheduleAITurnIfNeeded(room);
      ack?.({ ok: true });
    }
  );

  socket.on('room:return_lobby', () => {
    const meta = socketMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomId);
    if (!room || room.hostClientId !== meta.clientId) return;
    clearAITimer(room);
    room.status = 'lobby';
    room.gameState = null;
    // Remove disconnected non-AI players when returning to lobby
    room.seats = room.seats.filter((s) => s.isAI || s.connected);
    broadcastRoom(room);
  });

  socket.on('game:action', (action: GameAction) => {
    const meta = socketMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomId);
    if (!room || room.status !== 'playing' || !room.gameState) return;
    if (room.gameState.phase !== 'playing') return;

    const seat = room.seats.find((s) => s.clientId === meta.clientId);
    if (!seat) return;

    const currentPlayer = room.gameState.players[room.gameState.currentPlayerIndex];
    if (!currentPlayer || currentPlayer.id !== seat.id) {
      return; // Not this player's turn!
    }

    let nextState = room.gameState;
    switch (action.type) {
      case 'PLACE_TILE':
        nextState = applyPlaceTile(
          nextState,
          action.instanceId,
          action.cells,
          action.anchorX,
          action.anchorY,
          action.rotation,
          action.flippedX,
          action.flippedY
        );
        break;
      case 'CLAIM_TILE_REWARD':
        nextState = applyClaimTileReward(nextState, action.defId);
        break;
      case 'CLAIM_EXPANSION':
        nextState = applyClaimExpansion(nextState, action.pileIndex, action.bx, action.by);
        break;
      case 'PASS_TURN':
        nextState = applyPassTurn(nextState, action.greenDefId);
        break;
      case 'EXCHANGE_BIG_CAT':
        nextState = applyExchangeBigCat(
          nextState,
          action.bigCatDefId,
          action.greenInstanceId,
          action.houseInstanceId
        );
        break;
      case 'PLACE_MONORAIL_TOWER':
        nextState = applyPlaceMonorailTower(nextState, action.cell);
        break;
    }

    if (nextState !== room.gameState) {
      room.gameState = nextState;
      broadcastRoom(room);
      scheduleAITurnIfNeeded(room);
    }
  });

  socket.on('room:leave', () => {
    leaveCurrentRoom(socket, true);
  });

  socket.on('disconnect', () => {
    leaveCurrentRoom(socket, false);
  });
});

// Periodic cleanup of stale rooms (> 3 hours inactive)
setInterval(() => {
  const cutoff = Date.now() - 3 * 60 * 60 * 1000;
  for (const [id, room] of rooms.entries()) {
    if (room.lastActivityAt < cutoff) {
      clearAITimer(room);
      rooms.delete(id);
    }
  }
}, 15 * 60 * 1000);

const PORT = Number(process.env.PORT || 3001);
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`🐾 Cat Park Multiplayer Server listening on http://0.0.0.0:${PORT}`);
});

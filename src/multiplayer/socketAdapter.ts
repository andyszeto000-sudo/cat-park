import { io, Socket } from 'socket.io-client';
import { GameAction, GameState, PlayerConfig } from '../game/types';

export interface RoomSeat extends PlayerConfig {
  socketId: string | null;
  clientId: string;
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

function getOrCreateClientId(): string {
  const key = 'catpark_client_id';
  try {
    let existing = window.sessionStorage.getItem(key);
    if (!existing) {
      existing = `cli-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
      window.sessionStorage.setItem(key, existing);
    }
    return existing;
  } catch {
    return `cli-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export class CatParkSocketClient {
  private socket: Socket | null = null;
  readonly clientId: string;
  private roomListeners = new Set<(room: RoomSnapshot) => void>();
  private connectionListeners = new Set<(connected: boolean) => void>();

  constructor() {
    this.clientId = getOrCreateClientId();
  }

  connect(serverUrl?: string): Promise<void> {
    if (this.socket?.connected) return Promise.resolve();

    // Clean up any stale failed socket before retrying
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }

    return new Promise((resolve, reject) => {
      // Standard ['polling', 'websocket'] works seamlessly through Vite dev proxy, tunnels, and single-server deploy
      const socket = io(serverUrl || window.location.origin, {
        transports: ['polling', 'websocket'],
        timeout: 8000,
      });

      this.socket = socket;

      const onConnect = () => {
        cleanup();
        this.connectionListeners.forEach((fn) => fn(true));
        resolve();
      };
      const onError = (err: Error) => {
        cleanup();
        socket.disconnect();
        this.socket = null;
        reject(new Error(`無法連線至多人對戰伺服器（${err.message}）`));
      };
      const cleanup = () => {
        socket.off('connect', onConnect);
        socket.off('connect_error', onError);
      };

      socket.on('connect', onConnect);
      socket.on('connect_error', onError);
      socket.on('disconnect', () => {
        this.connectionListeners.forEach((fn) => fn(false));
      });
      socket.on('room:update', (snapshot: RoomSnapshot) => {
        this.roomListeners.forEach((fn) => fn(snapshot));
      });
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  async createRoom(opts: {
    playerName: string;
    maxPlayers: 2 | 3 | 4;
    achievementsEnabled: boolean;
    extensionEnabled: boolean;
  }): Promise<{ room: RoomSnapshot; playerId: string }> {
    await this.connect();
    return new Promise((resolve, reject) => {
      this.socket!.emit(
        'room:create',
        { ...opts, clientId: this.clientId },
        (res: { ok: boolean; room?: RoomSnapshot; playerId?: string; error?: string }) => {
          if (res?.ok && res.room && res.playerId) {
            resolve({ room: res.room, playerId: res.playerId });
          } else {
            reject(new Error(res?.error || '建立房間失敗'));
          }
        }
      );
    });
  }

  async joinRoom(opts: {
    roomId: string;
    playerName: string;
  }): Promise<{ room: RoomSnapshot; playerId: string }> {
    await this.connect();
    return new Promise((resolve, reject) => {
      this.socket!.emit(
        'room:join',
        { ...opts, clientId: this.clientId },
        (res: { ok: boolean; room?: RoomSnapshot; playerId?: string; error?: string }) => {
          if (res?.ok && res.room && res.playerId) {
            resolve({ room: res.room, playerId: res.playerId });
          } else {
            reject(new Error(res?.error || '加入房間失敗'));
          }
        }
      );
    });
  }

  addAI(): void {
    this.socket?.emit('room:add_ai');
  }

  removeSeat(seatId: string): void {
    this.socket?.emit('room:remove_seat', { seatId });
  }

  toggleAchievements(enabled: boolean): void {
    this.socket?.emit('room:toggle_achievements', { enabled });
  }

  toggleExtension(enabled: boolean): void {
    this.socket?.emit('room:toggle_extension', { enabled });
  }

  startGame(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.socket) return reject(new Error('尚未連線'));
      this.socket.emit('room:start', (res: { ok: boolean; error?: string }) => {
        if (res?.ok) resolve();
        else reject(new Error(res?.error || '開始遊戲失敗'));
      });
    });
  }

  returnToLobby(): void {
    this.socket?.emit('room:return_lobby');
  }

  leaveRoom(): void {
    this.socket?.emit('room:leave');
  }

  sendAction(action: GameAction): void {
    this.socket?.emit('game:action', action);
  }

  onRoomUpdate(listener: (room: RoomSnapshot) => void): () => void {
    this.roomListeners.add(listener);
    return () => this.roomListeners.delete(listener);
  }

  onConnectionChange(listener: (connected: boolean) => void): () => void {
    this.connectionListeners.add(listener);
    return () => this.connectionListeners.delete(listener);
  }
}

export const socketClient = new CatParkSocketClient();

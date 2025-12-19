export interface Player {
  id: string;
  username: string;
  peerId?: string;
}

export interface Lobby {
  id: string;
  createdAt: Date;
  players: Player[];
}

class LobbyStore {
  private lobbies: Map<string, Lobby> = new Map();

  generateLobbyCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed ambiguous characters
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  createLobby(username: string): Lobby {
    const lobbyId = this.generateLobbyCode();
    const playerId = Math.random().toString(36).substring(7);

    const lobby: Lobby = {
      id: lobbyId,
      createdAt: new Date(),
      players: [{
        id: playerId,
        username,
      }],
    };

    this.lobbies.set(lobbyId, lobby);

    // Clean up old lobbies (older than 4 hours)
    this.cleanupOldLobbies();

    return lobby;
  }

  getLobby(lobbyId: string): Lobby | undefined {
    return this.lobbies.get(lobbyId);
  }

  addPlayerToLobby(lobbyId: string, username: string): Player | null {
    const lobby = this.lobbies.get(lobbyId);
    if (!lobby) return null;

    const playerId = Math.random().toString(36).substring(7);
    const player: Player = {
      id: playerId,
      username,
    };

    lobby.players.push(player);
    return player;
  }

  removePlayerFromLobby(lobbyId: string, playerId: string): void {
    const lobby = this.lobbies.get(lobbyId);
    if (!lobby) return;

    lobby.players = lobby.players.filter(p => p.id !== playerId);

    // Remove lobby if empty
    if (lobby.players.length === 0) {
      this.lobbies.delete(lobbyId);
    }
  }

  updatePlayerPeerId(lobbyId: string, playerId: string, peerId: string): void {
    const lobby = this.lobbies.get(lobbyId);
    if (!lobby) return;

    const player = lobby.players.find(p => p.id === playerId);
    if (player) {
      player.peerId = peerId;
    }
  }

  private cleanupOldLobbies(): void {
    const fourHoursAgo = new Date(Date.now() - 4 * 60 * 60 * 1000);

    for (const [lobbyId, lobby] of this.lobbies.entries()) {
      if (lobby.createdAt < fourHoursAgo) {
        this.lobbies.delete(lobbyId);
      }
    }
  }
}

// Singleton instance
export const lobbyStore = new LobbyStore();

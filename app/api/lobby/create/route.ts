import { NextRequest, NextResponse } from 'next/server';
import { lobbyStore } from '@/lib/lobby-store';

export async function POST(request: NextRequest) {
  try {
    const { username } = await request.json();

    if (!username || typeof username !== 'string') {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      );
    }

    const lobby = lobbyStore.createLobby(username);

    return NextResponse.json({
      lobbyId: lobby.id,
      playerId: lobby.players[0].id,
    });
  } catch (error) {
    console.error('Error creating lobby:', error);
    return NextResponse.json(
      { error: 'Failed to create lobby' },
      { status: 500 }
    );
  }
}

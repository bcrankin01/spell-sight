import { NextRequest, NextResponse } from 'next/server';
import { lobbyStore } from '@/lib/lobby-store';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const lobby = lobbyStore.getLobby(id);

  if (!lobby) {
    return NextResponse.json(
      { error: 'Lobby not found' },
      { status: 404 }
    );
  }

  return NextResponse.json(lobby);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { username } = await request.json();

    if (!username || typeof username !== 'string') {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      );
    }

    const player = lobbyStore.addPlayerToLobby(id, username);

    if (!player) {
      return NextResponse.json(
        { error: 'Lobby not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ playerId: player.id });
  } catch (error) {
    console.error('Error joining lobby:', error);
    return NextResponse.json(
      { error: 'Failed to join lobby' },
      { status: 500 }
    );
  }
}

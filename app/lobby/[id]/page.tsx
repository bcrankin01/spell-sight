'use client';

import { useEffect, useState, useRef, use } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';

interface Player {
  id: string;
  username: string;
  peerId?: string;
}

interface DetectedCard {
  name: string;
  type: string;
  manaCost?: string;
  power?: string;
  toughness?: string;
  text?: string;
  imageUrl?: string;
}

export default function LobbyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: lobbyId } = use(params);
  const searchParams = useSearchParams();
  const username = searchParams.get('username');

  const [players, setPlayers] = useState<Player[]>([]);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [detectedCards, setDetectedCards] = useState<DetectedCard[]>([]);
  const [hoveredCard, setHoveredCard] = useState<DetectedCard | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!username) {
      window.location.href = '/';
      return;
    }

    // Join or create lobby
    const joinLobby = async () => {
      try {
        // First try to get lobby info
        const lobbyResponse = await fetch(`/api/lobby/${lobbyId}`);

        if (lobbyResponse.ok) {
          // Lobby exists, join it
          const joinResponse = await fetch(`/api/lobby/${lobbyId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username }),
          });
          const data = await joinResponse.json();
          setPlayerId(data.playerId);
        }

        // Get updated lobby info
        const updatedLobby = await fetch(`/api/lobby/${lobbyId}`);
        const lobbyData = await updatedLobby.json();
        setPlayers(lobbyData.players || []);
      } catch (error) {
        console.error('Error joining lobby:', error);
        alert('Failed to join lobby. Lobby may not exist.');
        window.location.href = '/';
      }
    };

    joinLobby();

    // Start camera
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: 'user'
          },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        alert('Camera access is required to use this app');
      }
    };

    startCamera();

    // Cleanup
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [lobbyId, username]);

  const scanForCards = async () => {
    if (!videoRef.current || !canvasRef.current || isScanning) return;

    setIsScanning(true);

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (!context) return;

      // Capture frame
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0);

      // Convert to base64
      const imageData = canvas.toDataURL('image/jpeg', 0.8);

      // Send to AI for recognition
      const response = await fetch('/api/recognize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageData }),
      });

      const data = await response.json();

      if (data.cards) {
        setDetectedCards(data.cards);
      }
    } catch (error) {
      console.error('Error scanning for cards:', error);
      alert('Failed to scan for cards. Please try again.');
    } finally {
      setIsScanning(false);
    }
  };

  const copyLobbyCode = () => {
    navigator.clipboard.writeText(lobbyId);
    alert('Lobby code copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-black text-white p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 text-transparent bg-clip-text">
              SpellSight
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Lobby: <span className="font-mono font-semibold text-white">{lobbyId}</span>
              <button
                onClick={copyLobbyCode}
                className="ml-2 text-purple-400 hover:text-purple-300 text-xs underline"
              >
                Copy Code
              </button>
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400">Players in lobby</p>
            <p className="text-2xl font-bold">{players.length}</p>
          </div>
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Video feed */}
          <div className="lg:col-span-2">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Your Board</h2>
                <button
                  onClick={scanForCards}
                  disabled={isScanning}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                    isScanning
                      ? 'bg-gray-600 cursor-not-allowed'
                      : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'
                  }`}
                >
                  {isScanning ? 'Scanning...' : 'Scan for Cards'}
                </button>
              </div>

              <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-contain"
                />
                <canvas ref={canvasRef} className="hidden" />
              </div>

              <p className="text-sm text-gray-400 mt-2 text-center">
                Point your camera at your MTG board and click &quot;Scan for Cards&quot;
              </p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Players list */}
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
              <h3 className="text-lg font-semibold mb-3">Players</h3>
              <div className="space-y-2">
                {players.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center space-x-2 p-2 bg-gray-700/50 rounded"
                  >
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-sm">{player.username}</span>
                    {player.id === playerId && (
                      <span className="text-xs text-purple-400">(You)</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Detected cards */}
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
              <h3 className="text-lg font-semibold mb-3">Detected Cards</h3>
              {detectedCards.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">
                  No cards detected yet. Click &quot;Scan for Cards&quot; to start.
                </p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {detectedCards.map((card, index) => (
                    <div
                      key={index}
                      className="p-3 bg-gray-700/50 rounded cursor-pointer hover:bg-gray-700 transition-colors"
                      onMouseEnter={() => setHoveredCard(card)}
                      onMouseLeave={() => setHoveredCard(null)}
                    >
                      <p className="font-semibold text-sm">{card.name}</p>
                      <p className="text-xs text-gray-400">{card.type}</p>
                      {card.power && card.toughness && (
                        <p className="text-xs text-purple-400 mt-1">
                          {card.power}/{card.toughness}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Card tooltip */}
        {hoveredCard && hoveredCard.imageUrl && (
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none">
            <Image
              src={hoveredCard.imageUrl}
              alt={hoveredCard.name}
              width={265}
              height={370}
              className="rounded-lg shadow-2xl border-2 border-purple-500"
            />
          </div>
        )}
      </div>
    </div>
  );
}

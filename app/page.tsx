'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [lobbyCode, setLobbyCode] = useState('');
  const [username, setUsername] = useState('');
  const router = useRouter();

  const createLobby = async () => {
    if (!username.trim()) {
      alert('Please enter a username');
      return;
    }

    const response = await fetch('/api/lobby/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username }),
    });

    const data = await response.json();
    if (data.lobbyId) {
      router.push(`/lobby/${data.lobbyId}?username=${encodeURIComponent(username)}`);
    }
  };

  const joinLobby = async () => {
    if (!username.trim() || !lobbyCode.trim()) {
      alert('Please enter both username and lobby code');
      return;
    }

    router.push(`/lobby/${lobbyCode}?username=${encodeURIComponent(username)}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-black">
      <div className="max-w-md w-full mx-4">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-blue-400 text-transparent bg-clip-text">
            SpellSight
          </h1>
          <p className="text-gray-300">AI-Powered MTG Board Recognition</p>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-8 shadow-2xl border border-gray-700">
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2 text-gray-300">
              Your Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-white"
              onKeyPress={(e) => e.key === 'Enter' && createLobby()}
            />
          </div>

          <button
            onClick={createLobby}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 mb-6"
          >
            Create New Lobby
          </button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-800 text-gray-400">OR</span>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-2 text-gray-300">
              Lobby Code
            </label>
            <input
              type="text"
              value={lobbyCode}
              onChange={(e) => setLobbyCode(e.target.value.toUpperCase())}
              placeholder="Enter lobby code"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-white uppercase"
              onKeyPress={(e) => e.key === 'Enter' && joinLobby()}
            />
          </div>

          <button
            onClick={joinLobby}
            className="w-full bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200"
          >
            Join Lobby
          </button>
        </div>

        <div className="mt-6 text-center text-sm text-gray-400">
          <p>Point your camera at your MTG board to get started</p>
        </div>
      </div>
    </div>
  );
}

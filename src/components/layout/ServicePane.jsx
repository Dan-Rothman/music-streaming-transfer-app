import React, { useState, useEffect, useMemo } from 'react';
import { FaSpotify, FaHeart, FaList, FaCheckCircle } from 'react-icons/fa';
import { createSpotifyService } from '../../services/spotifyService';
import storageService from '../../services/storage';
import spotifyAuth from '../../services/spotifyAuth';
import { MOCK_SPOTIFY_CREDENTIALS } from '../../data/mockSpotifyData';
import { MOCK_SPOTIFY_CREDENTIALS_2 } from '../../data/mockSpotifyData2';

const ServicePane = ({ side = 'left' }) => {
  const spotifyService = useMemo(() => createSpotifyService(side), [side]);

  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [songs, setSongs] = useState([]);
  const [filteredSongs, setFilteredSongs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSongs, setSelectedSongs] = useState(new Set());
  const [error, setError] = useState('');
  const [lastClickedIndex, setLastClickedIndex] = useState(null);
  const [connectedUser, setConnectedUser] = useState(null);

  // Check for existing valid token on mount (e.g. after OAuth redirect)
  useEffect(() => {
    if (spotifyService.isConnected()) {
      setIsConnected(true);
      loadSpotifyData();
    }
  }, [side, spotifyService]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isConnected || filteredSongs.length === 0) return;

      if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        e.preventDefault();
        selectAll();
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        deselectAll();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isConnected, filteredSongs, selectedSongs]);

  // Filter songs when search query changes
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredSongs(songs);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = songs.filter(
        (song) =>
          song.title.toLowerCase().includes(query) ||
          song.artist.toLowerCase().includes(query) ||
          song.album.toLowerCase().includes(query) ||
          song.playlistNames.some((p) => p.toLowerCase().includes(query))
      );
      setFilteredSongs(filtered);
    }
    setLastClickedIndex(null);
  }, [searchQuery, songs]);

  // ---------------------------------------------------------------------------
  // Connection handlers
  // ---------------------------------------------------------------------------

  const handleConnectSpotify = async () => {
    if (!spotifyAuth.isConfigured()) {
      setError(
        'Spotify Client ID not configured. Add VITE_SPOTIFY_CLIENT_ID to your .env file.'
      );
      return;
    }
    setIsConnecting(true);
    setError('');
    try {
      await spotifyService.initiateLogin();
      // Browser redirects — nothing runs after this line
    } catch (err) {
      setError(err.message || 'Failed to start Spotify login');
      setIsConnecting(false);
    }
  };

  const handleUseMockData = async (accountNumber = 1) => {
    setIsConnecting(true);
    setError('');
    try {
      const creds = accountNumber === 2 ? MOCK_SPOTIFY_CREDENTIALS_2 : MOCK_SPOTIFY_CREDENTIALS;
      await spotifyService.useMockData(creds);
      setIsConnected(true);
      await loadSpotifyData();
    } catch (err) {
      setError(err.message || 'Failed to load test data');
    } finally {
      setIsConnecting(false);
    }
  };

  const loadSpotifyData = async () => {
    try {
      const profile = await spotifyService.getUserProfile();
      setConnectedUser(profile);

      const allSongs = await spotifyService.getAllSongs();
      setSongs(allSongs);
      setFilteredSongs(allSongs);

      if (spotifyService.isMockMode()) {
        const stats = spotifyService.getStats();
        console.log('📊 Mock Spotify Stats:', stats);
      }
    } catch (err) {
      setError('Failed to load songs: ' + err.message);
      console.error('Error loading songs:', err);
    }
  };

  const handleDisconnect = () => {
    spotifyService.disconnect();
    storageService.clearActiveProfile(side);
    setIsConnected(false);
    setConnectedUser(null);
    setSongs([]);
    setFilteredSongs([]);
    setSelectedSongs(new Set());
    setLastClickedIndex(null);
    setError('');
  };

  // ---------------------------------------------------------------------------
  // Song selection
  // ---------------------------------------------------------------------------

  const toggleSongSelection = (songId, index, event) => {
    const newSelected = new Set(selectedSongs);

    if (event?.shiftKey && lastClickedIndex !== null && lastClickedIndex !== index) {
      const start = Math.min(lastClickedIndex, index);
      const end = Math.max(lastClickedIndex, index);
      for (let i = start; i <= end; i++) {
        if (filteredSongs[i]) newSelected.add(filteredSongs[i].id);
      }
    } else {
      if (newSelected.has(songId)) {
        newSelected.delete(songId);
      } else {
        newSelected.add(songId);
      }
    }

    setSelectedSongs(newSelected);
    setLastClickedIndex(index);
  };

  const selectAll = () => {
    const newSelected = new Set(selectedSongs);
    filteredSongs.forEach((song) => newSelected.add(song.id));
    setSelectedSongs(newSelected);
  };

  const deselectAll = () => setSelectedSongs(new Set());

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="flex flex-col h-full bg-gray-900">
      {/* Service Header */}
      <div className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="space-y-3">

          {!isConnected ? (
            <>
              {/* Primary: Connect with Spotify via PKCE OAuth */}
              <button
                onClick={handleConnectSpotify}
                disabled={isConnecting}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <FaSpotify className="text-lg" />
                {isConnecting ? 'Redirecting to Spotify...' : 'Connect with Spotify'}
              </button>

              {/* Secondary: Test data */}
              <details className="group">
                <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-400 select-none">
                  Use test data instead
                </summary>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => handleUseMockData(1)}
                    disabled={isConnecting}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs font-medium py-1.5 px-2 rounded transition-colors disabled:opacity-50"
                  >
                    Test Account 1
                  </button>
                  <button
                    onClick={() => handleUseMockData(2)}
                    disabled={isConnecting}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs font-medium py-1.5 px-2 rounded transition-colors disabled:opacity-50"
                  >
                    Test Account 2
                  </button>
                </div>
              </details>
            </>
          ) : (
            <button
              onClick={handleDisconnect}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded transition-colors"
            >
              Disconnect
            </button>
          )}

          {/* Connected User Info */}
          {isConnected && connectedUser && (
            <div className="bg-green-900/30 border border-green-700 rounded px-3 py-2">
              <p className="text-xs text-green-300">
                ✓ Connected as:{' '}
                {connectedUser.display_name || connectedUser.email || connectedUser.id}
              </p>
            </div>
          )}

          {/* Mock Mode Indicator */}
          {isConnected && spotifyService.isMockMode() && (
            <div className="bg-yellow-900/30 border border-yellow-700 rounded px-3 py-2">
              <p className="text-xs text-yellow-300">🎭 Using test data</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-900/30 border border-red-700 rounded px-3 py-2">
              <p className="text-xs text-red-300">{error}</p>
            </div>
          )}

          {/* Search */}
          {isConnected && (
            <input
              type="text"
              placeholder="Search songs, artists, albums, playlists..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-700 text-gray-100 border border-gray-600 rounded px-3 py-2 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}

          {/* Selection controls */}
          {isConnected && filteredSongs.length > 0 && (
            <div className="flex gap-2">
              <button
                onClick={selectAll}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-200 text-xs font-medium py-1 px-2 rounded transition-colors"
              >
                Select All
              </button>
              <button
                onClick={deselectAll}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-200 text-xs font-medium py-1 px-2 rounded transition-colors"
              >
                Deselect All
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Library Content */}
      <div className="flex-1 overflow-auto p-4">
        {!isConnected ? (
          <div className="text-gray-500 text-center py-12">
            <FaSpotify className="text-4xl mx-auto mb-3 text-gray-600" />
            <p>Connect to Spotify to view your library</p>
          </div>
        ) : filteredSongs.length === 0 ? (
          <div className="text-gray-500 text-center py-12">
            <p>{searchQuery ? 'No songs match your search' : 'No songs found'}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredSongs.map((song, index) => (
              <div
                key={song.id}
                onClick={(e) => toggleSongSelection(song.id, index, e)}
                className={`p-3 rounded border cursor-pointer transition-all select-none ${
                  selectedSongs.has(song.id)
                    ? 'bg-blue-900/30 border-blue-600'
                    : 'bg-gray-800 border-gray-700 hover:bg-gray-750 hover:border-gray-600'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-gray-100 truncate">{song.title}</h4>
                      {selectedSongs.has(song.id) && (
                        <FaCheckCircle className="text-blue-500 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-gray-400 truncate">{song.artist}</p>
                    <p className="text-xs text-gray-500 truncate">{song.album}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {song.isLiked && (
                        <span className="inline-flex items-center gap-1 text-xs text-pink-400">
                          <FaHeart className="text-[10px]" />
                          Liked
                        </span>
                      )}
                      {song.inPlaylist && (
                        <span className="inline-flex items-center gap-1 text-xs text-green-400">
                          <FaList className="text-[10px]" />
                          {song.playlistNames.length} playlist
                          {song.playlistNames.length !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                    {song.playlistNames.length > 0 && (
                      <p className="text-xs text-gray-600 mt-1 truncate">
                        {song.playlistNames.join(', ')}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Selection Counter */}
      <div className="bg-gray-800 border-t border-gray-700 px-4 py-2">
        <p className="text-sm text-gray-400">
          <span className="font-semibold text-gray-200">{selectedSongs.size}</span> songs selected
          {songs.length > 0 && (
            <span className="text-gray-500"> of {filteredSongs.length}</span>
          )}
        </p>
      </div>
    </div>
  );
};

export default ServicePane;

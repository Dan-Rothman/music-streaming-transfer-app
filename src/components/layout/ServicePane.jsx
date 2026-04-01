import React, { useState, useEffect, useMemo, useRef } from 'react';
import { FaSpotify, FaHeart, FaList, FaCheckCircle } from 'react-icons/fa';
import { createSpotifyService } from '../../services/spotifyService';
import storageService from '../../services/storage';

const ServicePane = ({ side = 'left' }) => {
  const spotifyService = useMemo(() => createSpotifyService(side), [side]);

  const [profiles, setProfiles] = useState([]);
  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [songs, setSongs] = useState([]);
  const [filteredSongs, setFilteredSongs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSongs, setSelectedSongs] = useState(new Set());
  const [error, setError] = useState('');
  const [lastClickedIndex, setLastClickedIndex] = useState(null);
  const [connectedUser, setConnectedUser] = useState(null);
  const disconnectedRef = useRef(false);

  // ---------------------------------------------------------------------------
  // Load profiles + restore session on mount
  // ---------------------------------------------------------------------------

  useEffect(() => {
    const loadProfiles = () => {
      const loaded = storageService.getProfiles();
      setProfiles(loaded);

      // Restore previously active profile for this pane
      const activeId = storageService.getActiveProfile(side);
      if (activeId) {
        const profile = loaded.find((p) => p.id === activeId);
        if (profile) {
          setSelectedProfileId(activeId);
          setSelectedProfile(profile);

          // If tokens are still valid in session, restore connection
          if (profile.service === 'spotify' && spotifyService.isConnected()) {
            setIsConnected(true);
            loadSpotifyData();
          }
        }
      }
    };

    loadProfiles();

    const handleProfilesUpdated = () => loadProfiles();
    window.addEventListener('profilesUpdated', handleProfilesUpdated);
    return () => window.removeEventListener('profilesUpdated', handleProfilesUpdated);
  }, [side, spotifyService]);

  // ---------------------------------------------------------------------------
  // Keyboard shortcuts
  // ---------------------------------------------------------------------------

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

  // ---------------------------------------------------------------------------
  // Song filtering
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredSongs(songs);
    } else {
      const q = searchQuery.toLowerCase();
      setFilteredSongs(
        songs.filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.artist.toLowerCase().includes(q) ||
            s.album.toLowerCase().includes(q) ||
            s.playlistNames.some((p) => p.toLowerCase().includes(q))
        )
      );
    }
    setLastClickedIndex(null);
  }, [searchQuery, songs]);

  // ---------------------------------------------------------------------------
  // Profile selection
  // ---------------------------------------------------------------------------

  const handleProfileChange = (e) => {
    const id = e.target.value;
    setSelectedProfileId(id);
    setSelectedProfile(id ? profiles.find((p) => p.id === id) || null : null);

    // Reset connection state when switching profiles
    if (isConnected) {
      spotifyService.disconnect();
    }
    setIsConnected(false);
    setConnectedUser(null);
    setSongs([]);
    setFilteredSongs([]);
    setSelectedSongs(new Set());
    setLastClickedIndex(null);
    setError('');
  };

  // ---------------------------------------------------------------------------
  // Connect
  // ---------------------------------------------------------------------------

  const handleConnect = async () => {
    if (!selectedProfile) {
      setError('Please select an account first.');
      return;
    }

    storageService.setActiveProfile(side, selectedProfileId);
    disconnectedRef.current = false;
    setIsConnecting(true);
    setError('');

    try {
      if (selectedProfile.service === 'spotify') {
        await connectSpotify(selectedProfile);
      } else if (selectedProfile.service === 'qobuz') {
        setError('Qobuz integration coming soon.');
        setIsConnecting(false);
        return;
      }

      setIsConnected(true);
      await loadSpotifyData();
    } catch (err) {
      setError(err.message || 'Failed to connect.');
      console.error('Connection error:', err);
    } finally {
      setIsConnecting(false);
    }
  };

  const connectSpotify = async (profile) => {
    await spotifyService.connectWithProfile(profile);
  };

  const loadSpotifyData = async () => {
    try {
      const profile = await spotifyService.getUserProfile();
      if (disconnectedRef.current) return;
      setConnectedUser(profile);

      const allSongs = await spotifyService.getAllSongs();
      if (disconnectedRef.current) return;
      setSongs(allSongs);
      setFilteredSongs(allSongs);

      if (spotifyService.isMockMode()) {
        console.log('📊 Mock Spotify Stats:', spotifyService.getStats());
      }
    } catch (err) {
      if (disconnectedRef.current) return;
      setError('Failed to load songs: ' + err.message);
      console.error('Error loading songs:', err);
    }
  };

  // ---------------------------------------------------------------------------
  // Disconnect
  // ---------------------------------------------------------------------------

  const handleDisconnect = () => {
    disconnectedRef.current = true;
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
      const end   = Math.max(lastClickedIndex, index);
      for (let i = start; i <= end; i++) {
        if (filteredSongs[i]) newSelected.add(filteredSongs[i].id);
      }
    } else {
      newSelected.has(songId) ? newSelected.delete(songId) : newSelected.add(songId);
    }

    setSelectedSongs(newSelected);
    setLastClickedIndex(index);
  };

  const selectAll  = () => {
    const s = new Set(selectedSongs);
    filteredSongs.forEach((song) => s.add(song.id));
    setSelectedSongs(s);
  };
  const deselectAll = () => setSelectedSongs(new Set());

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="flex flex-col h-full bg-gray-900">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="space-y-3">

          {/* Account dropdown */}
          <select
            value={selectedProfileId}
            onChange={handleProfileChange}
            disabled={isConnected}
            className="w-full bg-gray-700 text-gray-100 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">
              {profiles.length === 0 ? 'No accounts saved' : 'Select Account'}
            </option>
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
                {p.isMock ? ' (test)' : ''}
              </option>
            ))}
          </select>

          {/* Connect / Disconnect */}
          {!isConnected ? (
            <button
              onClick={handleConnect}
              disabled={!selectedProfileId || isConnecting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isConnecting ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Connecting...
                </>
              ) : (
                'Connect'
              )}
            </button>
          ) : (
            <button
              onClick={handleDisconnect}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded transition-colors"
            >
              Disconnect
            </button>
          )}

          {/* Connected user */}
          {isConnected && connectedUser && (
            <div className="bg-green-900/30 border border-green-700 rounded px-3 py-2">
              <p className="text-xs text-green-300">
                ✓ Connected as: {connectedUser.display_name || connectedUser.email || connectedUser.id}
              </p>
            </div>
          )}

          {/* Mock mode indicator */}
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

      {/* Song list */}
      <div className="flex-1 overflow-auto p-4">
        {!isConnected ? (
          <div className="text-gray-500 text-center py-12">
            <FaSpotify className="text-4xl mx-auto mb-3 text-gray-600" />
            <p>Select an account and click Connect</p>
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
                    : 'bg-gray-800 border-gray-700 hover:border-gray-600'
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
                          <FaHeart className="text-[10px]" /> Liked
                        </span>
                      )}
                      {song.inPlaylist && (
                        <span className="inline-flex items-center gap-1 text-xs text-green-400">
                          <FaList className="text-[10px]" />
                          {song.playlistNames.length} playlist{song.playlistNames.length !== 1 ? 's' : ''}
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

      {/* Footer counter */}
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

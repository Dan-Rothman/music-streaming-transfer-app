import mockSpotifyService from './mockSpotifyService';
import storageService from './storage';
import spotifyAuth from './spotifyAuth';
import { MOCK_SPOTIFY_CREDENTIALS } from '../data/mockSpotifyData';

/**
 * Spotify Service
 *
 * Real mode: uses PKCE OAuth tokens stored per-pane, calls Spotify Web API.
 * Mock mode: routes to mockSpotifyService when the pane was connected via
 *            the "Use Test Data" path (no real OAuth required).
 */

const SPOTIFY_API = 'https://api.spotify.com/v1';

// Pane-specific mock flag stored in sessionStorage
const getMockKey = (pane) => `spotify_mock_mode_${pane || 'default'}`;

class SpotifyService {
  constructor(pane = null) {
    this.pane = pane; // 'left', 'right', or null
  }

  // ---------------------------------------------------------------------------
  // Mock mode helpers
  // ---------------------------------------------------------------------------

  _setMockMode(credentials) {
    sessionStorage.setItem(getMockKey(this.pane), JSON.stringify(credentials));
  }

  _clearMockMode() {
    sessionStorage.removeItem(getMockKey(this.pane));
  }

  _getMockCredentials() {
    const raw = sessionStorage.getItem(getMockKey(this.pane));
    return raw ? JSON.parse(raw) : null;
  }

  isMockMode() {
    return !!this._getMockCredentials();
  }

  /**
   * Activate test-data mode for this pane.
   * @param {object} credentials - { clientId, clientSecret }
   */
  async useMockData(credentials = MOCK_SPOTIFY_CREDENTIALS) {
    this._setMockMode(credentials);
    return await mockSpotifyService.authenticate(this.pane, credentials);
  }

  // ---------------------------------------------------------------------------
  // Real API helpers
  // ---------------------------------------------------------------------------

  async _getAccessToken() {
    const tokens = storageService.getSpotifyTokens(this.pane);

    if (!tokens.accessToken) {
      throw new Error('Not authenticated. Please log in with Spotify.');
    }

    // Refresh if expired (with 60 s buffer)
    if (tokens.expiryTime - Date.now() < 60_000 && tokens.refreshToken) {
      const refreshed = await spotifyAuth.refreshAccessToken(tokens.refreshToken);
      storageService.setSpotifyTokens(
        refreshed.accessToken,
        refreshed.refreshToken,
        refreshed.expiresIn,
        this.pane
      );
      return refreshed.accessToken;
    }

    return tokens.accessToken;
  }

  async _apiFetch(path, options = {}) {
    const token = await this._getAccessToken();
    const response = await fetch(`${SPOTIFY_API}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error?.message || `Spotify API error (${response.status})`);
    }

    return response.json();
  }

  async _fetchAllPages(initialUrl) {
    const results = [];
    let url = initialUrl;

    while (url) {
      const token = await this._getAccessToken();
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error?.message || `Spotify API error (${response.status})`);
      }

      const data = await response.json();
      results.push(...(data.items || []));
      url = data.next || null;
    }

    return results;
  }

  // ---------------------------------------------------------------------------
  // Auth
  // ---------------------------------------------------------------------------

  async initiateLogin() {
    await spotifyAuth.initiateLogin(this.pane);
  }

  storeTokens(accessToken, refreshToken, expiresIn) {
    storageService.setSpotifyTokens(accessToken, refreshToken, expiresIn, this.pane);
  }

  isConnected() {
    if (this.isMockMode()) {
      return mockSpotifyService.isConnected(this.pane);
    }
    return storageService.isSpotifyTokenValid(this.pane);
  }

  disconnect() {
    if (this.isMockMode()) {
      mockSpotifyService.disconnect(this.pane);
      this._clearMockMode();
    } else {
      storageService.clearSpotifyTokens(this.pane);
    }
  }

  // ---------------------------------------------------------------------------
  // User profile
  // ---------------------------------------------------------------------------

  async getUserProfile() {
    if (this.isMockMode()) {
      return await mockSpotifyService.getUserProfile(this.pane);
    }

    const profile = await this._apiFetch('/me');
    storageService.setCachedSpotifyUser(profile, this.pane);
    return profile;
  }

  // ---------------------------------------------------------------------------
  // Library
  // ---------------------------------------------------------------------------

  async getLikedSongs() {
    if (this.isMockMode()) {
      return await mockSpotifyService.getLikedSongs(this.pane);
    }

    const items = await this._fetchAllPages(`${SPOTIFY_API}/me/tracks?limit=50`);

    return items
      .filter((item) => item?.track)
      .map((item) => ({
        id: item.track.id,
        title: item.track.name,
        artist: item.track.artists.map((a) => a.name).join(', '),
        album: item.track.album.name,
        isLiked: true,
        inPlaylist: false,
        playlistNames: [],
        addedAt: item.added_at,
      }));
  }

  async getUserPlaylists() {
    if (this.isMockMode()) {
      return await mockSpotifyService.getUserPlaylists(this.pane);
    }

    return await this._fetchAllPages(`${SPOTIFY_API}/me/playlists?limit=50`);
  }

  async getPlaylistTracks(playlistId, playlistName = '') {
    if (this.isMockMode()) {
      return await mockSpotifyService.getPlaylistTracks(playlistId, this.pane);
    }

    const items = await this._fetchAllPages(
      `${SPOTIFY_API}/playlists/${playlistId}/tracks?limit=100`
    );

    return items
      .filter((item) => item?.track)
      .map((item) => ({
        id: item.track.id,
        title: item.track.name,
        artist: item.track.artists.map((a) => a.name).join(', '),
        album: item.track.album.name,
        isLiked: false,
        inPlaylist: true,
        playlistNames: playlistName ? [playlistName] : [],
        addedAt: item.added_at,
      }));
  }

  async getAllSongs() {
    if (this.isMockMode()) {
      return await mockSpotifyService.getAllSongs(this.pane);
    }

    const [likedSongs, playlists] = await Promise.all([
      this.getLikedSongs(),
      this.getUserPlaylists(),
    ]);

    const songMap = new Map();
    for (const song of likedSongs) {
      songMap.set(song.id, { ...song });
    }

    for (const playlist of playlists) {
      const tracks = await this.getPlaylistTracks(playlist.id, playlist.name);
      for (const track of tracks) {
        if (songMap.has(track.id)) {
          const existing = songMap.get(track.id);
          existing.inPlaylist = true;
          if (!existing.playlistNames.includes(playlist.name)) {
            existing.playlistNames.push(playlist.name);
          }
        } else {
          songMap.set(track.id, { ...track });
        }
      }
    }

    return Array.from(songMap.values());
  }

  async searchSongs(query) {
    if (this.isMockMode()) {
      return await mockSpotifyService.searchSongs(query, this.pane);
    }

    const data = await this._apiFetch(
      `/search?q=${encodeURIComponent(query)}&type=track&limit=50`
    );

    return (data.tracks?.items || []).map((track) => ({
      id: track.id,
      title: track.name,
      artist: track.artists.map((a) => a.name).join(', '),
      album: track.album.name,
      isLiked: false,
      inPlaylist: false,
      playlistNames: [],
    }));
  }

  // ---------------------------------------------------------------------------
  // Mock-only helpers
  // ---------------------------------------------------------------------------

  getStats() {
    if (this.isMockMode()) return mockSpotifyService.getStats();
    return null;
  }

  getPane() {
    return this.pane;
  }
}

export const createSpotifyService = (pane = null) => new SpotifyService(pane);

export default new SpotifyService();

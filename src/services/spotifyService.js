import mockSpotifyService from './mockSpotifyService';
import storageService from './storage';
import spotifyAuth from './spotifyAuth';

/**
 * Spotify Service
 *
 * Real mode  : uses PKCE OAuth tokens stored per-pane via sessionStorage.
 * Mock mode  : delegates to mockSpotifyService (activated by connectWithProfile
 *              when a mock profile is selected).
 */

const SPOTIFY_API = 'https://api.spotify.com/v1';

// Per-pane mock flag (sessionStorage)
const getMockKey = (pane) => `spotify_mock_mode_${pane || 'default'}`;

class SpotifyService {
  constructor(pane = null) {
    this.pane = pane;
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

  // ---------------------------------------------------------------------------
  // Real API helpers
  // ---------------------------------------------------------------------------

  async _getAccessToken() {
    const tokens = storageService.getSpotifyTokens(this.pane);
    if (!tokens.accessToken) {
      throw new Error('Not authenticated. Please connect your Spotify account.');
    }

    // Refresh if within 60 s of expiry
    if (tokens.expiryTime - Date.now() < 60_000 && tokens.refreshToken) {
      const refreshed = await spotifyAuth.refreshAccessToken(tokens.refreshToken);
      storageService.setSpotifyTokens(
        refreshed.accessToken, refreshed.refreshToken, refreshed.expiresIn, this.pane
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
      const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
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
  // Connection
  // ---------------------------------------------------------------------------

  /**
   * Connect this pane using a saved profile.
   * Handles all auth types: oauth, mock.
   *
   * @param {object} profile - Profile from storageService.getProfiles()
   */
  async connectWithProfile(profile) {
    if (profile.authType === 'mock') {
      this._setMockMode(profile.credentials);
      await mockSpotifyService.authenticate(this.pane, profile.credentials);
      return;
    }

    if (profile.authType === 'oauth' && profile.tokens) {
      const { accessToken, refreshToken, expiresAt } = profile.tokens;
      const expiresIn = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));

      if (expiresAt - Date.now() < 60_000 && refreshToken) {
        // Token expired or about to expire — refresh it
        const refreshed = await spotifyAuth.refreshAccessToken(refreshToken);
        storageService.setSpotifyTokens(
          refreshed.accessToken, refreshed.refreshToken, refreshed.expiresIn, this.pane
        );
        // Persist refreshed tokens back into the profile
        storageService.updateProfileTokens(profile.id, {
          accessToken:  refreshed.accessToken,
          refreshToken: refreshed.refreshToken,
          expiresAt:    Date.now() + refreshed.expiresIn * 1000,
        });
      } else {
        storageService.setSpotifyTokens(accessToken, refreshToken, expiresIn, this.pane);
      }
      return;
    }

    throw new Error(
      'This account needs to be re-authenticated. Please remove it and log in again via Setup Credentials.'
    );
  }

  isConnected() {
    if (this.isMockMode()) return mockSpotifyService.isConnected(this.pane);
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
    if (this.isMockMode()) return await mockSpotifyService.getUserProfile(this.pane);
    const profile = await this._apiFetch('/me');
    storageService.setCachedSpotifyUser(profile, this.pane);
    return profile;
  }

  // ---------------------------------------------------------------------------
  // Library
  // ---------------------------------------------------------------------------

  async getLikedSongs() {
    if (this.isMockMode()) return await mockSpotifyService.getLikedSongs(this.pane);

    const items = await this._fetchAllPages(`${SPOTIFY_API}/me/tracks?limit=50`);
    return items.filter((i) => i?.track).map((i) => ({
      id:            i.track.id,
      title:         i.track.name,
      artist:        i.track.artists.map((a) => a.name).join(', '),
      album:         i.track.album.name,
      isLiked:       true,
      inPlaylist:    false,
      playlistNames: [],
      addedAt:       i.added_at,
    }));
  }

  async getUserPlaylists() {
    if (this.isMockMode()) return await mockSpotifyService.getUserPlaylists(this.pane);
    return await this._fetchAllPages(`${SPOTIFY_API}/me/playlists?limit=50`);
  }

  async getPlaylistTracks(playlistId, playlistName = '') {
    if (this.isMockMode()) return await mockSpotifyService.getPlaylistTracks(playlistId, this.pane);

    const items = await this._fetchAllPages(
      `${SPOTIFY_API}/playlists/${playlistId}/tracks?limit=100`
    );
    return items.filter((i) => i?.track).map((i) => ({
      id:            i.track.id,
      title:         i.track.name,
      artist:        i.track.artists.map((a) => a.name).join(', '),
      album:         i.track.album.name,
      isLiked:       false,
      inPlaylist:    true,
      playlistNames: playlistName ? [playlistName] : [],
      addedAt:       i.added_at,
    }));
  }

  async getAllSongs() {
    if (this.isMockMode()) return await mockSpotifyService.getAllSongs(this.pane);

    const [liked, playlists] = await Promise.all([
      this.getLikedSongs(),
      this.getUserPlaylists(),
    ]);

    const map = new Map();
    for (const song of liked) map.set(song.id, { ...song });

    for (const playlist of playlists) {
      const tracks = await this.getPlaylistTracks(playlist.id, playlist.name);
      for (const track of tracks) {
        if (map.has(track.id)) {
          const existing = map.get(track.id);
          existing.inPlaylist = true;
          if (!existing.playlistNames.includes(playlist.name)) {
            existing.playlistNames.push(playlist.name);
          }
        } else {
          map.set(track.id, { ...track });
        }
      }
    }

    return Array.from(map.values());
  }

  async searchSongs(query) {
    if (this.isMockMode()) return await mockSpotifyService.searchSongs(query, this.pane);

    const data = await this._apiFetch(
      `/search?q=${encodeURIComponent(query)}&type=track&limit=50`
    );
    return (data.tracks?.items || []).map((t) => ({
      id:            t.id,
      title:         t.name,
      artist:        t.artists.map((a) => a.name).join(', '),
      album:         t.album.name,
      isLiked:       false,
      inPlaylist:    false,
      playlistNames: [],
    }));
  }

  // ---------------------------------------------------------------------------
  // Misc
  // ---------------------------------------------------------------------------

  getStats() {
    return this.isMockMode() ? mockSpotifyService.getStats() : null;
  }

  getPane() {
    return this.pane;
  }
}

export const createSpotifyService = (pane = null) => new SpotifyService(pane);
export default new SpotifyService();

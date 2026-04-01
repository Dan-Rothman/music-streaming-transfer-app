import { mockSpotifySongs, mockSpotifyPlaylists, MOCK_SPOTIFY_CREDENTIALS } from '../data/mockSpotifyData';
import { mockSpotifySongs2, mockSpotifyPlaylists2, MOCK_SPOTIFY_CREDENTIALS_2 } from '../data/mockSpotifyData2';
import storageService from './storage';

/**
 * Mock Spotify Service
 * Simulates Spotify API behavior without real API calls.
 * Account selection is determined by the credentials passed to authenticate().
 */

class MockSpotifyService {
  constructor() {
    // Maps pane -> account data so each pane can use a different test account
    this.accountDataMap = new Map();
  }

  // Determine account data from credentials (no storage dependency)
  _getAccountDataForCredentials(credentials) {
    if (
      credentials?.clientId === MOCK_SPOTIFY_CREDENTIALS_2.clientId &&
      credentials?.clientSecret === MOCK_SPOTIFY_CREDENTIALS_2.clientSecret
    ) {
      return {
        songs: mockSpotifySongs2,
        playlists: mockSpotifyPlaylists2,
        credentials: MOCK_SPOTIFY_CREDENTIALS_2,
        accountNumber: 2,
      };
    }
    return {
      songs: mockSpotifySongs,
      playlists: mockSpotifyPlaylists,
      credentials: MOCK_SPOTIFY_CREDENTIALS,
      accountNumber: 1,
    };
  }

  // Return the stored account data for a pane, falling back to account 1
  getDataForPane(pane) {
    return (
      this.accountDataMap.get(pane) || {
        songs: mockSpotifySongs,
        playlists: mockSpotifyPlaylists,
        credentials: MOCK_SPOTIFY_CREDENTIALS,
        accountNumber: 1,
      }
    );
  }

  /**
   * Authenticate a pane with the given mock credentials.
   * @param {string} pane - 'left' | 'right' | null
   * @param {object} credentials - { clientId, clientSecret }
   */
  async authenticate(pane = null, credentials = null) {
    const accountData = this._getAccountDataForCredentials(credentials);

    if (pane) {
      this.accountDataMap.set(pane, accountData);
    }

    await this.simulateDelay(500);

    const paneLabel = pane ? `_${pane}` : '';
    const mockTokens = {
      accessToken:  `mock_access_token${paneLabel}_acc${accountData.accountNumber}_${Date.now()}`,
      refreshToken: `mock_refresh_token${paneLabel}_acc${accountData.accountNumber}_${Date.now()}`,
      expiresIn:    3600,
    };

    storageService.setSpotifyTokens(
      mockTokens.accessToken,
      mockTokens.refreshToken,
      mockTokens.expiresIn,
      pane
    );

    return mockTokens;
  }

  async getLikedSongs(pane = null) {
    await this.simulateDelay(800);
    const data = this.getDataForPane(pane);
    const likedSongs = data.songs.filter((s) => s.isLiked);
    return {
      items: likedSongs.map((song) => ({
        track: {
          id: song.id,
          name: song.title,
          artists: [{ name: song.artist }],
          album: { name: song.album },
        },
      })),
      total: likedSongs.length,
    };
  }

  async getUserPlaylists(pane = null) {
    await this.simulateDelay(600);
    const data = this.getDataForPane(pane);
    return {
      items: data.playlists.map((pl) => ({
        id:     pl.id,
        name:   pl.name,
        tracks: { total: this._getPlaylistTrackCount(pl.name, data.songs) },
      })),
      total: data.playlists.length,
    };
  }

  async getPlaylistTracks(playlistId, pane = null) {
    await this.simulateDelay(700);
    const data = this.getDataForPane(pane);
    const playlist = data.playlists.find((pl) => pl.id === playlistId);
    if (!playlist) throw new Error('Playlist not found');

    const tracks = data.songs.filter(
      (s) => s.inPlaylist && s.playlistNames.includes(playlist.name)
    );
    return {
      items: tracks.map((song) => ({
        track: {
          id:      song.id,
          name:    song.title,
          artists: [{ name: song.artist }],
          album:   { name: song.album },
        },
      })),
      total: tracks.length,
    };
  }

  async getAllSongs(pane = null) {
    await this.simulateDelay(1000);
    const data = this.getDataForPane(pane);
    return data.songs
      .filter((s) => s.isLiked || s.inPlaylist)
      .map((s) => ({
        id:            s.id,
        title:         s.title,
        artist:        s.artist,
        album:         s.album,
        isLiked:       s.isLiked,
        inPlaylist:    s.inPlaylist,
        playlistNames: s.playlistNames,
      }));
  }

  async searchSongs(query, pane = null) {
    await this.simulateDelay(400);
    const data  = this.getDataForPane(pane);
    const q     = query.toLowerCase();
    return data.songs
      .filter((s) => s.isLiked || s.inPlaylist)
      .filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.artist.toLowerCase().includes(q) ||
          s.album.toLowerCase().includes(q)
      )
      .map((s) => ({
        id:            s.id,
        title:         s.title,
        artist:        s.artist,
        album:         s.album,
        isLiked:       s.isLiked,
        inPlaylist:    s.inPlaylist,
        playlistNames: s.playlistNames,
      }));
  }

  async getUserProfile(pane = null) {
    await this.simulateDelay(300);
    const data      = this.getDataForPane(pane);
    const paneLabel = pane ? ` (${pane} pane)` : '';
    return {
      id:           `mock_user_acc${data.accountNumber}_${pane || 'default'}`,
      display_name: `Test Account ${data.accountNumber}${paneLabel}`,
      email:        `testuser${data.accountNumber}@example.com`,
      product:      'premium',
    };
  }

  isConnected(pane = null) {
    return storageService.isSpotifyTokenValid(pane);
  }

  disconnect(pane = null) {
    storageService.clearSpotifyTokens(pane);
    if (pane) {
      this.accountDataMap.delete(pane);
    } else {
      this.accountDataMap.clear();
    }
  }

  getStats() {
    const s = mockSpotifySongs;
    return {
      totalSongs:       s.length,
      likedSongs:       s.filter((x) => x.isLiked).length,
      playlistSongs:    s.filter((x) => x.inPlaylist).length,
      likedAndPlaylist: s.filter((x) => x.isLiked && x.inPlaylist).length,
      totalTracked:     s.filter((x) => x.isLiked || x.inPlaylist).length,
      playlists:        mockSpotifyPlaylists.length,
    };
  }

  _getPlaylistTrackCount(playlistName, songs) {
    return songs.filter((s) => s.inPlaylist && s.playlistNames.includes(playlistName)).length;
  }

  async simulateDelay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export default new MockSpotifyService();

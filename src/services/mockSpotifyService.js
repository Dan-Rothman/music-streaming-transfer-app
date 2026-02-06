import { mockSpotifySongs, mockSpotifyPlaylists, MOCK_SPOTIFY_CREDENTIALS } from '../data/mockSpotifyData';
import { mockSpotifySongs2, mockSpotifyPlaylists2, MOCK_SPOTIFY_CREDENTIALS_2 } from '../data/mockSpotifyData2';
import storageService from './storage';

/**
 * Mock Spotify Service
 * Simulates Spotify API behavior without making real API calls
 * Supports multiple test accounts:
 * - Account 1: spottestid / spottestsecret
 * - Account 2: spottestid2 / spottestsecret2
 */

class MockSpotifyService {
  constructor() {
    this.isUsingMockData = false;
    this.accountDataMap = new Map();
  }

  /**
   * Check if we should use mock data
   * Returns true if credentials match any test credentials
   */
  shouldUseMockData() {
    const creds = storageService.getSpotifyCredentials();
    return (
      (creds.clientId === MOCK_SPOTIFY_CREDENTIALS.clientId &&
       creds.clientSecret === MOCK_SPOTIFY_CREDENTIALS.clientSecret) ||
      (creds.clientId === MOCK_SPOTIFY_CREDENTIALS_2.clientId &&
       creds.clientSecret === MOCK_SPOTIFY_CREDENTIALS_2.clientSecret)
    );
  }

  /**
   * Get the appropriate dataset based on which credentials are used for this pane
   */
  getDataForPane(pane) {
    const tokens = storageService.getSpotifyTokens(pane);

    // Determine which account based on token prefix
    if (tokens.accessToken) {
      if (tokens.accessToken.includes('_left')) {
        // Check if left pane is account 1 or 2
        const stored = this.accountDataMap.get('left');
        if (stored) return stored;
      } else if (tokens.accessToken.includes('_right')) {
        // Check if right pane is account 1 or 2
        const stored = this.accountDataMap.get('right');
        if (stored) return stored;
      }
    }

    // Default to account 1
    return {
      songs: mockSpotifySongs,
      playlists: mockSpotifyPlaylists,
      credentials: MOCK_SPOTIFY_CREDENTIALS,
      accountNumber: 1
    };
  }

  /**
   * Determine which account to use based on current credentials
   */
  getCurrentAccountData() {
    const creds = storageService.getSpotifyCredentials();

    console.log('🔍 getCurrentAccountData - Checking credentials:', {
      clientId: creds.clientId,
      clientSecret: creds.clientSecret,
      expectedAccount2ClientId: MOCK_SPOTIFY_CREDENTIALS_2.clientId,
      expectedAccount2ClientSecret: MOCK_SPOTIFY_CREDENTIALS_2.clientSecret,
      isAccount2: creds.clientId === MOCK_SPOTIFY_CREDENTIALS_2.clientId &&
                  creds.clientSecret === MOCK_SPOTIFY_CREDENTIALS_2.clientSecret
    });

    if (creds.clientId === MOCK_SPOTIFY_CREDENTIALS_2.clientId &&
        creds.clientSecret === MOCK_SPOTIFY_CREDENTIALS_2.clientSecret) {
      console.log('✅ Using Account 2 data');
      return {
        songs: mockSpotifySongs2,
        playlists: mockSpotifyPlaylists2,
        credentials: MOCK_SPOTIFY_CREDENTIALS_2,
        accountNumber: 2
      };
    }

    console.log('✅ Using Account 1 data');
    return {
      songs: mockSpotifySongs,
      playlists: mockSpotifyPlaylists,
      credentials: MOCK_SPOTIFY_CREDENTIALS,
      accountNumber: 1
    };
  }

  /**
   * Mock authentication - returns fake access token
   * @param {string} pane - The pane identifier ('left' or 'right')
   * @param {object} credentials - Optional credentials {clientId, clientSecret} to use
   */
  async authenticate(pane = null, credentials = null) {
    // If credentials are provided, temporarily set them for authentication
    const originalCreds = credentials ? storageService.getSpotifyCredentials() : null;
    if (credentials) {
      console.log(`🔑 Authenticating with provided credentials (${pane} pane):`, credentials);
      storageService.setSpotifyCredentials(credentials.clientId, credentials.clientSecret);
    }

    if (!this.shouldUseMockData()) {
      // Restore original credentials if we changed them
      if (originalCreds) {
        storageService.setSpotifyCredentials(originalCreds.clientId, originalCreds.clientSecret);
      }
      throw new Error('Mock service only works with test credentials');
    }

    // Simulate API delay
    await this.simulateDelay(500);

    // Get current account data
    const accountData = this.getCurrentAccountData();

    // Store which account is used for this pane
    if (pane) {
      this.accountDataMap.set(pane, accountData);
    }

    // Generate fake tokens with pane identifier
    const paneLabel = pane ? `_${pane}` : '';
    const mockTokens = {
      accessToken: `mock_access_token${paneLabel}_acc${accountData.accountNumber}_` + Date.now(),
      refreshToken: `mock_refresh_token${paneLabel}_acc${accountData.accountNumber}_` + Date.now(),
      expiresIn: 3600 // 1 hour
    };

    // Store tokens with pane
    storageService.setSpotifyTokens(
      mockTokens.accessToken,
      mockTokens.refreshToken,
      mockTokens.expiresIn,
      pane
    );

    this.isUsingMockData = true;

    // Restore original credentials if we changed them
    if (originalCreds) {
      storageService.setSpotifyCredentials(originalCreds.clientId, originalCreds.clientSecret);
    }

    return mockTokens;
  }

  /**
   * Get authorization URL (mock)
   */
  getAuthorizationUrl() {
    const redirectUri = 'http://localhost:5175/callback';
    const scopes = 'user-library-read playlist-read-private';

    // Return a mock URL - clicking this will just trigger the mock auth flow
    return `mock://spotify-auth?client_id=${MOCK_SPOTIFY_CREDENTIALS.clientId}&redirect_uri=${redirectUri}&scope=${scopes}`;
  }

  /**
   * Mock: Get all liked/saved songs
   */
  async getLikedSongs(pane = null) {
    this.ensureMockMode();
    await this.simulateDelay(800);

    const data = this.getDataForPane(pane);
    const likedSongs = data.songs.filter(song => song.isLiked);

    return {
      items: likedSongs.map(song => ({
        track: {
          id: song.id,
          name: song.title,
          artists: [{ name: song.artist }],
          album: { name: song.album },
          external_ids: { isrc: song.isrc }
        }
      })),
      total: likedSongs.length
    };
  }

  /**
   * Mock: Get user's playlists
   */
  async getUserPlaylists(pane = null) {
    this.ensureMockMode();
    await this.simulateDelay(600);

    const data = this.getDataForPane(pane);

    return {
      items: data.playlists.map(playlist => ({
        id: playlist.id,
        name: playlist.name,
        tracks: { total: this.getPlaylistTrackCount(playlist.name, data.songs) }
      })),
      total: data.playlists.length
    };
  }

  /**
   * Mock: Get tracks from a specific playlist
   */
  async getPlaylistTracks(playlistId, pane = null) {
    this.ensureMockMode();
    await this.simulateDelay(700);

    const data = this.getDataForPane(pane);
    const playlist = data.playlists.find(pl => pl.id === playlistId);
    if (!playlist) {
      throw new Error('Playlist not found');
    }

    const playlistTracks = data.songs.filter(song =>
      song.inPlaylist && song.playlistNames.includes(playlist.name)
    );

    return {
      items: playlistTracks.map(song => ({
        track: {
          id: song.id,
          name: song.title,
          artists: [{ name: song.artist }],
          album: { name: song.album },
          external_ids: { isrc: song.isrc }
        }
      })),
      total: playlistTracks.length
    };
  }

  /**
   * Mock: Get all songs (liked + playlists combined)
   */
  async getAllSongs(pane = null) {
    this.ensureMockMode();
    await this.simulateDelay(1000);

    const data = this.getDataForPane(pane);

    // Get songs that are either liked or in a playlist
    const allSongs = data.songs.filter(song => song.isLiked || song.inPlaylist);

    return allSongs.map(song => ({
      id: song.id,
      title: song.title,
      artist: song.artist,
      album: song.album,
      isrc: song.isrc,
      isLiked: song.isLiked,
      inPlaylist: song.inPlaylist,
      playlistNames: song.playlistNames
    }));
  }

  /**
   * Mock: Search songs
   */
  async searchSongs(query, pane = null) {
    this.ensureMockMode();
    await this.simulateDelay(400);

    const data = this.getDataForPane(pane);
    const lowerQuery = query.toLowerCase();

    // Search in songs that are liked or in playlists
    const searchResults = data.songs
      .filter(song => song.isLiked || song.inPlaylist)
      .filter(song =>
        song.title.toLowerCase().includes(lowerQuery) ||
        song.artist.toLowerCase().includes(lowerQuery) ||
        song.album.toLowerCase().includes(lowerQuery)
      );

    return searchResults.map(song => ({
      id: song.id,
      title: song.title,
      artist: song.artist,
      album: song.album,
      isrc: song.isrc,
      isLiked: song.isLiked,
      inPlaylist: song.inPlaylist,
      playlistNames: song.playlistNames
    }));
  }

  /**
   * Mock: Get user profile
   */
  async getUserProfile(pane = null) {
    this.ensureMockMode();
    await this.simulateDelay(300);

    const data = this.getDataForPane(pane);
    const paneLabel = pane ? ` (${pane} pane)` : '';
    return {
      id: `mock_user_acc${data.accountNumber}_${pane || 'default'}_123`,
      display_name: `Test Account ${data.accountNumber}${paneLabel}`,
      email: `testuser${data.accountNumber}${pane ? '_' + pane : ''}@example.com`,
      product: 'premium'
    };
  }

  /**
   * Helper: Get count of tracks in a playlist
   */
  getPlaylistTrackCount(playlistName, songs) {
    return songs.filter(song =>
      song.inPlaylist && song.playlistNames.includes(playlistName)
    ).length;
  }

  /**
   * Ensure we're in mock mode
   */
  ensureMockMode() {
    if (!this.shouldUseMockData()) {
      throw new Error('Mock service requires test credentials to be set');
    }
  }

  /**
   * Simulate API delay
   */
  async simulateDelay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Check if user is connected (has valid tokens)
   */
  isConnected(pane = null) {
    return storageService.isSpotifyTokenValid(pane) && this.shouldUseMockData();
  }

  /**
   * Disconnect (clear tokens)
   */
  disconnect(pane = null) {
    storageService.clearSpotifyTokens(pane);
    this.isUsingMockData = false;
  }

  /**
   * Get statistics about the mock data
   */
  getStats() {
    const likedCount = mockSpotifySongs.filter(s => s.isLiked).length;
    const playlistCount = mockSpotifySongs.filter(s => s.inPlaylist).length;
    const likedAndPlaylist = mockSpotifySongs.filter(s => s.isLiked && s.inPlaylist).length;
    const totalTracked = mockSpotifySongs.filter(s => s.isLiked || s.inPlaylist).length;

    return {
      totalSongs: mockSpotifySongs.length,
      likedSongs: likedCount,
      playlistSongs: playlistCount,
      likedAndPlaylist: likedAndPlaylist,
      totalTracked: totalTracked,
      playlists: mockSpotifyPlaylists.length
    };
  }
}

export default new MockSpotifyService();

import mockSpotifyService from './mockSpotifyService';
import storageService from './storage';
import { MOCK_SPOTIFY_CREDENTIALS } from '../data/mockSpotifyData';
import { MOCK_SPOTIFY_CREDENTIALS_2 } from '../data/mockSpotifyData2';

/**
 * Spotify Service
 * Automatically routes to mock service when test credentials are used,
 * otherwise uses real Spotify API (to be implemented)
 */

class SpotifyService {
  constructor(pane = null) {
    this.baseUrl = 'https://api.spotify.com/v1';
    this.authUrl = 'https://accounts.spotify.com';
    this.pane = pane; // 'left', 'right', or null for default
  }

  /**
   * Check if we should use mock data based on credentials
   * @param {object} credentials - Optional credentials to check {clientId, clientSecret}
   */
  shouldUseMockData(credentials = null) {
    const creds = credentials || storageService.getSpotifyCredentials();
    return (
      (creds.clientId === MOCK_SPOTIFY_CREDENTIALS.clientId &&
       creds.clientSecret === MOCK_SPOTIFY_CREDENTIALS.clientSecret) ||
      (creds.clientId === MOCK_SPOTIFY_CREDENTIALS_2.clientId &&
       creds.clientSecret === MOCK_SPOTIFY_CREDENTIALS_2.clientSecret)
    );
  }

  /**
   * Authenticate with Spotify
   * Routes to mock or real auth based on credentials
   * @param {object} credentials - Optional credentials {clientId, clientSecret} to use for this authentication
   */
  async authenticate(credentials = null) {
    if (this.shouldUseMockData(credentials)) {
      console.log(`🎭 Using MOCK Spotify data${this.pane ? ` (${this.pane} pane)` : ''}`);
      return await mockSpotifyService.authenticate(this.pane, credentials);
    }

    // TODO: Implement real Spotify OAuth flow
    throw new Error('Real Spotify API not yet implemented. Use test credentials: spottestid / spottestsecret');
  }

  /**
   * Get authorization URL for OAuth flow
   */
  getAuthorizationUrl() {
    if (this.shouldUseMockData()) {
      return mockSpotifyService.getAuthorizationUrl();
    }

    const creds = storageService.getSpotifyCredentials();
    if (!creds.clientId) {
      throw new Error('Client ID not set');
    }

    const redirectUri = 'http://localhost:5175/callback';
    const scopes = [
      'user-library-read',
      'playlist-read-private',
      'playlist-read-collaborative'
    ].join(' ');

    const params = new URLSearchParams({
      client_id: creds.clientId,
      response_type: 'code',
      redirect_uri: redirectUri,
      scope: scopes
    });

    return `${this.authUrl}/authorize?${params.toString()}`;
  }

  /**
   * Get user's liked/saved songs
   */
  async getLikedSongs() {
    if (this.shouldUseMockData()) {
      return await mockSpotifyService.getLikedSongs(this.pane);
    }

    // TODO: Implement real API call
    throw new Error('Real Spotify API not yet implemented');
  }

  /**
   * Get user's playlists
   */
  async getUserPlaylists() {
    if (this.shouldUseMockData()) {
      return await mockSpotifyService.getUserPlaylists(this.pane);
    }

    // TODO: Implement real API call
    throw new Error('Real Spotify API not yet implemented');
  }

  /**
   * Get tracks from a specific playlist
   */
  async getPlaylistTracks(playlistId) {
    if (this.shouldUseMockData()) {
      return await mockSpotifyService.getPlaylistTracks(playlistId, this.pane);
    }

    // TODO: Implement real API call
    throw new Error('Real Spotify API not yet implemented');
  }

  /**
   * Get all songs (liked + playlists)
   */
  async getAllSongs() {
    if (this.shouldUseMockData()) {
      return await mockSpotifyService.getAllSongs(this.pane);
    }

    // TODO: Implement real API call
    throw new Error('Real Spotify API not yet implemented');
  }

  /**
   * Search songs
   */
  async searchSongs(query) {
    if (this.shouldUseMockData()) {
      return await mockSpotifyService.searchSongs(query, this.pane);
    }

    // TODO: Implement real API call
    throw new Error('Real Spotify API not yet implemented');
  }

  /**
   * Get user profile
   */
  async getUserProfile() {
    if (this.shouldUseMockData()) {
      return await mockSpotifyService.getUserProfile(this.pane);
    }

    // TODO: Implement real API call
    throw new Error('Real Spotify API not yet implemented');
  }

  /**
   * Check if user is connected
   */
  isConnected() {
    if (this.shouldUseMockData()) {
      return mockSpotifyService.isConnected(this.pane);
    }

    return storageService.isSpotifyTokenValid(this.pane);
  }

  /**
   * Disconnect
   */
  disconnect() {
    if (this.shouldUseMockData()) {
      mockSpotifyService.disconnect(this.pane);
    } else {
      storageService.clearSpotifyTokens(this.pane);
    }
  }

  /**
   * Get stats (only available in mock mode)
   */
  getStats() {
    if (this.shouldUseMockData()) {
      return mockSpotifyService.getStats();
    }

    return null;
  }

  /**
   * Check if using mock data
   */
  isMockMode() {
    return this.shouldUseMockData();
  }

  /**
   * Get pane identifier
   */
  getPane() {
    return this.pane;
  }
}

// Export factory function for creating pane-specific instances
export const createSpotifyService = (pane = null) => {
  return new SpotifyService(pane);
};

// Export default instance for backward compatibility
export default new SpotifyService();

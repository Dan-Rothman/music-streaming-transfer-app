/**
 * Storage service for managing credentials and app data
 * Uses localStorage for persistent storage (API credentials, preferences)
 * Uses sessionStorage for temporary session data (tokens, cache)
 */

const STORAGE_KEYS = {
  // Persistent storage (localStorage)
  CREDENTIAL_PROFILES: 'credential_profiles', // New: stores all credential profiles
  SPOTIFY_CLIENT_ID: 'spotify_client_id', // Legacy: kept for backwards compatibility
  SPOTIFY_CLIENT_SECRET: 'spotify_client_secret', // Legacy
  QOBUZ_APP_ID: 'qobuz_app_id', // Legacy
  QOBUZ_APP_SECRET: 'qobuz_app_secret', // Legacy
  USER_PREFERENCES: 'user_preferences',

  // Session storage (sessionStorage) - with pane support (left/right)
  SPOTIFY_ACCESS_TOKEN: 'spotify_access_token',
  SPOTIFY_REFRESH_TOKEN: 'spotify_refresh_token',
  SPOTIFY_TOKEN_EXPIRY: 'spotify_token_expiry',
  QOBUZ_ACCESS_TOKEN: 'qobuz_access_token',
  QOBUZ_USER_AUTH_TOKEN: 'qobuz_user_auth_token',
  LIBRARY_CACHE: 'library_cache',
  TRANSFER_STATE: 'transfer_state'
};

// Helper to create pane-specific keys
const getPaneKey = (baseKey, pane) => {
  return pane ? `${baseKey}_${pane}` : baseKey;
};

class StorageService {
  // ========== Spotify Credentials ==========

  setSpotifyCredentials(clientId, clientSecret) {
    localStorage.setItem(STORAGE_KEYS.SPOTIFY_CLIENT_ID, clientId);
    localStorage.setItem(STORAGE_KEYS.SPOTIFY_CLIENT_SECRET, clientSecret);
  }

  getSpotifyCredentials() {
    return {
      clientId: localStorage.getItem(STORAGE_KEYS.SPOTIFY_CLIENT_ID),
      clientSecret: localStorage.getItem(STORAGE_KEYS.SPOTIFY_CLIENT_SECRET)
    };
  }

  hasSpotifyCredentials() {
    const { clientId, clientSecret } = this.getSpotifyCredentials();
    return !!(clientId && clientSecret);
  }

  clearSpotifyCredentials() {
    localStorage.removeItem(STORAGE_KEYS.SPOTIFY_CLIENT_ID);
    localStorage.removeItem(STORAGE_KEYS.SPOTIFY_CLIENT_SECRET);
    this.clearSpotifyTokens();
  }

  // ========== Qobuz Credentials ==========

  setQobuzCredentials(appId, appSecret) {
    localStorage.setItem(STORAGE_KEYS.QOBUZ_APP_ID, appId);
    localStorage.setItem(STORAGE_KEYS.QOBUZ_APP_SECRET, appSecret);
  }

  getQobuzCredentials() {
    return {
      appId: localStorage.getItem(STORAGE_KEYS.QOBUZ_APP_ID),
      appSecret: localStorage.getItem(STORAGE_KEYS.QOBUZ_APP_SECRET)
    };
  }

  hasQobuzCredentials() {
    const { appId, appSecret } = this.getQobuzCredentials();
    return !!(appId && appSecret);
  }

  clearQobuzCredentials() {
    localStorage.removeItem(STORAGE_KEYS.QOBUZ_APP_ID);
    localStorage.removeItem(STORAGE_KEYS.QOBUZ_APP_SECRET);
    this.clearQobuzTokens();
  }

  // ========== Credential Profiles ==========

  /**
   * Get all credential profiles
   * @returns {Array} Array of profile objects {id, name, service, credentials}
   */
  getProfiles() {
    const profiles = localStorage.getItem(STORAGE_KEYS.CREDENTIAL_PROFILES);
    return profiles ? JSON.parse(profiles) : [];
  }

  /**
   * Save a new credential profile
   * @param {string} name - Profile name (e.g., "Work Account")
   * @param {string} service - Service type ("spotify" or "qobuz")
   * @param {object} credentials - Credentials object {clientId, clientSecret} or {appId, appSecret}
   * @returns {object} The created profile
   */
  saveProfile(name, service, credentials) {
    const profiles = this.getProfiles();
    const newProfile = {
      id: Date.now().toString(),
      name,
      service,
      credentials,
      createdAt: new Date().toISOString()
    };
    profiles.push(newProfile);
    localStorage.setItem(STORAGE_KEYS.CREDENTIAL_PROFILES, JSON.stringify(profiles));
    return newProfile;
  }

  /**
   * Get a specific profile by ID
   * @param {string} profileId - Profile ID
   * @returns {object|null} Profile object or null
   */
  getProfile(profileId) {
    const profiles = this.getProfiles();
    return profiles.find(p => p.id === profileId) || null;
  }

  /**
   * Delete a profile
   * @param {string} profileId - Profile ID to delete
   */
  deleteProfile(profileId) {
    const profiles = this.getProfiles();
    const filtered = profiles.filter(p => p.id !== profileId);
    localStorage.setItem(STORAGE_KEYS.CREDENTIAL_PROFILES, JSON.stringify(filtered));
  }

  /**
   * Update an existing profile
   * @param {string} profileId - Profile ID
   * @param {object} updates - Fields to update {name, credentials}
   */
  updateProfile(profileId, updates) {
    const profiles = this.getProfiles();
    const index = profiles.findIndex(p => p.id === profileId);
    if (index !== -1) {
      profiles[index] = { ...profiles[index], ...updates };
      localStorage.setItem(STORAGE_KEYS.CREDENTIAL_PROFILES, JSON.stringify(profiles));
    }
  }

  /**
   * Set active profile for a pane (temporary - for current session)
   * This is used to remember which profile is loaded in each pane
   * @param {string} pane - 'left' or 'right'
   * @param {string} profileId - Profile ID
   */
  setActiveProfile(pane, profileId) {
    sessionStorage.setItem(`active_profile_${pane}`, profileId);
  }

  /**
   * Get active profile for a pane
   * @param {string} pane - 'left' or 'right'
   * @returns {string|null} Profile ID or null
   */
  getActiveProfile(pane) {
    return sessionStorage.getItem(`active_profile_${pane}`);
  }

  /**
   * Clear active profile for a pane
   * @param {string} pane - 'left' or 'right'
   */
  clearActiveProfile(pane) {
    sessionStorage.removeItem(`active_profile_${pane}`);
  }

  // ========== Spotify Tokens (Session) ==========

  setSpotifyTokens(accessToken, refreshToken, expiresIn, pane = null) {
    const expiryTime = Date.now() + (expiresIn * 1000);
    sessionStorage.setItem(getPaneKey(STORAGE_KEYS.SPOTIFY_ACCESS_TOKEN, pane), accessToken);
    sessionStorage.setItem(getPaneKey(STORAGE_KEYS.SPOTIFY_REFRESH_TOKEN, pane), refreshToken);
    sessionStorage.setItem(getPaneKey(STORAGE_KEYS.SPOTIFY_TOKEN_EXPIRY, pane), expiryTime.toString());
  }

  getSpotifyTokens(pane = null) {
    return {
      accessToken: sessionStorage.getItem(getPaneKey(STORAGE_KEYS.SPOTIFY_ACCESS_TOKEN, pane)),
      refreshToken: sessionStorage.getItem(getPaneKey(STORAGE_KEYS.SPOTIFY_REFRESH_TOKEN, pane)),
      expiryTime: parseInt(sessionStorage.getItem(getPaneKey(STORAGE_KEYS.SPOTIFY_TOKEN_EXPIRY, pane)) || '0')
    };
  }

  isSpotifyTokenValid(pane = null) {
    const { accessToken, expiryTime } = this.getSpotifyTokens(pane);
    return !!(accessToken && expiryTime > Date.now());
  }

  clearSpotifyTokens(pane = null) {
    sessionStorage.removeItem(getPaneKey(STORAGE_KEYS.SPOTIFY_ACCESS_TOKEN, pane));
    sessionStorage.removeItem(getPaneKey(STORAGE_KEYS.SPOTIFY_REFRESH_TOKEN, pane));
    sessionStorage.removeItem(getPaneKey(STORAGE_KEYS.SPOTIFY_TOKEN_EXPIRY, pane));
  }

  // ========== Qobuz Tokens (Session) ==========

  setQobuzTokens(accessToken, userAuthToken) {
    sessionStorage.setItem(STORAGE_KEYS.QOBUZ_ACCESS_TOKEN, accessToken);
    if (userAuthToken) {
      sessionStorage.setItem(STORAGE_KEYS.QOBUZ_USER_AUTH_TOKEN, userAuthToken);
    }
  }

  getQobuzTokens() {
    return {
      accessToken: sessionStorage.getItem(STORAGE_KEYS.QOBUZ_ACCESS_TOKEN),
      userAuthToken: sessionStorage.getItem(STORAGE_KEYS.QOBUZ_USER_AUTH_TOKEN)
    };
  }

  clearQobuzTokens() {
    sessionStorage.removeItem(STORAGE_KEYS.QOBUZ_ACCESS_TOKEN);
    sessionStorage.removeItem(STORAGE_KEYS.QOBUZ_USER_AUTH_TOKEN);
  }

  // ========== User Preferences ==========

  setUserPreferences(preferences) {
    localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(preferences));
  }

  getUserPreferences() {
    const prefs = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
    return prefs ? JSON.parse(prefs) : { theme: 'dark' };
  }

  // ========== Cache Management ==========

  setLibraryCache(service, data) {
    const cache = this.getLibraryCache() || {};
    cache[service] = {
      data,
      timestamp: Date.now()
    };
    sessionStorage.setItem(STORAGE_KEYS.LIBRARY_CACHE, JSON.stringify(cache));
  }

  getLibraryCache(service) {
    const cache = sessionStorage.getItem(STORAGE_KEYS.LIBRARY_CACHE);
    if (!cache) return null;

    const parsed = JSON.parse(cache);
    if (service) {
      return parsed[service]?.data || null;
    }
    return parsed;
  }

  clearLibraryCache(service) {
    if (service) {
      const cache = this.getLibraryCache();
      if (cache) {
        delete cache[service];
        sessionStorage.setItem(STORAGE_KEYS.LIBRARY_CACHE, JSON.stringify(cache));
      }
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.LIBRARY_CACHE);
    }
  }

  // ========== Clear All Data ==========

  clearAllData() {
    // Clear all localStorage
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
  }

  clearAllSessionData() {
    // Clear only sessionStorage
    Object.values(STORAGE_KEYS).forEach(key => {
      sessionStorage.removeItem(key);
    });
  }
}

// Export singleton instance
export default new StorageService();

/**
 * Storage service for managing credentials and app data
 * Uses localStorage for persistent storage (profiles, preferences)
 * Uses sessionStorage for temporary session data (active tokens, cache)
 *
 * Profile shape:
 *  {
 *    id:          string,
 *    name:        string,          // user-facing label
 *    service:     'spotify' | 'qobuz',
 *    authType:    'oauth' | 'credentials' | 'mock',
 *    credentials: { appId, appSecret } | null,   // Qobuz / mock
 *    tokens:      { accessToken, refreshToken, expiresAt } | null,  // OAuth
 *    createdAt:   ISO string | null
 *  }
 */

import { MOCK_SPOTIFY_CREDENTIALS } from '../data/mockSpotifyData';
import { MOCK_SPOTIFY_CREDENTIALS_2 } from '../data/mockSpotifyData2';

// Built-in test profiles — always available in dropdowns, never persisted
const MOCK_PROFILES = [
  {
    id: 'mock_spotify_1',
    name: 'Test Account 1',
    service: 'spotify',
    authType: 'mock',
    credentials: MOCK_SPOTIFY_CREDENTIALS,
    tokens: null,
    createdAt: null,
    isMock: true,
  },
  {
    id: 'mock_spotify_2',
    name: 'Test Account 2',
    service: 'spotify',
    authType: 'mock',
    credentials: MOCK_SPOTIFY_CREDENTIALS_2,
    tokens: null,
    createdAt: null,
    isMock: true,
  },
];

const STORAGE_KEYS = {
  CREDENTIAL_PROFILES: 'credential_profiles',
  USER_PREFERENCES:    'user_preferences',

  // Session — pane-specific via getPaneKey()
  SPOTIFY_ACCESS_TOKEN:  'spotify_access_token',
  SPOTIFY_REFRESH_TOKEN: 'spotify_refresh_token',
  SPOTIFY_TOKEN_EXPIRY:  'spotify_token_expiry',
  SPOTIFY_PANE_USER:     'spotify_pane_user',
  QOBUZ_ACCESS_TOKEN:    'qobuz_access_token',
  QOBUZ_USER_AUTH_TOKEN: 'qobuz_user_auth_token',
  LIBRARY_CACHE:         'library_cache',
  TRANSFER_STATE:        'transfer_state',
};

const getPaneKey = (baseKey, pane) => (pane ? `${baseKey}_${pane}` : baseKey);

class StorageService {
  // ========== Credential Profiles ==========

  /**
   * Return all user-saved profiles plus the built-in mock profiles.
   */
  getProfiles() {
    const raw = localStorage.getItem(STORAGE_KEYS.CREDENTIAL_PROFILES);
    const saved = raw ? JSON.parse(raw) : [];
    return [...saved, ...MOCK_PROFILES];
  }

  /** Return only the user-saved profiles (no mock built-ins). */
  _getSavedProfiles() {
    const raw = localStorage.getItem(STORAGE_KEYS.CREDENTIAL_PROFILES);
    return raw ? JSON.parse(raw) : [];
  }

  /**
   * Save a new profile.
   * @param {string} name
   * @param {string} service  - 'spotify' | 'qobuz'
   * @param {object} authData - { authType, credentials?, tokens? }
   * @returns {object} The created profile
   */
  saveProfile(name, service, authData) {
    const profiles = this._getSavedProfiles();
    const profile = {
      id:          Date.now().toString(),
      name,
      service,
      authType:    authData.authType    || 'credentials',
      credentials: authData.credentials || null,
      tokens:      authData.tokens      || null,
      createdAt:   new Date().toISOString(),
    };
    profiles.push(profile);
    localStorage.setItem(STORAGE_KEYS.CREDENTIAL_PROFILES, JSON.stringify(profiles));
    return profile;
  }

  getProfile(profileId) {
    return this.getProfiles().find((p) => p.id === profileId) || null;
  }

  deleteProfile(profileId) {
    const profiles = this._getSavedProfiles().filter((p) => p.id !== profileId);
    localStorage.setItem(STORAGE_KEYS.CREDENTIAL_PROFILES, JSON.stringify(profiles));
  }

  /**
   * Update the OAuth tokens stored inside a profile (e.g. after a refresh).
   * Only applies to user-saved profiles (not mock built-ins).
   */
  updateProfileTokens(profileId, tokens) {
    const profiles = this._getSavedProfiles();
    const idx = profiles.findIndex((p) => p.id === profileId);
    if (idx !== -1) {
      profiles[idx].tokens = tokens;
      localStorage.setItem(STORAGE_KEYS.CREDENTIAL_PROFILES, JSON.stringify(profiles));
    }
  }

  // ========== Active Pane Profile ==========

  setActiveProfile(pane, profileId) {
    sessionStorage.setItem(`active_profile_${pane}`, profileId);
  }

  getActiveProfile(pane) {
    return sessionStorage.getItem(`active_profile_${pane}`);
  }

  clearActiveProfile(pane) {
    sessionStorage.removeItem(`active_profile_${pane}`);
  }

  // ========== Spotify Tokens (Session, per-pane) ==========

  setSpotifyTokens(accessToken, refreshToken, expiresIn, pane = null) {
    const expiryTime = Date.now() + expiresIn * 1000;
    sessionStorage.setItem(getPaneKey(STORAGE_KEYS.SPOTIFY_ACCESS_TOKEN,  pane), accessToken);
    if (refreshToken) {
      sessionStorage.setItem(getPaneKey(STORAGE_KEYS.SPOTIFY_REFRESH_TOKEN, pane), refreshToken);
    }
    sessionStorage.setItem(getPaneKey(STORAGE_KEYS.SPOTIFY_TOKEN_EXPIRY,   pane), expiryTime.toString());
  }

  getSpotifyTokens(pane = null) {
    return {
      accessToken:  sessionStorage.getItem(getPaneKey(STORAGE_KEYS.SPOTIFY_ACCESS_TOKEN,  pane)),
      refreshToken: sessionStorage.getItem(getPaneKey(STORAGE_KEYS.SPOTIFY_REFRESH_TOKEN, pane)),
      expiryTime:   parseInt(sessionStorage.getItem(getPaneKey(STORAGE_KEYS.SPOTIFY_TOKEN_EXPIRY, pane)) || '0'),
    };
  }

  isSpotifyTokenValid(pane = null) {
    const { accessToken, expiryTime } = this.getSpotifyTokens(pane);
    return !!(accessToken && expiryTime > Date.now());
  }

  clearSpotifyTokens(pane = null) {
    sessionStorage.removeItem(getPaneKey(STORAGE_KEYS.SPOTIFY_ACCESS_TOKEN,  pane));
    sessionStorage.removeItem(getPaneKey(STORAGE_KEYS.SPOTIFY_REFRESH_TOKEN, pane));
    sessionStorage.removeItem(getPaneKey(STORAGE_KEYS.SPOTIFY_TOKEN_EXPIRY,  pane));
    sessionStorage.removeItem(getPaneKey(STORAGE_KEYS.SPOTIFY_PANE_USER,     pane));
  }

  setCachedSpotifyUser(user, pane = null) {
    sessionStorage.setItem(getPaneKey(STORAGE_KEYS.SPOTIFY_PANE_USER, pane), JSON.stringify(user));
  }

  getCachedSpotifyUser(pane = null) {
    const raw = sessionStorage.getItem(getPaneKey(STORAGE_KEYS.SPOTIFY_PANE_USER, pane));
    return raw ? JSON.parse(raw) : null;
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
      accessToken:   sessionStorage.getItem(STORAGE_KEYS.QOBUZ_ACCESS_TOKEN),
      userAuthToken: sessionStorage.getItem(STORAGE_KEYS.QOBUZ_USER_AUTH_TOKEN),
    };
  }

  clearQobuzTokens() {
    sessionStorage.removeItem(STORAGE_KEYS.QOBUZ_ACCESS_TOKEN);
    sessionStorage.removeItem(STORAGE_KEYS.QOBUZ_USER_AUTH_TOKEN);
  }

  // ========== User Preferences ==========

  setUserPreferences(prefs) {
    localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(prefs));
  }

  getUserPreferences() {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
    return raw ? JSON.parse(raw) : { theme: 'dark' };
  }

  // ========== Library Cache ==========

  setLibraryCache(service, data) {
    const cache = this._getLibraryCacheAll() || {};
    cache[service] = { data, timestamp: Date.now() };
    sessionStorage.setItem(STORAGE_KEYS.LIBRARY_CACHE, JSON.stringify(cache));
  }

  _getLibraryCacheAll() {
    const raw = sessionStorage.getItem(STORAGE_KEYS.LIBRARY_CACHE);
    return raw ? JSON.parse(raw) : null;
  }

  getLibraryCache(service) {
    const cache = this._getLibraryCacheAll();
    if (!cache) return null;
    return service ? (cache[service]?.data || null) : cache;
  }

  clearLibraryCache(service) {
    if (service) {
      const cache = this._getLibraryCacheAll();
      if (cache) {
        delete cache[service];
        sessionStorage.setItem(STORAGE_KEYS.LIBRARY_CACHE, JSON.stringify(cache));
      }
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.LIBRARY_CACHE);
    }
  }

  // ========== Clear All ==========

  clearAllData() {
    Object.values(STORAGE_KEYS).forEach((k) => {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    });
  }

  clearAllSessionData() {
    Object.values(STORAGE_KEYS).forEach((k) => sessionStorage.removeItem(k));
  }
}

export default new StorageService();

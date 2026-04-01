/**
 * Spotify PKCE Authentication Service
 *
 * Implements Authorization Code with PKCE — no client secret required.
 *
 * Two modes:
 *  - 'setup'  : launched from the Setup Credentials modal; on callback a new
 *               saved profile is created and the user returns to the main app.
 *  - 'reauth' : launched when a saved profile's refresh token has expired and
 *               we need a fresh token set for the same profile.
 */

const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID || '';
// Spotify no longer allows 'localhost' as a redirect URI (enforced April 2025).
// For local dev, use the explicit loopback IP 127.0.0.1 instead.
// In production this resolves to the real origin automatically.
const REDIRECT_URI = import.meta.env.DEV
  ? `http://127.0.0.1:${window.location.port}/callback`
  : `${window.location.origin}/callback`;
const AUTH_ENDPOINT = 'https://accounts.spotify.com/authorize';
const TOKEN_ENDPOINT = 'https://accounts.spotify.com/api/token';

const SCOPES = [
  'user-read-private',
  'user-read-email',
  'user-library-read',
  'playlist-read-private',
  'playlist-read-collaborative',
].join(' ');

// ---------------------------------------------------------------------------
// PKCE crypto helpers
// ---------------------------------------------------------------------------

const base64urlEncode = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');

const generateCodeVerifier = () => {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return base64urlEncode(array);
};

const generateCodeChallenge = async (verifier) => {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return base64urlEncode(new Uint8Array(digest));
};

const generateState = () => {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('');
};

// ---------------------------------------------------------------------------
// Session storage keys (cleared after each callback)
// ---------------------------------------------------------------------------
const KEY_VERIFIER     = 'spotify_pkce_verifier';
const KEY_STATE        = 'spotify_pkce_state';
const KEY_MODE         = 'spotify_pkce_mode';         // 'setup' | 'reauth'
const KEY_PROFILE_NAME = 'spotify_pkce_profile_name'; // used in setup mode
const KEY_PROFILE_ID   = 'spotify_pkce_profile_id';   // used in reauth mode

// ---------------------------------------------------------------------------
// Exported service
// ---------------------------------------------------------------------------

const spotifyAuth = {
  /**
   * Start the PKCE OAuth flow.
   *
   * @param {object} options
   * @param {string} options.mode         - 'setup' | 'reauth'
   * @param {string} [options.profileName] - Account label (setup mode)
   * @param {string} [options.profileId]   - Existing profile ID (reauth mode)
   */
  async initiateLogin({ mode = 'setup', profileName = '', profileId = '' } = {}) {
    if (!CLIENT_ID) {
      throw new Error(
        'Spotify Client ID not configured. Add VITE_SPOTIFY_CLIENT_ID to your .env file.'
      );
    }

    const verifier  = generateCodeVerifier();
    const challenge = await generateCodeChallenge(verifier);
    const state     = generateState();

    sessionStorage.setItem(KEY_VERIFIER,     verifier);
    sessionStorage.setItem(KEY_STATE,        state);
    sessionStorage.setItem(KEY_MODE,         mode);
    if (profileName) sessionStorage.setItem(KEY_PROFILE_NAME, profileName);
    if (profileId)   sessionStorage.setItem(KEY_PROFILE_ID,   profileId);

    const params = new URLSearchParams({
      client_id:             CLIENT_ID,
      response_type:         'code',
      redirect_uri:          REDIRECT_URI,
      scope:                 SCOPES,
      state,
      code_challenge_method: 'S256',
      code_challenge:        challenge,
    });

    window.location.href = `${AUTH_ENDPOINT}?${params.toString()}`;
  },

  /**
   * Complete the PKCE flow after Spotify redirects back.
   * Returns the tokens plus the mode context so the caller knows what to do.
   *
   * @returns {Promise<{mode, profileName, profileId, accessToken, refreshToken, expiresIn}>}
   */
  async handleCallback(code, returnedState) {
    const savedState  = sessionStorage.getItem(KEY_STATE);
    const verifier    = sessionStorage.getItem(KEY_VERIFIER);
    const mode        = sessionStorage.getItem(KEY_MODE)         || 'setup';
    const profileName = sessionStorage.getItem(KEY_PROFILE_NAME) || '';
    const profileId   = sessionStorage.getItem(KEY_PROFILE_ID)   || '';

    // Clean up regardless of outcome
    [KEY_VERIFIER, KEY_STATE, KEY_MODE, KEY_PROFILE_NAME, KEY_PROFILE_ID]
      .forEach((k) => sessionStorage.removeItem(k));

    if (returnedState !== savedState) {
      throw new Error('OAuth state mismatch — possible CSRF. Please try again.');
    }
    if (!verifier) {
      throw new Error('PKCE verifier missing. Please restart the login flow.');
    }

    const body = new URLSearchParams({
      grant_type:    'authorization_code',
      code,
      redirect_uri:  REDIRECT_URI,
      client_id:     CLIENT_ID,
      code_verifier: verifier,
    });

    const response = await fetch(TOKEN_ENDPOINT, {
      method:  'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body:    body.toString(),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error_description || `Token exchange failed (${response.status})`);
    }

    const data = await response.json();

    return {
      mode,
      profileName,
      profileId,
      accessToken:  data.access_token,
      refreshToken: data.refresh_token,
      expiresIn:    data.expires_in, // seconds
    };
  },

  /**
   * Silently refresh an access token using a refresh token.
   */
  async refreshAccessToken(refreshToken) {
    const body = new URLSearchParams({
      grant_type:    'refresh_token',
      refresh_token: refreshToken,
      client_id:     CLIENT_ID,
    });

    const response = await fetch(TOKEN_ENDPOINT, {
      method:  'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body:    body.toString(),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error_description || `Token refresh failed (${response.status})`);
    }

    const data = await response.json();
    return {
      accessToken:  data.access_token,
      refreshToken: data.refresh_token || refreshToken,
      expiresIn:    data.expires_in,
    };
  },

  isCallbackUrl() {
    const p = new URLSearchParams(window.location.search);
    return p.has('code') && p.has('state');
  },

  getCallbackParams() {
    const p = new URLSearchParams(window.location.search);
    return { code: p.get('code'), state: p.get('state'), error: p.get('error') };
  },

  isConfigured() {
    return !!CLIENT_ID;
  },
};

export default spotifyAuth;

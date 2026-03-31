/**
 * Spotify PKCE Authentication Service
 *
 * Implements the Authorization Code with PKCE flow.
 * No client secret is required — only a Client ID registered in the
 * Spotify Developer Dashboard with the redirect URI whitelisted.
 *
 * Flow:
 *  1. generateCodeVerifier + generateCodeChallenge
 *  2. redirect user to Spotify /authorize with code_challenge
 *  3. Spotify redirects back to /callback?code=...&state=...
 *  4. exchangeCodeForToken(code, verifier) — no secret needed
 *  5. Store access_token, refresh_token in sessionStorage per-pane
 */

// ---------------------------------------------------------------------------
// Config — set VITE_SPOTIFY_CLIENT_ID in your .env file
// ---------------------------------------------------------------------------
const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID || '';
const REDIRECT_URI = `${window.location.origin}/callback`;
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
// PKCE helpers
// ---------------------------------------------------------------------------

/** Generate a cryptographically random code verifier (43-128 chars, URL-safe). */
const generateCodeVerifier = () => {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return base64urlEncode(array);
};

/** SHA-256 hash of the verifier, base64url encoded. */
const generateCodeChallenge = async (verifier) => {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return base64urlEncode(new Uint8Array(digest));
};

const base64urlEncode = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');

/** Generate a random state string to prevent CSRF. */
const generateState = () => {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('');
};

// ---------------------------------------------------------------------------
// Session storage keys
// ---------------------------------------------------------------------------
const PKCE_VERIFIER_KEY = 'spotify_pkce_verifier';
const PKCE_STATE_KEY = 'spotify_pkce_state';
const PKCE_PANE_KEY = 'spotify_pkce_pane';

// ---------------------------------------------------------------------------
// Main auth service
// ---------------------------------------------------------------------------

const spotifyAuth = {
  /**
   * Kick off the PKCE OAuth flow for a given pane.
   * Generates verifier/challenge, stores them in sessionStorage, then
   * redirects the browser to Spotify's authorization page.
   *
   * @param {string} pane - 'left' | 'right'
   */
  async initiateLogin(pane = 'left') {
    if (!CLIENT_ID) {
      throw new Error(
        'Spotify Client ID not configured. Set VITE_SPOTIFY_CLIENT_ID in your .env file.'
      );
    }

    const verifier = generateCodeVerifier();
    const challenge = await generateCodeChallenge(verifier);
    const state = generateState();

    // Persist verifier + state so we can use them after the redirect
    sessionStorage.setItem(PKCE_VERIFIER_KEY, verifier);
    sessionStorage.setItem(PKCE_STATE_KEY, state);
    sessionStorage.setItem(PKCE_PANE_KEY, pane);

    const params = new URLSearchParams({
      client_id: CLIENT_ID,
      response_type: 'code',
      redirect_uri: REDIRECT_URI,
      scope: SCOPES,
      state,
      code_challenge_method: 'S256',
      code_challenge: challenge,
    });

    window.location.href = `${AUTH_ENDPOINT}?${params.toString()}`;
  },

  /**
   * Handle the callback from Spotify.
   * Validates state, exchanges the authorization code for tokens,
   * and returns { pane, accessToken, refreshToken, expiresIn }.
   *
   * @param {string} code - Authorization code from the URL
   * @param {string} returnedState - State param from the URL
   * @returns {Promise<{pane: string, accessToken: string, refreshToken: string, expiresIn: number}>}
   */
  async handleCallback(code, returnedState) {
    const savedState = sessionStorage.getItem(PKCE_STATE_KEY);
    const verifier = sessionStorage.getItem(PKCE_VERIFIER_KEY);
    const pane = sessionStorage.getItem(PKCE_PANE_KEY) || 'left';

    // Clean up PKCE session keys regardless of outcome
    sessionStorage.removeItem(PKCE_STATE_KEY);
    sessionStorage.removeItem(PKCE_VERIFIER_KEY);
    sessionStorage.removeItem(PKCE_PANE_KEY);

    if (returnedState !== savedState) {
      throw new Error('OAuth state mismatch — possible CSRF attack. Please try again.');
    }

    if (!verifier) {
      throw new Error('PKCE code verifier missing. Please start the login flow again.');
    }

    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI,
      client_id: CLIENT_ID,
      code_verifier: verifier,
    });

    const response = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error_description || `Token exchange failed (${response.status})`);
    }

    const data = await response.json();

    return {
      pane,
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in, // seconds
    };
  },

  /**
   * Refresh an expired access token using a stored refresh token.
   *
   * @param {string} refreshToken
   * @returns {Promise<{accessToken: string, refreshToken: string, expiresIn: number}>}
   */
  async refreshAccessToken(refreshToken) {
    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: CLIENT_ID,
    });

    const response = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error_description || `Token refresh failed (${response.status})`);
    }

    const data = await response.json();

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken, // Spotify may or may not rotate
      expiresIn: data.expires_in,
    };
  },

  /** Check whether the URL contains a Spotify OAuth callback. */
  isCallbackUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.has('code') && params.has('state');
  },

  /** Extract code + state from the current URL. */
  getCallbackParams() {
    const params = new URLSearchParams(window.location.search);
    return {
      code: params.get('code'),
      state: params.get('state'),
      error: params.get('error'),
    };
  },

  /** Whether a Client ID has been configured. */
  isConfigured() {
    return !!CLIENT_ID;
  },

  getRedirectUri() {
    return REDIRECT_URI;
  },
};

export default spotifyAuth;

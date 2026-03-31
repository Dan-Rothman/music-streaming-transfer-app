import React, { useEffect, useState } from 'react';
import spotifyAuth from '../../services/spotifyAuth';
import storageService from '../../services/storage';

/**
 * Handles the Spotify OAuth PKCE callback.
 *
 * - setup mode:  saves a new OAuth profile with the returned tokens,
 *                then returns to the main app.
 * - reauth mode: updates an existing profile's tokens.
 */
const SpotifyCallback = () => {
  const [status, setStatus] = useState('Completing Spotify login...');
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleCallback = async () => {
      const { code, state, error: oauthError } = spotifyAuth.getCallbackParams();

      if (oauthError) {
        setError(`Spotify denied access: ${oauthError}`);
        return;
      }
      if (!code || !state) {
        setError('Invalid callback — missing authorization code.');
        return;
      }

      try {
        const { mode, profileName, profileId, accessToken, refreshToken, expiresIn } =
          await spotifyAuth.handleCallback(code, state);

        const tokens = {
          accessToken,
          refreshToken,
          expiresAt: Date.now() + expiresIn * 1000,
        };

        if (mode === 'setup') {
          // Create a new saved profile with the OAuth tokens
          storageService.saveProfile(profileName || 'Spotify Account', 'spotify', {
            authType: 'oauth',
            tokens,
          });
        } else if (mode === 'reauth' && profileId) {
          // Refresh tokens for an existing profile
          storageService.updateProfileTokens(profileId, tokens);
        }

        // Notify pane dropdowns
        window.dispatchEvent(new Event('profilesUpdated'));
        setStatus('Account added! Redirecting...');

        setTimeout(() => {
          window.location.href = window.location.origin;
        }, 800);
      } catch (err) {
        console.error('Spotify callback error:', err);
        setError(err.message || 'Authentication failed. Please try again.');
      }
    };

    handleCallback();
  }, []);

  return (
    <div className="flex items-center justify-center h-screen bg-gray-900">
      <div className="bg-gray-800 rounded-lg p-8 max-w-md w-full mx-4 text-center shadow-xl">
        <div className="text-4xl mb-4">🎵</div>

        {error ? (
          <>
            <h2 className="text-xl font-semibold text-red-400 mb-3">Login Failed</h2>
            <p className="text-gray-300 mb-6 text-sm">{error}</p>
            <button
              onClick={() => (window.location.href = window.location.origin)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded transition-colors"
            >
              Back to App
            </button>
          </>
        ) : (
          <>
            <h2 className="text-xl font-semibold text-gray-100 mb-4">{status}</h2>
            <div className="flex justify-center">
              <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SpotifyCallback;

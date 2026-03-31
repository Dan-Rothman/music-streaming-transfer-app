import React, { useEffect, useState } from 'react';
import spotifyAuth from '../../services/spotifyAuth';
import storageService from '../../services/storage';

/**
 * Handles the Spotify OAuth PKCE callback.
 * Exchanges the authorization code for tokens, stores them, then
 * navigates back to the main app (clearing the ?code=... from the URL).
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
        const { pane, accessToken, refreshToken, expiresIn } =
          await spotifyAuth.handleCallback(code, state);

        storageService.setSpotifyTokens(accessToken, refreshToken, expiresIn, pane);
        storageService.setActiveProfile(pane, 'spotify-oauth');

        setStatus('Login successful! Redirecting...');

        // Clean the callback params from the URL and go back to the main app
        const cleanUrl = window.location.origin + window.location.pathname.replace('/callback', '') || '/';
        window.history.replaceState({}, document.title, cleanUrl || '/');

        // Small delay so the user sees the success message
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
            <p className="text-gray-300 mb-6">{error}</p>
            <button
              onClick={() => (window.location.href = window.location.origin)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded transition-colors"
            >
              Back to App
            </button>
          </>
        ) : (
          <>
            <h2 className="text-xl font-semibold text-gray-100 mb-3">{status}</h2>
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

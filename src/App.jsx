import React, { useEffect, useState } from 'react';
import MainLayout from './components/layout/MainLayout';
import SpotifyCallback from './components/auth/SpotifyCallback';
import spotifyAuth from './services/spotifyAuth';

function App() {
  const [isCallback, setIsCallback] = useState(false);

  useEffect(() => {
    // Detect if we're landing on the OAuth callback URL
    if (spotifyAuth.isCallbackUrl()) {
      setIsCallback(true);
    }
  }, []);

  if (isCallback) {
    return <SpotifyCallback />;
  }

  return <MainLayout />;
}

export default App;

import React, { useState, useEffect } from 'react';
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { FaTimes, FaTrash, FaSpotify } from 'react-icons/fa';
import storageService from '../../services/storage';
import spotifyAuth from '../../services/spotifyAuth';

const SERVICE_OPTIONS = [
  { value: 'spotify', label: 'Spotify' },
  { value: 'qobuz',   label: 'Qobuz'   },
];

const CredentialsSetup = ({ isOpen, onClose }) => {
  const [profiles, setProfiles] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedService, setSelectedService] = useState('spotify');

  // Spotify form
  const [spotifyName, setSpotifyName] = useState('');
  const [spotifyError, setSpotifyError] = useState('');

  // Qobuz form
  const [qobuzName, setQobuzName] = useState('');
  const [qobuzAppId, setQobuzAppId] = useState('');
  const [qobuzAppSecret, setQobuzAppSecret] = useState('');
  const [qobuzError, setQobuzError] = useState('');

  useEffect(() => {
    if (isOpen) loadProfiles();
  }, [isOpen]);

  const loadProfiles = () => {
    // Only show user-saved profiles (not built-in mocks) in this list
    const all = storageService._getSavedProfiles();
    setProfiles(all);
  };

  const resetForm = () => {
    setSpotifyName('');
    setSpotifyError('');
    setQobuzName('');
    setQobuzAppId('');
    setQobuzAppSecret('');
    setQobuzError('');
    setShowAddForm(false);
    setSelectedService('spotify');
  };

  // ---- Spotify: launch PKCE login ----------------------------------------

  const handleSpotifyLogin = async () => {
    const name = spotifyName.trim();
    if (!name) {
      setSpotifyError('Please enter an account name first.');
      return;
    }
    if (!spotifyAuth.isConfigured()) {
      setSpotifyError(
        'Spotify Client ID not configured. Add VITE_SPOTIFY_CLIENT_ID to your .env file.'
      );
      return;
    }
    setSpotifyError('');
    try {
      await spotifyAuth.initiateLogin({ mode: 'setup', profileName: name });
      // Browser redirects — nothing after this line runs
    } catch (err) {
      setSpotifyError(err.message || 'Failed to start Spotify login.');
    }
  };

  // ---- Qobuz: save credentials -------------------------------------------

  const handleQobuzSave = () => {
    const name = qobuzName.trim();
    if (!name) {
      setQobuzError('Please enter an account name.');
      return;
    }
    if (!qobuzAppId.trim() || !qobuzAppSecret.trim()) {
      setQobuzError('App ID and App Secret are required.');
      return;
    }
    setQobuzError('');

    storageService.saveProfile(name, 'qobuz', {
      authType: 'credentials',
      credentials: { appId: qobuzAppId.trim(), appSecret: qobuzAppSecret.trim() },
    });

    loadProfiles();
    window.dispatchEvent(new Event('profilesUpdated'));
    resetForm();
  };

  // ---- Delete ------------------------------------------------------------

  const handleDelete = (profileId, profileName) => {
    if (confirm(`Delete profile "${profileName}"?`)) {
      storageService.deleteProfile(profileId);
      loadProfiles();
      window.dispatchEvent(new Event('profilesUpdated'));
    }
  };

  // ---- Render ------------------------------------------------------------

  const serviceLabel = (service) =>
    SERVICE_OPTIONS.find((s) => s.value === service)?.label || service;

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/70" aria-hidden="true" />

      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel className="w-full max-w-2xl max-h-[90vh] bg-gray-800 rounded-lg shadow-xl flex flex-col">

          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700 flex-shrink-0">
            <DialogTitle className="text-xl font-semibold text-gray-100">
              Setup Credentials
            </DialogTitle>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-200 transition-colors">
              <FaTimes className="text-xl" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto flex-1 space-y-6">

            {/* Saved profiles list */}
            <div>
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-3">
                Saved Accounts
              </h3>

              {profiles.length === 0 ? (
                <div className="bg-gray-700/40 rounded-lg p-4 text-center text-gray-500 text-sm">
                  No accounts saved yet. Add one below.
                </div>
              ) : (
                <div className="space-y-2">
                  {profiles.map((profile) => (
                    <div
                      key={profile.id}
                      className="bg-gray-700 rounded-lg px-4 py-3 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        {profile.service === 'spotify' && (
                          <FaSpotify className="text-green-400 text-lg flex-shrink-0" />
                        )}
                        <div>
                          <p className="font-medium text-gray-100 text-sm">{profile.name}</p>
                          <p className="text-xs text-gray-500">
                            {serviceLabel(profile.service)}
                            {profile.authType === 'oauth' && ' · OAuth'}
                            {profile.authType === 'credentials' && ' · Credentials'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDelete(profile.id, profile.name)}
                        className="text-red-400 hover:text-red-300 transition-colors p-1.5"
                        title="Remove account"
                      >
                        <FaTrash className="text-sm" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add account form */}
            {!showAddForm ? (
              <button
                onClick={() => setShowAddForm(true)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded transition-colors"
              >
                + Add Account
              </button>
            ) : (
              <div className="bg-gray-700/40 border border-gray-600 rounded-lg p-5 space-y-4">
                <h3 className="text-base font-medium text-gray-100">Add New Account</h3>

                {/* Service selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">
                    Service
                  </label>
                  <select
                    value={selectedService}
                    onChange={(e) => {
                      setSelectedService(e.target.value);
                      setSpotifyError('');
                      setQobuzError('');
                    }}
                    className="w-full bg-gray-700 text-gray-100 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {SERVICE_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>

                {/* ---- Spotify form ---- */}
                {selectedService === 'spotify' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">
                        Account Name *
                      </label>
                      <input
                        type="text"
                        value={spotifyName}
                        onChange={(e) => setSpotifyName(e.target.value)}
                        placeholder="e.g. Personal, Work"
                        className="w-full bg-gray-700 text-gray-100 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="bg-gray-700/50 rounded-lg p-3 text-sm text-gray-400">
                      Spotify uses secure OAuth — no Client ID or secret needed from you.
                      Clicking the button below will open Spotify's login page.
                    </div>

                    {spotifyError && (
                      <p className="text-sm text-red-400">{spotifyError}</p>
                    )}

                    <div className="flex gap-3">
                      <button
                        onClick={handleSpotifyLogin}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded transition-colors flex items-center justify-center gap-2"
                      >
                        <FaSpotify />
                        Login with Spotify
                      </button>
                      <button
                        onClick={resetForm}
                        className="bg-gray-600 hover:bg-gray-500 text-white font-medium py-2 px-4 rounded transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* ---- Qobuz form ---- */}
                {selectedService === 'qobuz' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">
                        Account Name *
                      </label>
                      <input
                        type="text"
                        value={qobuzName}
                        onChange={(e) => setQobuzName(e.target.value)}
                        placeholder="e.g. Personal, Work"
                        className="w-full bg-gray-700 text-gray-100 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">
                        App ID *
                      </label>
                      <input
                        type="text"
                        value={qobuzAppId}
                        onChange={(e) => setQobuzAppId(e.target.value)}
                        placeholder="Qobuz App ID"
                        className="w-full bg-gray-700 text-gray-100 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">
                        App Secret *
                      </label>
                      <input
                        type="password"
                        value={qobuzAppSecret}
                        onChange={(e) => setQobuzAppSecret(e.target.value)}
                        placeholder="Qobuz App Secret"
                        className="w-full bg-gray-700 text-gray-100 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {qobuzError && (
                      <p className="text-sm text-red-400">{qobuzError}</p>
                    )}

                    <div className="flex gap-3">
                      <button
                        onClick={handleQobuzSave}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors"
                      >
                        Save Account
                      </button>
                      <button
                        onClick={resetForm}
                        className="bg-gray-600 hover:bg-gray-500 text-white font-medium py-2 px-4 rounded transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end p-5 border-t border-gray-700 flex-shrink-0">
            <button
              onClick={onClose}
              className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-6 rounded transition-colors"
            >
              Close
            </button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
};

export default CredentialsSetup;

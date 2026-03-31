import React, { useState, useEffect } from 'react';
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { FaTimes, FaTrash, FaPlus } from 'react-icons/fa';
import storageService from '../../services/storage';

/**
 * Credentials modal — currently used for Qobuz only.
 * Spotify authentication is handled via the PKCE OAuth flow directly in each pane.
 */
const CredentialsSetup = ({ isOpen, onClose }) => {
  const [profiles, setProfiles] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newProfileName, setNewProfileName] = useState('');
  const [newAppId, setNewAppId] = useState('');
  const [newAppSecret, setNewAppSecret] = useState('');

  useEffect(() => {
    if (isOpen) loadProfiles();
  }, [isOpen]);

  const loadProfiles = () => {
    // Only show Qobuz profiles
    const all = storageService.getProfiles();
    setProfiles(all.filter((p) => p.service === 'qobuz'));
    window.dispatchEvent(new Event('profilesUpdated'));
  };

  const handleAddProfile = () => {
    if (!newProfileName.trim()) {
      alert('Please enter a profile name');
      return;
    }
    if (!newAppId || !newAppSecret) {
      alert('Please fill in App ID and App Secret');
      return;
    }

    storageService.saveProfile(newProfileName, 'qobuz', {
      appId: newAppId,
      appSecret: newAppSecret,
    });

    setNewProfileName('');
    setNewAppId('');
    setNewAppSecret('');
    setShowAddForm(false);
    loadProfiles();
    alert(`Profile "${newProfileName}" saved successfully!`);
  };

  const handleDeleteProfile = (profileId, profileName) => {
    if (confirm(`Delete profile "${profileName}"?`)) {
      storageService.deleteProfile(profileId);
      loadProfiles();
    }
  };

  const handleCancelAdd = () => {
    setNewProfileName('');
    setNewAppId('');
    setNewAppSecret('');
    setShowAddForm(false);
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/70" aria-hidden="true" />

      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel className="w-full max-w-2xl max-h-[90vh] bg-gray-800 rounded-lg shadow-xl flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700 flex-shrink-0">
            <DialogTitle className="text-xl font-semibold text-gray-100">
              Service Credentials
            </DialogTitle>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-200 transition-colors">
              <FaTimes className="text-xl" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto flex-1">
            {/* Spotify info */}
            <div className="mb-6 bg-green-900/20 border border-green-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-green-400 font-medium">Spotify</span>
                <span className="text-xs bg-green-800 text-green-200 px-2 py-0.5 rounded-full">
                  OAuth — no credentials needed
                </span>
              </div>
              <p className="text-sm text-gray-400">
                Spotify uses secure OAuth login. Click{' '}
                <span className="text-green-400 font-medium">Connect with Spotify</span> in either
                pane to log in directly — no Client ID or secret required.
              </p>
            </div>

            {/* Qobuz profiles */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-100 mb-3">Qobuz Profiles</h3>

              {profiles.length === 0 ? (
                <div className="bg-gray-700/50 rounded-lg p-4 text-center text-gray-400">
                  No Qobuz profiles saved yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {profiles.map((profile) => (
                    <div
                      key={profile.id}
                      className="bg-gray-700 rounded-lg p-4 flex items-center justify-between"
                    >
                      <div>
                        <span className="font-medium text-gray-100">{profile.name}</span>
                        <div className="text-xs text-gray-500 mt-0.5">
                          App ID: {profile.credentials.appId}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteProfile(profile.id, profile.name)}
                        className="text-red-400 hover:text-red-300 transition-colors p-2"
                        title="Delete profile"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add new Qobuz profile */}
            {!showAddForm ? (
              <button
                onClick={() => setShowAddForm(true)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded transition-colors flex items-center justify-center gap-2"
              >
                <FaPlus />
                Add Qobuz Profile
              </button>
            ) : (
              <div className="bg-gray-700/50 rounded-lg p-4">
                <h3 className="text-lg font-medium text-gray-100 mb-4">New Qobuz Profile</h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Profile Name *
                    </label>
                    <input
                      type="text"
                      value={newProfileName}
                      onChange={(e) => setNewProfileName(e.target.value)}
                      placeholder="e.g., Personal, Work"
                      className="w-full bg-gray-700 text-gray-100 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      App ID *
                    </label>
                    <input
                      type="text"
                      value={newAppId}
                      onChange={(e) => setNewAppId(e.target.value)}
                      placeholder="Qobuz App ID"
                      className="w-full bg-gray-700 text-gray-100 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      App Secret *
                    </label>
                    <input
                      type="password"
                      value={newAppSecret}
                      onChange={(e) => setNewAppSecret(e.target.value)}
                      placeholder="Qobuz App Secret"
                      className="w-full bg-gray-700 text-gray-100 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={handleAddProfile}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded transition-colors"
                    >
                      Save Profile
                    </button>
                    <button
                      onClick={handleCancelAdd}
                      className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end p-6 border-t border-gray-700 flex-shrink-0">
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

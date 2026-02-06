import React, { useState, useEffect } from 'react';
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { FaTimes, FaSpotify, FaTrash, FaPlus } from 'react-icons/fa';
import storageService from '../../services/storage';

const CredentialsSetup = ({ isOpen, onClose }) => {
  const [profiles, setProfiles] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);

  // New profile form state
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileService, setNewProfileService] = useState('spotify');
  const [newClientId, setNewClientId] = useState('');
  const [newClientSecret, setNewClientSecret] = useState('');

  // Load profiles when modal opens
  useEffect(() => {
    if (isOpen) {
      loadProfiles();
    }
  }, [isOpen]);

  const loadProfiles = () => {
    const loadedProfiles = storageService.getProfiles();
    setProfiles(loadedProfiles);
    // Notify other components that profiles have been updated
    window.dispatchEvent(new Event('profilesUpdated'));
  };

  const handleAddProfile = () => {
    if (!newProfileName.trim()) {
      alert('Please enter a profile name');
      return;
    }

    if (!newClientId || !newClientSecret) {
      alert('Please fill in all credential fields');
      return;
    }

    // Save the profile
    const credentials = {
      clientId: newClientId,
      clientSecret: newClientSecret
    };

    storageService.saveProfile(newProfileName, newProfileService, credentials);

    // Reset form
    setNewProfileName('');
    setNewClientId('');
    setNewClientSecret('');
    setShowAddForm(false);

    // Reload profiles
    loadProfiles();
    alert(`Profile "${newProfileName}" saved successfully!`);
  };

  const handleDeleteProfile = (profileId, profileName) => {
    if (confirm(`Are you sure you want to delete the profile "${profileName}"?`)) {
      storageService.deleteProfile(profileId);
      loadProfiles();
    }
  };

  const handleCancelAdd = () => {
    setNewProfileName('');
    setNewClientId('');
    setNewClientSecret('');
    setShowAddForm(false);
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/70" aria-hidden="true" />

      {/* Full-screen container */}
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel className="w-full max-w-3xl max-h-[90vh] bg-gray-800 rounded-lg shadow-xl flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700 flex-shrink-0">
            <DialogTitle className="text-xl font-semibold text-gray-100">
              Credential Profiles
            </DialogTitle>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-200 transition-colors"
            >
              <FaTimes className="text-xl" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto flex-1">
            {/* Existing Profiles */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-100 mb-3">
                Saved Profiles
              </h3>

              {profiles.length === 0 ? (
                <div className="bg-gray-700/50 rounded-lg p-4 text-center text-gray-400">
                  No profiles saved yet. Create one to get started!
                </div>
              ) : (
                <div className="space-y-2">
                  {profiles.map((profile) => (
                    <div
                      key={profile.id}
                      className="bg-gray-700 rounded-lg p-4 flex items-center justify-between"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <FaSpotify className="text-green-400" />
                          <span className="font-medium text-gray-100">
                            {profile.name}
                          </span>
                          <span className="text-sm text-gray-400">
                            ({profile.service.charAt(0).toUpperCase() + profile.service.slice(1)})
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          Client ID: {profile.credentials.clientId}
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

            {/* Add New Profile */}
            {!showAddForm ? (
              <button
                onClick={() => setShowAddForm(true)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded transition-colors flex items-center justify-center gap-2"
              >
                <FaPlus />
                Add New Profile
              </button>
            ) : (
              <div className="bg-gray-700/50 rounded-lg p-4">
                <h3 className="text-lg font-medium text-gray-100 mb-4">
                  Create New Profile
                </h3>

                <div className="space-y-4">
                  {/* Profile Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Profile Name *
                    </label>
                    <input
                      type="text"
                      value={newProfileName}
                      onChange={(e) => setNewProfileName(e.target.value)}
                      placeholder="e.g., Work Account, Personal, etc."
                      className="w-full bg-gray-700 text-gray-100 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Service Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Service *
                    </label>
                    <select
                      value={newProfileService}
                      onChange={(e) => setNewProfileService(e.target.value)}
                      className="w-full bg-gray-700 text-gray-100 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="spotify">Spotify</option>
                      <option value="qobuz">Qobuz</option>
                    </select>
                  </div>

                  {/* Client ID */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Client ID *
                    </label>
                    <input
                      type="text"
                      value={newClientId}
                      onChange={(e) => setNewClientId(e.target.value)}
                      placeholder="Enter your Client ID"
                      className="w-full bg-gray-700 text-gray-100 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Client Secret */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Client Secret *
                    </label>
                    <input
                      type="password"
                      value={newClientSecret}
                      onChange={(e) => setNewClientSecret(e.target.value)}
                      placeholder="Enter your Client Secret"
                      className="w-full bg-gray-700 text-gray-100 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Buttons */}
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

            {/* Help Text */}
            <div className="mt-6 bg-blue-900/30 border border-blue-700 rounded-lg p-4">
              <p className="text-sm text-blue-300">
                <strong>Tip:</strong> Create multiple profiles to easily switch between different accounts.
                For example, create "Work (Spotify)" and "Personal (Spotify)" to manage separate accounts.
              </p>
            </div>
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

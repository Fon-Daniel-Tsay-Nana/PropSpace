import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/authApi';
import InputField from '../components/InputField';
import ErrorBanner from '../components/ErrorBanner';

const Profile = () => {
  const { currentUser } = useAuth();
  
  // ─── Profile Update State ───
  const [profileData, setProfileData] = useState({
    username: '',
    phone: '',
    avatarUrl: ''
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileApiError, setProfileApiError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // ─── Password Update State ───
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordApiError, setPasswordApiError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Rehydrate profile form when user loads
  useEffect(() => {
    if (currentUser) {
      setProfileData({
        username: currentUser.username || '',
        phone: currentUser.phone || '',
        avatarUrl: currentUser.avatarUrl || ''
      });
    }
  }, [currentUser]);

  // ─── Profile Handlers ────────────────────────────────────────────────────────
  
  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
    if (profileErrors[e.target.name]) {
      setProfileErrors({ ...profileErrors, [e.target.name]: null });
    }
    setProfileSuccess(''); // clear success message on typing
  };

  const validateProfile = () => {
    const errors = {};
    if (!profileData.username.trim()) {
      errors.username = 'Username is required';
    } else if (profileData.username.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }
    
    if (profileData.avatarUrl && profileData.avatarUrl.trim() !== '') {
      try {
        new URL(profileData.avatarUrl);
      } catch (e) {
        errors.avatarUrl = 'Must be a valid URL (e.g. https://...)';
      }
    }

    setProfileErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileApiError('');
    setProfileSuccess('');
    
    if (!validateProfile()) return;

    setUpdatingProfile(true);
    try {
      await authApi.updateProfile({
        username: profileData.username.trim(),
        phone: profileData.phone.trim() || undefined,
        avatarUrl: profileData.avatarUrl.trim() || undefined
      });
      setProfileSuccess('Profile details updated successfully!');
    } catch (err) {
      setProfileApiError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  // ─── Password Handlers ───────────────────────────────────────────────────────
  
  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    if (passwordErrors[e.target.name]) {
      setPasswordErrors({ ...passwordErrors, [e.target.name]: null });
    }
    setPasswordSuccess(''); // clear success message on typing
  };

  const validatePassword = () => {
    const errors = {};
    if (!passwordData.oldPassword) {
      errors.oldPassword = 'Current password is required';
    }
    if (!passwordData.newPassword) {
      errors.newPassword = 'New password is required';
    } else if (passwordData.newPassword.length < 8) {
      errors.newPassword = 'Password must be at least 8 characters';
    }
    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      errors.confirmNewPassword = 'Passwords do not match';
    }

    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordApiError('');
    setPasswordSuccess('');

    if (!validatePassword()) return;

    setUpdatingPassword(true);
    try {
      await authApi.changePassword({
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword
      });
      setPasswordSuccess('Your password has been changed securely.');
      // Clear sensitive fields on success
      setPasswordData({ oldPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      setPasswordApiError(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">Account Settings</h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage your public profile and secure your account credentials.
          </p>
        </div>

        <div className="space-y-8">
          
          {/* ─── Profile Section ─── */}
          <section className="bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-6 sm:p-10">
              <h2 className="text-xl font-bold text-slate-900 border-b border-slate-200 pb-2 mb-6">
                Public Profile
              </h2>
              
              <ErrorBanner message={profileApiError} />
              {profileSuccess && (
                <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 mb-6 rounded-r-md">
                  <p className="text-sm text-emerald-700 font-bold">{profileSuccess}</p>
                </div>
              )}

              <form onSubmit={handleProfileSubmit} noValidate>
                <div className="space-y-5">
                  <InputField
                    label="Username"
                    name="username"
                    type="text"
                    value={profileData.username}
                    onChange={handleProfileChange}
                    error={profileErrors.username}
                  />
                  
                  <InputField
                    label="Phone Number"
                    name="phone"
                    type="tel"
                    value={profileData.phone}
                    onChange={handleProfileChange}
                    error={profileErrors.phone}
                  />
                  
                  <InputField
                    label="Avatar URL"
                    name="avatarUrl"
                    type="url"
                    value={profileData.avatarUrl}
                    onChange={handleProfileChange}
                    error={profileErrors.avatarUrl}
                    placeholder="https://example.com/avatar.jpg"
                  />
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="submit"
                    disabled={updatingProfile}
                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-sm disabled:opacity-50 transition-colors"
                  >
                    {updatingProfile ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* ─── Password Section ─── */}
          <section className="bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-6 sm:p-10">
              <h2 className="text-xl font-bold text-slate-900 border-b border-slate-200 pb-2 mb-6">
                Change Password
              </h2>
              
              <ErrorBanner message={passwordApiError} />
              {passwordSuccess && (
                <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 mb-6 rounded-r-md">
                  <p className="text-sm text-emerald-700 font-bold">{passwordSuccess}</p>
                </div>
              )}

              <form onSubmit={handlePasswordSubmit} noValidate>
                <div className="space-y-5">
                  <InputField
                    label="Current Password"
                    name="oldPassword"
                    type="password"
                    value={passwordData.oldPassword}
                    onChange={handlePasswordChange}
                    error={passwordErrors.oldPassword}
                  />
                  
                  <InputField
                    label="New Password"
                    name="newPassword"
                    type="password"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    error={passwordErrors.newPassword}
                  />
                  
                  <InputField
                    label="Confirm New Password"
                    name="confirmNewPassword"
                    type="password"
                    value={passwordData.confirmNewPassword}
                    onChange={handlePasswordChange}
                    error={passwordErrors.confirmNewPassword}
                  />
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="submit"
                    disabled={updatingPassword}
                    className="px-6 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg shadow-sm disabled:opacity-50 transition-colors"
                  >
                    {updatingPassword ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default Profile;

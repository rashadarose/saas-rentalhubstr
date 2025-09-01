'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '../../contexts/SessionContext';
import Logo from '../../components/Logo';
import LoadingPage from '../../components/LoadingPage';
import UserAvatar from '../../components/UserAvatar';
import apiClient from '../../lib/api';

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated, refreshSession } = useSession();
  const [name, setName] = useState(user?.name || '');
  const [email] = useState(user?.email || '');
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  if (isLoading) {
    return <LoadingPage message="Loading your profile..." />;
  }

  if (!isAuthenticated || !user) {
    router.push('/');
    return null;
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setIsSaving(true);
      setSuccessMessage('');
      setErrorMessage('');
      
      const response = await apiClient.updateProfile({ name });
      
      if (response.success) {
        setSuccessMessage('Profile updated successfully!');
        await refreshSession(); // Refresh the session to update the user data
      } else {
        setErrorMessage(response.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setErrorMessage('An unexpected error occurred');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Logo size="md" variant="full" className="mr-4" />
              <h1 className="text-xl font-semibold text-gray-900">
                Your Profile
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/dashboard')}
                className="text-gray-600 hover:text-blue-600 font-medium transition-colors"
              >
                Dashboard
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-center">
              <UserAvatar 
                name={user?.name} 
                email={user?.email} 
                size="lg" 
                className="mr-4"
              />
              <div>
                <h2 className="text-lg font-medium text-gray-900">
                  Personal Information
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Update your personal information.
                </p>
              </div>
            </div>
          </div>
          
          <form onSubmit={handleSave} className="px-6 py-5 space-y-6">
            {successMessage && (
              <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-md">
                {successMessage}
              </div>
            )}
            
            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-md">
                {errorMessage}
              </div>
            )}
            
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Name
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                disabled
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-gray-50 text-gray-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                Email cannot be changed. Contact support for assistance.
              </p>
            </div>
            
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className={`px-4 py-2 rounded-md text-white ${
                  isSaving ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'
                } transition-colors`}
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

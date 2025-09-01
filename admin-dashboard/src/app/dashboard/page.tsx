'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '../../contexts/SessionContext';
import Logo from '../../components/Logo';
import UserAvatar from '../../components/UserAvatar';
import LoadingPage from '../../components/LoadingPage';

interface User {
  userId: string;
  email: string;
  name?: string;
  role: string;
}

export default function Dashboard() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated, logout } = useSession();

  useEffect(() => {
    // Redirect to home if not authenticated
    if (!isLoading && !isAuthenticated) {
      router.push('/');
    }
  }, [isLoading, isAuthenticated, router]);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (isLoading) {
    return <LoadingPage message="Loading your dashboard..." />;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
          <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Logo size="md" variant="full" className="mr-4" />
              <h1 className="text-xl font-semibold text-gray-900">
                Dashboard
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <UserAvatar 
                  name={user.name} 
                  email={user.email} 
                  size="sm" 
                  className="mr-2"
                />
                <span className="text-sm text-gray-600">
                  Welcome, {user.name || user.email}
                </span>
              </div>
              <button
                onClick={() => router.push('/')}
                className="text-gray-600 hover:text-blue-600 font-medium transition-colors"
              >
                Home
              </button>
              <button
                onClick={() => router.push('/profile')}
                className="text-gray-600 hover:text-blue-600 font-medium transition-colors"
              >
                Profile
              </button>
              <button
                onClick={handleLogout}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Welcome to Your Dashboard!
              </h2>
              <p className="text-gray-600 mb-6">
                This is where you&apos;ll manage your property rental business.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                <div className="bg-white p-6 rounded-lg shadow-md">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Properties
                  </h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Manage your rental properties
                  </p>
                  <button 
                    onClick={() => router.push('/properties')}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    View Properties
                  </button>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Bookings
                  </h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Track reservations and bookings
                  </p>
                  <button 
                    onClick={() => router.push('/bookings')}
                    className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    View Bookings
                  </button>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Sites
                  </h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Create and manage property websites
                  </p>
                  <button 
                    onClick={() => router.push('/sites')}
                    className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Manage Sites
                  </button>
                </div>
              </div>

              <div className="mt-8 bg-blue-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">
                  Getting Started
                </h3>
                <p className="text-blue-700 text-sm">
                  Ready to create your first property website? Start by adding a property, 
                  then generate a beautiful website that your guests will love.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

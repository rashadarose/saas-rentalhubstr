'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '../../contexts/SessionContext';
import apiClient from '../../lib/api';
import Logo from '../../components/Logo';
import LoadingPage from '../../components/LoadingPage';

interface Property {
  id: string;
  name: string;
  location: string;
  pricePerNight: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  createdAt: string;
  status: 'active' | 'inactive';
}

interface User {
  userId: string;
  email: string;
  role: string;
}

export default function Properties() {
  const router = useRouter();
  const { user, isLoading: sessionLoading, isAuthenticated, logout } = useSession();
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Redirect to home if not authenticated
    if (!sessionLoading && !isAuthenticated) {
      router.push('/');
      return;
    }

    // Load properties if authenticated
    if (!sessionLoading && isAuthenticated && user) {
      loadProperties();
    }
  }, [sessionLoading, isAuthenticated, user, router]);

  const loadProperties = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getProperties();
      if (response.success && response.data) {
        setProperties(response.data);
      } else {
        setError('Failed to load properties');
      }
    } catch (err) {
      console.error('Error loading properties:', err);
      setError('Failed to load properties');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (sessionLoading || isLoading) {
    return <LoadingPage message="Loading your properties..." />;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Logo size="md" variant="full" className="mr-4" />
              <h1 className="text-xl font-semibold text-gray-900">
                Properties
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/dashboard')}
                className="text-gray-600 hover:text-blue-600 font-medium transition-colors"
              >
                Dashboard
              </button>
              <span className="text-sm text-gray-600">
                Welcome, {user.email}
              </span>
              <button
                onClick={() => router.push('/')}
                className="text-gray-600 hover:text-blue-600 font-medium transition-colors"
              >
                Home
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
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Your Properties</h2>
              <p className="text-gray-600 mt-1">
                Manage your rental properties and their details
              </p>
            </div>
            <button
              onClick={() => router.push('/properties/new')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add New Property
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700">{error}</p>
              <button
                onClick={loadProperties}
                className="mt-2 text-red-600 hover:text-red-800 font-medium"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Properties List */}
          {properties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
                <div key={property.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {property.name}
                      </h3>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        property.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {property.status}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-3">
                      📍 {property.location}
                    </p>
                    
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex justify-between">
                        <span>Price per night:</span>
                        <span className="font-medium text-gray-900">
                          ${property.pricePerNight}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Max guests:</span>
                        <span>{property.maxGuests}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Bedrooms:</span>
                        <span>{property.bedrooms}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Bathrooms:</span>
                        <span>{property.bathrooms}</span>
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => router.push(`/properties/${property.id}/edit`)}
                          className="flex-1 bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => router.push(`/sites?propertyId=${property.id}`)}
                          className="flex-1 bg-purple-600 text-white px-3 py-2 rounded text-sm hover:bg-purple-700 transition-colors"
                        >
                          Manage Site
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="mx-auto h-24 w-24 text-gray-300 mb-4">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No properties yet
              </h3>
              <p className="text-gray-600 mb-6">
                Get started by adding your first rental property.
              </p>
              <button
                onClick={() => router.push('/properties/new')}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Your First Property
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

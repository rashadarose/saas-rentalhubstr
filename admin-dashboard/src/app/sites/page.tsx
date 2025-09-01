'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import apiClient from '../../lib/api';
import Logo from '../../components/Logo';
import CalendarManagement from '../../components/CalendarManagement';

interface Site {
  id: string;
  userId: string;
  name: string;
  subdomain: string;
  customDomain?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CreateSiteData {
  name: string;
  subdomain: string;
  description: string;
  customDomain: string;
}

export default function SitesPage() {
  const router = useRouter();
  const [sites, setSites] = useState<Site[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [calendarSiteId, setCalendarSiteId] = useState<string | null>(null);
  const [createForm, setCreateForm] = useState<CreateSiteData>({
    name: '',
    subdomain: '',
    description: '',
    customDomain: ''
  });

  useEffect(() => {
    // Check if user is authenticated
    if (!apiClient.isAuthenticated()) {
      router.push('/');
      return;
    }

    loadSites();
  }, [router]);

  const loadSites = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getSites();
      if (response.success) {
        setSites(response.data || []);
      } else {
        console.error('Failed to load sites:', response.error);
      }
    } catch (error) {
      console.error('Error loading sites:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubdomainChange = (name: string) => {
    const subdomain = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 30);
    
    setCreateForm(prev => ({ ...prev, subdomain }));
  };

  const handleCreateSite = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    setCreateError('');

    try {
      const response = await apiClient.createSite({
        name: createForm.name,
        subdomain: createForm.subdomain,
        description: createForm.description,
        customDomain: createForm.customDomain || undefined
      });

      if (response.success) {
        setIsCreateModalOpen(false);
        setCreateForm({ name: '', subdomain: '', description: '', customDomain: '' });
        await loadSites();
      } else {
        setCreateError(response.error || 'Failed to create site');
      }
    } catch (error) {
      console.error('Error creating site:', error);
      setCreateError('Failed to create site');
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleActive = async (siteId: string, currentActive: boolean) => {
    try {
      const response = await apiClient.updateSite(siteId, { isActive: !currentActive });
      if (response.success) {
        await loadSites();
      } else {
        console.error('Failed to toggle site status:', response.error);
      }
    } catch (error) {
      console.error('Error toggling site status:', error);
    }
  };

  const handleDeleteSite = async (siteId: string) => {
    if (!confirm('Are you sure you want to delete this site? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await apiClient.deleteSite(siteId);
      if (response.success) {
        await loadSites();
      } else {
        console.error('Failed to delete site:', response.error);
      }
    } catch (error) {
      console.error('Error deleting site:', error);
    }
  };

  const handleGenerateSite = async (siteId: string) => {
    try {
      const response = await apiClient.generateSite(siteId);
      if (response.success) {
        alert(`Site generated successfully!\nPreview: ${response.data?.previewUrl}\nDeployment: ${response.data?.deploymentUrl}`);
      } else {
        alert(`Failed to generate site: ${response.error}`);
      }
    } catch (error) {
      console.error('Error generating site:', error);
      alert('Failed to generate site');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your sites...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Logo size="md" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Sites</h1>
                <p className="text-gray-600">Manage your property rental websites</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/dashboard')}
                className="text-gray-600 hover:text-blue-600 font-medium transition-colors"
              >
                ← Back to Dashboard
              </button>
              <button
                onClick={() => router.push('/')}
                className="text-gray-600 hover:text-blue-600 font-medium transition-colors"
              >
                Home
              </button>
              <button
                onClick={() => {
                  apiClient.logout();
                  router.push('/');
                }}
                className="text-gray-600 hover:text-gray-800 font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Your Sites</h2>
              <p className="text-gray-600">Create and manage your property rental websites</p>
            </div>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Create New Site
            </button>
          </div>

          {/* Sites Grid */}
          {sites.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto h-24 w-24 text-gray-400 mb-4">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No sites yet</h3>
              <p className="text-gray-600 mb-6">Get started by creating your first property rental website</p>
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Create Your First Site
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sites.map((site) => (
                <div key={site.id} className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{site.name}</h3>
                      <p className="text-sm text-gray-600">{site.description}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      site.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {site.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div>
                      <span className="text-sm text-gray-500">Subdomain:</span>
                      <p className="text-sm font-mono text-blue-600">{site.subdomain}.rentalhubstr.us</p>
                    </div>
                    {site.customDomain && (
                      <div>
                        <span className="text-sm text-gray-500">Custom Domain:</span>
                        <p className="text-sm font-mono text-blue-600">{site.customDomain}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col space-y-2">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => router.push(`/sites/edit?id=${site.id}`)}
                        className="flex-1 bg-blue-600 text-white text-sm py-2 px-3 rounded hover:bg-blue-700 transition-colors"
                      >
                        ✏️ Edit Site
                      </button>
                      <button
                        onClick={() => window.open(`http://localhost:3001/?site=${site.id}`, '_blank')}
                        className="flex-1 bg-purple-600 text-white text-sm py-2 px-3 rounded hover:bg-purple-700 transition-colors"
                      >
                        👁️ View Site
                      </button>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setCalendarSiteId(site.id)}
                        className="flex-1 bg-orange-600 text-white text-sm py-2 px-3 rounded hover:bg-orange-700 transition-colors"
                      >
                        📅 Calendar
                      </button>
                      <button
                        onClick={() => handleGenerateSite(site.id)}
                        className="flex-1 bg-green-600 text-white text-sm py-2 px-3 rounded hover:bg-green-700 transition-colors"
                      >
                        🚀 Generate
                      </button>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleToggleActive(site.id, site.isActive)}
                        className={`flex-1 text-sm py-2 px-3 rounded transition-colors ${
                          site.isActive
                            ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                            : 'bg-gray-600 text-white hover:bg-gray-700'
                        }`}
                      >
                        {site.isActive ? '⏸️ Deactivate' : '▶️ Activate'}
                      </button>
                      <button
                        onClick={() => handleDeleteSite(site.id)}
                        className="flex-1 bg-red-600 text-white text-sm py-2 px-3 rounded hover:bg-red-700 transition-colors"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Create Site Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Site</h3>
            
            <form onSubmit={handleCreateSite}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Site Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.name}
                    onChange={(e) => {
                      setCreateForm(prev => ({ ...prev, name: e.target.value }));
                      handleSubdomainChange(e.target.value);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Mountain Retreat"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subdomain *
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      required
                      value={createForm.subdomain}
                      onChange={(e) => setCreateForm(prev => ({ ...prev, subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') }))}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="mountain-retreat"
                    />
                    <span className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg text-gray-600 text-sm">
                      .rentalhubstr.us
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={createForm.description}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    placeholder="A beautiful mountain retreat perfect for..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Custom Domain (Optional)
                  </label>
                  <input
                    type="text"
                    value={createForm.customDomain}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, customDomain: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="mypropertysite.com"
                  />
                </div>

                {createError && (
                  <div className="text-red-600 text-sm">{createError}</div>
                )}

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreateModalOpen(false);
                      setCreateError('');
                      setCreateForm({ name: '', subdomain: '', description: '', customDomain: '' });
                    }}
                    className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {isCreating ? 'Creating...' : 'Create Site'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Calendar Management Modal */}
      {calendarSiteId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Manage Calendar - {sites.find(s => s.id === calendarSiteId)?.name}
                </h3>
                <button
                  onClick={() => setCalendarSiteId(null)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
              <CalendarManagement
                siteId={calendarSiteId}
                siteName={sites.find(s => s.id === calendarSiteId)?.name || ''}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

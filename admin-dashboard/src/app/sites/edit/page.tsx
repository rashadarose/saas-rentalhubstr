'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import apiClient from '../../../lib/api';
import Logo from '../../../components/Logo';

interface PropertyConfig {
  businessName: string;
  propertyName: string;
  tagline: string;
  description: string;
  location: string;
  pricePerNight: number;
  cleaningFee: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  phone: string;
  email: string;
  amenities: string[];
  houseRules: string[];
}

export default function EditSitePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const siteId = searchParams.get('id');
  
  const [config, setConfig] = useState<PropertyConfig>({
    businessName: '',
    propertyName: '',
    tagline: '',
    description: '',
    location: '',
    pricePerNight: 200,
    cleaningFee: 50,
    maxGuests: 6,
    bedrooms: 3,
    bathrooms: 2,
    phone: '',
    email: '',
    amenities: ['Free WiFi', 'Full Kitchen', 'Air Conditioning', 'Parking'],
    houseRules: ['Check-in: 4:00 PM', 'Check-out: 11:00 AM', 'No smoking']
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    if (!apiClient.isAuthenticated()) {
      router.push('/');
      return;
    }

    if (!siteId) {
      router.push('/sites');
      return;
    }

    // Load existing config if available
    loadSiteConfig();
  }, [router, siteId]);

  const loadSiteConfig = async () => {
    try {
      // This would load saved config from backend
      // For now, keeping default values
    } catch (error) {
      console.error('Failed to load site config:', error);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage('');

    try {
      console.log('Saving config for site:', siteId);
      console.log('Config data:', config);
      
      // Save configuration to backend
      const response = await apiClient.saveSiteConfig(siteId!, config);
      console.log('Save response:', response);
      
      if (response.success) {
        setSaveMessage('✅ Site configuration saved successfully!');
        
        // Generate the actual site files
        setTimeout(async () => {
          try {
            console.log('Generating site...');
            const generateResponse = await apiClient.generateSite(siteId!);
            console.log('Generate response:', generateResponse);
            setSaveMessage('✅ Site generated! Your website is ready.');
          } catch (error) {
            console.error('Generate error:', error);
            setSaveMessage('⚠️ Config saved, but site generation failed. Please try again.');
          }
        }, 1000);
      } else {
        setSaveMessage('❌ Failed to save: ' + (response.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Save error:', error);
      setSaveMessage('❌ Failed to save configuration: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsSaving(false);
    }
  };

  const updateConfig = (field: keyof PropertyConfig, value: any) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const updateArrayField = (field: 'amenities' | 'houseRules', index: number, value: string) => {
    setConfig(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field: 'amenities' | 'houseRules') => {
    setConfig(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayItem = (field: 'amenities' | 'houseRules', index: number) => {
    setConfig(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/sites')}
                className="text-gray-600 hover:text-gray-900"
              >
                ← Back to Sites
              </button>
              <Logo size="md" />
              <h1 className="text-2xl font-bold text-gray-900">Edit Your Property Website</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save & Generate Site'}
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {saveMessage && (
          <div className="mb-6 p-4 rounded-lg bg-blue-50 border border-blue-200">
            <p className="text-blue-800">{saveMessage}</p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm border p-8 space-y-8">
          {/* Basic Information */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4">🏠 Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Name *
                </label>
                <input
                  type="text"
                  value={config.businessName}
                  onChange={(e) => updateConfig('businessName', e.target.value)}
                  placeholder="Mountain View Rentals"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Property Name *
                </label>
                <input
                  type="text"
                  value={config.propertyName}
                  onChange={(e) => updateConfig('propertyName', e.target.value)}
                  placeholder="Cozy Mountain Cabin"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tagline
                </label>
                <input
                  type="text"
                  value={config.tagline}
                  onChange={(e) => updateConfig('tagline', e.target.value)}
                  placeholder="Your Perfect Mountain Getaway"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location *
                </label>
                <input
                  type="text"
                  value={config.location}
                  onChange={(e) => updateConfig('location', e.target.value)}
                  placeholder="Blue Ridge Mountains, Virginia"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Property Description *
              </label>
              <textarea
                value={config.description}
                onChange={(e) => updateConfig('description', e.target.value)}
                placeholder="Describe your property and what makes it special..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </section>

          {/* Property Details */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4">🏡 Property Details</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Guests
                </label>
                <input
                  type="number"
                  value={config.maxGuests}
                  onChange={(e) => updateConfig('maxGuests', parseInt(e.target.value) || 0)}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bedrooms
                </label>
                <input
                  type="number"
                  value={config.bedrooms}
                  onChange={(e) => updateConfig('bedrooms', parseInt(e.target.value) || 0)}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bathrooms
                </label>
                <input
                  type="number"
                  value={config.bathrooms}
                  onChange={(e) => updateConfig('bathrooms', parseInt(e.target.value) || 0)}
                  min="1"
                  step="0.5"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </section>

          {/* Pricing */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4">💰 Pricing</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price Per Night ($)
                </label>
                <input
                  type="number"
                  value={config.pricePerNight}
                  onChange={(e) => updateConfig('pricePerNight', parseInt(e.target.value) || 0)}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cleaning Fee ($)
                </label>
                <input
                  type="number"
                  value={config.cleaningFee}
                  onChange={(e) => updateConfig('cleaningFee', parseInt(e.target.value) || 0)}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </section>

          {/* Contact Information */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4">📞 Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={config.phone}
                  onChange={(e) => updateConfig('phone', e.target.value)}
                  placeholder="(555) 123-4567"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={config.email}
                  onChange={(e) => updateConfig('email', e.target.value)}
                  placeholder="your@email.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </section>

          {/* Amenities */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4">✨ Amenities</h2>
            <div className="space-y-3">
              {config.amenities.map((amenity, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <input
                    type="text"
                    value={amenity}
                    onChange={(e) => updateArrayField('amenities', index, e.target.value)}
                    placeholder="e.g., Free WiFi"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    onClick={() => removeArrayItem('amenities', index)}
                    className="text-red-600 hover:text-red-800 p-2"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                onClick={() => addArrayItem('amenities')}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                + Add Amenity
              </button>
            </div>
          </section>

          {/* House Rules */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4">📋 House Rules</h2>
            <div className="space-y-3">
              {config.houseRules.map((rule, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <input
                    type="text"
                    value={rule}
                    onChange={(e) => updateArrayField('houseRules', index, e.target.value)}
                    placeholder="e.g., No smoking inside"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    onClick={() => removeArrayItem('houseRules', index)}
                    className="text-red-600 hover:text-red-800 p-2"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                onClick={() => addArrayItem('houseRules')}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                + Add Rule
              </button>
            </div>
          </section>

          {/* Photo Upload Section */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4">📸 Property Photos</h2>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <div className="text-gray-600">
                <p className="text-lg font-medium mb-2">Upload Your Property Photos</p>
                <p className="text-sm">
                  Add 5-10 high-quality photos of your property. Include exterior, interior, and amenity shots.
                </p>
                <button className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  Choose Photos
                </button>
                <p className="text-xs text-gray-500 mt-2">
                  Supported: JPG, PNG, GIF (max 5MB each)
                </p>
              </div>
            </div>
          </section>

          {/* Save Button */}
          <div className="flex justify-end pt-6 border-t">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 text-lg"
            >
              {isSaving ? 'Saving & Generating...' : 'Save & Generate My Website'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

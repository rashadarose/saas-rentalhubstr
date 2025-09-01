'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import propertyConfig from '../config/property-config';

// Type for the property configuration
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
  images: {
    hero: string;
    gallery: string[];
  };
  features: Array<{
    title: string;
    description: string;
    icon: string;
  }>;
}

export default function DynamicHomePage() {
  const searchParams = useSearchParams();
  const siteId = searchParams.get('site');
  const [config, setConfig] = useState<PropertyConfig>(propertyConfig);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (siteId) {
      loadSiteConfig(siteId);
    }
  }, [siteId]);

  const loadSiteConfig = async (id: string) => {
    setIsLoading(true);
    try {
      // In a real implementation, this would fetch from your API
      const response = await fetch(`http://localhost:8889/api/sites/${id}/config/public`);

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          // Merge the loaded config with default config
          setConfig({
            ...propertyConfig,
            ...data.data,
            images: {
              hero: data.data.images?.hero || propertyConfig.images.hero,
              gallery: data.data.images?.gallery || propertyConfig.images.gallery
            },
            features: data.data.features || propertyConfig.features
          });
        }
      }
    } catch (error) {
      console.error('Failed to load site config:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your property website...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Preview Banner */}
      {siteId && (
        <div className="bg-blue-600 text-white text-center py-2 text-sm">
          🎉 Preview Mode: This is how your property website will look! 
          <span className="font-medium ml-2">Site ID: {siteId}</span>
        </div>
      )}

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">{config.businessName}</h1>
            <div className="flex items-center space-x-6">
              <a href={`tel:${config.phone}`} className="text-sm text-gray-600 hover:text-blue-600">
                {config.phone}
              </a>
              <Link
                href="/booking"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Book Now
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-[70vh] flex items-center justify-center">
        <div className="absolute inset-0">
          <Image
            src={`/images/properties/${config.images.hero}`}
            alt={config.propertyName}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        </div>
        
        <div className="relative z-10 text-center text-white max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">{config.tagline}</h1>
          <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto">
            {config.description}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/booking"
              className="bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition-colors font-medium text-lg"
            >
              Check Availability
            </Link>
            <a
              href={`tel:${config.phone}`}
              className="bg-white text-gray-900 px-8 py-4 rounded-lg hover:bg-gray-100 transition-colors font-medium text-lg"
            >
              Call Us
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose {config.propertyName}?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover what makes our property the perfect destination for your next getaway.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {config.features.map((feature, index) => (
              <div key={index} className="bg-white p-8 rounded-lg shadow-md text-center">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Property Gallery
            </h2>
            <p className="text-xl text-gray-600">
              Take a peek at our beautiful accommodations
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {config.images.gallery.slice(0, 6).map((image, index) => (
              <div key={index} className="relative h-64 rounded-lg overflow-hidden">
                <Image
                  src={`/images/properties/${image}`}
                  alt={`Property image ${index + 1}`}
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
            ))}
          </div>
          
          <div className="text-center mt-8">
            <Link
              href="/booking"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              View All Photos & Book
            </Link>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl font-bold mb-6">Ready to Book?</h2>
              <p className="text-xl text-gray-300 mb-8">
                Contact us today to reserve your perfect getaway at {config.propertyName}.
              </p>
              <div className="space-y-4">
                <div className="flex items-center">
                  <span className="text-2xl mr-4">📞</span>
                  <a href={`tel:${config.phone}`} className="text-lg hover:text-blue-400 transition-colors">
                    {config.phone}
                  </a>
                </div>
                <div className="flex items-center">
                  <span className="text-2xl mr-4">✉️</span>
                  <a href={`mailto:${config.email}`} className="text-lg hover:text-blue-400 transition-colors">
                    {config.email}
                  </a>
                </div>
                <div className="flex items-center">
                  <span className="text-2xl mr-4">📍</span>
                  <span className="text-lg">{config.location}</span>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800 p-8 rounded-lg">
              <h3 className="text-xl font-bold mb-4">{config.businessName}</h3>
              <p className="text-gray-300 mb-6">
                Your trusted partner for exceptional vacation rentals
              </p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <h4 className="font-semibold mb-2">Quick Contact</h4>
                  <p>
                    <a href={`tel:${config.phone}`} className="hover:text-white transition-colors">
                      {config.phone}
                    </a>
                  </p>
                  <p>
                    <a href={`mailto:${config.email}`} className="hover:text-white transition-colors">
                      {config.email}
                    </a>
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Property Info</h4>
                  <p>{config.maxGuests} guests max</p>
                  <p>{config.bedrooms} bed, {config.bathrooms} bath</p>
                  <p className="font-semibold text-blue-400">
                    ${config.pricePerNight}/night
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-300 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p>&copy; 2025 {config.businessName}. All rights reserved.</p>
            <div className="flex items-center space-x-6 mt-4 md:mt-0">
              <Link
                href="/booking"
                className="hover:text-white transition-colors"
              >
                Book Now
              </Link>
              <a
                href={`tel:${config.phone}`}
                className="hover:text-white transition-colors"
              >
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

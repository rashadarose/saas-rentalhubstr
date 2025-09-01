'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import propertyConfig from '../config/property-config';
import CalendarModal from '../components/CalendarModal';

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

interface AvailabilityData {
  checkIn: Date | null;
  checkOut: Date | null;
  guests: number;
}

interface AvailabilityResult {
  available: boolean;
  totalPrice: number;
  pricePerNight: number;
  nights: number;
  unavailableDates?: string[];
  hasBookingConflict?: boolean;
}

// Property data is now centralized in src/config/property-config.ts
// Property owners only need to edit that ONE file to customize everything!

function HomePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const siteId = searchParams.get('site');
  const [config, setConfig] = useState<PropertyConfig>(propertyConfig);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Calendar modal state
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  
  // Availability check state
  const [availabilityData, setAvailabilityData] = useState<AvailabilityData>({
    checkIn: null,
    checkOut: null,
    guests: 2
  });
  const [availabilityResult, setAvailabilityResult] = useState<AvailabilityResult | null>(null);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState('');

  // Debug logging
  console.log('HomePage - siteId from URL:', siteId);
  console.log('HomePage - config:', config);

  useEffect(() => {
    console.log('HomePage - useEffect triggered with siteId:', siteId);
    if (siteId) {
      loadSiteConfig(siteId);
    }
  }, [siteId]);

  const loadSiteConfig = async (id: string) => {
    setIsLoading(true);
    setError('');
    try {
      console.log('Loading site config for:', id);
      
      const response = await fetch(`http://localhost:5000/api/sites/${id}/config/public`);

      console.log('Response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('Config data received:', data);
        
        if (data.success && data.data) {
          setConfig(data.data);
        } else {
          console.log('No config data found, using default');
        }
      } else {
        const errorData = await response.json();
        console.error('Failed to load site config:', errorData);
        setError(`Failed to load site configuration: ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error loading site config:', error);
      setError('Failed to connect to server');
    } finally {
      setIsLoading(false);
    }
  };

  const checkAvailability = async () => {
    if (!availabilityData.checkIn || !availabilityData.checkOut) {
      setAvailabilityResult(null);
      return;
    }

    setIsCheckingAvailability(true);
    setAvailabilityError('');
    try {
      const propertyId = siteId || 'prop-cozy-mountain-001'; // Default for demo
      
      const response = await fetch('http://localhost:5000/api/properties/check-availability', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          propertyId,
          checkIn: availabilityData.checkIn?.toISOString(),
          checkOut: availabilityData.checkOut?.toISOString(),
          guests: availabilityData.guests
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setAvailabilityResult(data.data);
        } else {
          setAvailabilityError(data.error || 'Failed to check availability');
        }
      } else {
        const errorData = await response.json();
        setAvailabilityError(errorData.error || 'Error checking availability');
      }
    } catch (error) {
      console.error('Availability check error:', error);
      setAvailabilityError('Failed to connect to server');
    } finally {
      setIsCheckingAvailability(false);
    }
  };

  const handleDatesSelectedFromCalendar = (checkIn: Date, checkOut: Date, guests: number) => {
    // Navigate to booking page with selected dates
    const checkInStr = checkIn.toISOString().split('T')[0];
    const checkOutStr = checkOut.toISOString().split('T')[0];
    const params = new URLSearchParams({
      checkIn: checkInStr,
      checkOut: checkOutStr,
      guests: guests.toString()
    });
    if (siteId) {
      params.append('site', siteId);
    }
    router.push(`/booking?${params.toString()}`);
  };

  const handleQuickCheckAvailability = () => {
    // If dates are selected, go to booking page, otherwise open calendar modal
    if (availabilityData.checkIn && availabilityData.checkOut) {
      handleDatesSelectedFromCalendar(availabilityData.checkIn, availabilityData.checkOut, availabilityData.guests);
    } else {
      // Perform availability check and show results
      checkAvailability();
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading site configuration...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Configuration Error</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-white">
      {/* Debug Banner - shows when dynamic content is loaded */}
      {siteId && (
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <div className="text-green-500">✅</div>
            </div>
            <div className="ml-3">
              <p className="text-sm">
                <strong>Dynamic Site Loaded:</strong> {siteId} | Business: {config.businessName || 'Loading...'} | Property: {config.propertyName || 'Loading...'}
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">{config.businessName || 'Property Rental'}</h1>
            <div className="flex items-center space-x-6">
              {siteId && (
                <a 
                  href="http://localhost:3000/dashboard" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
                >
                  ← Admin Dashboard
                </a>
              )}
              <a href={`tel:${config.phone || ''}`} className="text-sm text-gray-600 hover:text-blue-600">
                {config.phone || 'Contact Us'}
              </a>
              <Link
                href={`/booking${siteId ? `?site=${siteId}` : ''}`}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Book Now
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center">
        <div className="absolute inset-0">
          {/* Unsplash cozy getaway home background */}
          <div 
            className="w-full h-full bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80')`
            }}
          ></div>
          <div className="absolute inset-0 bg-black bg-opacity-50"></div>
        </div>
        
        <div className="relative z-10 text-center text-white max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 drop-shadow-lg">{config.tagline || 'Welcome to Our Property'}</h1>
          <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto drop-shadow-md">
            {config.description || 'Experience luxury and comfort in our beautiful property.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => setIsCalendarModalOpen(true)}
              className="bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition-all duration-300 font-medium text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              📅 Check Availability
            </button>
            <a
              href={`tel:${config.phone}`}
              className="bg-white text-gray-900 px-8 py-4 rounded-lg hover:bg-gray-100 transition-all duration-300 font-medium text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              📞 Call Us
            </a>
          </div>
        </div>
      </section>

      {/* Quick Availability Check */}
      <section className="py-8 bg-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-6">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Check Availability
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Enter your dates and number of guests to check availability and get an instant quote.
            </p>
          </div>
          
          <div className="bg-white p-8 rounded-lg shadow-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Check-in Date
                </label>
                <DatePicker
                  selected={availabilityData.checkIn}
                  onChange={(date) => setAvailabilityData({ ...availabilityData, checkIn: date })}
                  className="block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring focus:ring-blue-500 focus:outline-none"
                  placeholderText="Select check-in date"
                  dateFormat="MMMM d, yyyy"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Check-out Date
                </label>
                <DatePicker
                  selected={availabilityData.checkOut}
                  onChange={(date) => setAvailabilityData({ ...availabilityData, checkOut: date })}
                  className="block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring focus:ring-blue-500 focus:outline-none"
                  placeholderText="Select check-out date"
                  dateFormat="MMMM d, yyyy"
                />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Number of Guests
              </label>
              <input
                type="number"
                min="1"
                value={availabilityData.guests}
                onChange={(e) => setAvailabilityData({ ...availabilityData, guests: Number(e.target.value) })}
                className="block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring focus:ring-blue-500 focus:outline-none"
                placeholder="Enter number of guests"
              />
            </div>
            <div className="flex justify-center">
              <button
                onClick={handleQuickCheckAvailability}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium w-full sm:w-auto"
              >
                {isCheckingAvailability 
                  ? 'Checking...' 
                  : (availabilityData.checkIn && availabilityData.checkOut) 
                    ? 'Book Now' 
                    : 'Check Availability'
                }
              </button>
            </div>
            
            {availabilityResult && (
              <div className="mt-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 rounded-lg">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div className="ml-3 flex-1">
                    <p className="text-sm">
                      <strong>Great news!</strong> Your selected dates are available.
                    </p>
                    <p className="text-sm mb-3">
                      Total Price: <span className="font-semibold">${availabilityResult.totalPrice.toFixed(2)}</span> ({availabilityResult.nights} nights)
                    </p>
                    <button
                      onClick={() => handleDatesSelectedFromCalendar(availabilityData.checkIn!, availabilityData.checkOut!, availabilityData.guests)}
                      className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium text-sm"
                    >
                      Book These Dates
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {availabilityError && (
              <div className="mt-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm">{availabilityError}</p>
                  </div>
                </div>
              </div>
            )}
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
            {(config.features || []).map((feature, index) => (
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
            {(config.images?.gallery || [
              'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
              'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
              'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
              'https://images.unsplash.com/photo-1513584684374-8bab748fbf90?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
              'https://images.unsplash.com/photo-1571896349842-33c89424de2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
              'https://images.unsplash.com/photo-1582063289852-62e3ba2747f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
            ]).slice(0, 6).map((image, index) => (
              <div key={index} className="relative h-64 rounded-lg overflow-hidden shadow-lg">
                <Image
                  src={image.startsWith('http') ? image : `/images/properties/${image}`}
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
                href={`/booking${siteId ? `?site=${siteId}` : ''}`}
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

      {/* Calendar Modal */}
      <CalendarModal
        isOpen={isCalendarModalOpen}
        onClose={() => setIsCalendarModalOpen(false)}
        siteId={siteId || undefined}
        onDatesSelected={handleDatesSelectedFromCalendar}
      />
    </div>
  );
}

// Wrapper component with Suspense
function HomePageWrapper() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading property site...</p>
        </div>
      </div>
    }>
      <HomePage />
    </Suspense>
  );
}

export default HomePageWrapper;

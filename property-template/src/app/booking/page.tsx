'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import propertyConfig from '../../config/property-config';

interface BookingData {
  checkIn: Date | null;
  checkOut: Date | null;
  guests: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
}

// Type for the property configuration
interface PropertyConfig {
  businessName: string;
  propertyName: string;
  tagline: string;
  description: string;
  location: string;
  pricePerNight: number;
  cleaningFee: number;
  serviceFeePercent: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  phone: string;
  email: string;
  amenities: string[];
  houseRules: string[];
  unavailableDates: string[];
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

// All property data now comes from the centralized config
// Property owners only need to edit src/config/property-config.ts!

export default function PropertyBookingPage() {
  const searchParams = useSearchParams();
  const siteId = searchParams.get('site');
  const [config, setConfig] = useState<PropertyConfig>(propertyConfig);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [booking, setBooking] = useState<BookingData>({
    checkIn: null,
    checkOut: null,
    guests: 2,
    guestName: '',
    guestEmail: '',
    guestPhone: ''
  });
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (siteId) {
      loadSiteConfig(siteId);
    }
    
    // Parse dates from URL parameters
    const checkInParam = searchParams.get('checkIn');
    const checkOutParam = searchParams.get('checkOut');
    
    if (checkInParam) {
      const checkInDate = new Date(checkInParam);
      if (!isNaN(checkInDate.getTime())) {
        setBooking(prev => ({ ...prev, checkIn: checkInDate }));
      }
    }
    
    if (checkOutParam) {
      const checkOutDate = new Date(checkOutParam);
      if (!isNaN(checkOutDate.getTime())) {
        setBooking(prev => ({ ...prev, checkOut: checkOutDate }));
      }
    }
  }, [siteId, searchParams]);

  const loadSiteConfig = async (id: string) => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch(`http://localhost:5000/api/sites/${id}/config/public`);

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          // Ensure all required fields have defaults
          const configData = {
            ...data.data,
            unavailableDates: data.data.unavailableDates || [],
            images: {
              hero: data.data.images?.hero || propertyConfig.images.hero,
              gallery: data.data.images?.gallery || propertyConfig.images.gallery || []
            },
            amenities: data.data.amenities || propertyConfig.amenities || [],
            houseRules: data.data.houseRules || propertyConfig.houseRules || []
          };
          setConfig(configData);
        }
      } else {
        const errorData = await response.json();
        setError(`Failed to load site configuration: ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error loading site config:', error);
      setError('Failed to connect to server');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateNights = () => {
    if (booking.checkIn && booking.checkOut) {
      const diffTime = booking.checkOut.getTime() - booking.checkIn.getTime();
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    return 0;
  };

  const calculateTotal = () => {
    const nights = calculateNights();
    const subtotal = nights * config.pricePerNight;
    const cleaningFee = config.cleaningFee;
    const serviceFee = Math.round(subtotal * (config.serviceFeePercent / 100));
    return {
      nights,
      pricePerNight: config.pricePerNight,
      subtotal,
      cleaningFee,
      serviceFee,
      total: subtotal + cleaningFee + serviceFee
    };
  };

  const isDateUnavailable = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Disable past dates and configured unavailable dates
    const unavailableDates = config.unavailableDates || [];
    return date < today || unavailableDates.includes(dateStr);
  };

  const validateBookingDates = () => {
    if (!booking.checkIn || !booking.checkOut) {
      return { isValid: false, error: 'Please select both check-in and check-out dates' };
    }
    
    if (booking.checkOut <= booking.checkIn) {
      return { isValid: false, error: 'Check-out date must be after check-in date' };
    }
    
    const nights = calculateNights();
    if (nights < 1) {
      return { isValid: false, error: 'Minimum stay is 1 night' };
    }
    
    if (nights > 30) {
      return { isValid: false, error: 'Maximum stay is 30 nights' };
    }
    
    // Check if any dates in the range are unavailable
    const unavailableDates = config.unavailableDates || [];
    const currentDate = new Date(booking.checkIn);
    while (currentDate < booking.checkOut) {
      const dateStr = currentDate.toISOString().split('T')[0];
      if (currentDate < new Date() || unavailableDates.includes(dateStr)) {
        return { isValid: false, error: 'Selected dates include unavailable days' };
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return { isValid: true, error: '' };
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    
    // Validate booking data
    const validation = validateBookingDates();
    if (!validation.isValid) {
      setError(validation.error);
      setIsSubmitting(false);
      return;
    }
    
    if (!booking.guestName || !booking.guestEmail || !booking.guestPhone) {
      setError('Please fill in all required fields');
      setIsSubmitting(false);
      return;
    }
    
    try {
      const costBreakdown = calculateTotal();
      const bookingData = {
        siteId: siteId,
        propertyId: siteId, // Using siteId as propertyId for now
        guestName: booking.guestName.trim(),
        guestEmail: booking.guestEmail.trim(),
        guestPhone: booking.guestPhone.trim(),
        checkIn: booking.checkIn?.toISOString(),
        checkOut: booking.checkOut?.toISOString(),
        guests: booking.guests,
        totalAmount: costBreakdown.total,
        breakdown: costBreakdown
      };
      
      const response = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      });
      
      const result = await response.json();
      
      if (result.success) {
        alert(`Booking request submitted successfully! 
        
Booking ID: ${result.data.id}
Total: $${costBreakdown.total}

We will contact you at ${booking.guestEmail} within 24 hours to confirm your reservation and collect payment.`);
        
        // Reset booking form
        setShowBookingForm(false);
        setBooking({
          checkIn: null,
          checkOut: null,
          guests: 2,
          guestName: '',
          guestEmail: '',
          guestPhone: ''
        });
      } else {
        setError(result.error || 'Failed to submit booking request');
      }
    } catch (error) {
      console.error('Booking submission error:', error);
      setError('Failed to connect to booking system. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextImage = () => {
    const gallery = config.images?.gallery || [];
    setCurrentImageIndex((prev) => 
      prev === gallery.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    const gallery = config.images?.gallery || [];
    setCurrentImageIndex((prev) => 
      prev === 0 ? gallery.length - 1 : prev - 1
    );
  };

  const costBreakdown = calculateTotal();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading booking page...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">{config.businessName}</h1>
            <div className="flex items-center space-x-4">
              <a 
                href={siteId ? `/?site=${siteId}` : '/'}
                className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
              >
                ← Back to Property
              </a>
              {siteId && (
                <a 
                  href="http://localhost:3000/dashboard" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Admin Dashboard
                </a>
              )}
              <a href={`tel:${config.phone}`} className="text-sm text-gray-600 hover:text-blue-600">
                Contact: {config.phone}
              </a>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Property Title & Location */}
        <div className="mb-6">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            {config.propertyName || 'Property Name'}
          </h1>
          <p className="text-lg text-gray-600 flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            {config.location || 'Location'}
          </p>
          <div className="flex items-center space-x-6 mt-2 text-sm text-gray-600">
            <span>{config.bedrooms || 0} bedrooms</span>
            <span>{config.bathrooms || 0} bathrooms</span>
            <span>Sleeps {config.maxGuests || 0}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Images & Details */}
          <div className="lg:col-span-2">
            {/* Image Gallery */}
            <div className="relative mb-8">
              <div className="aspect-w-16 aspect-h-9 rounded-lg overflow-hidden bg-gray-200 flex items-center justify-center" style={{ height: '400px' }}>
                {config.images?.gallery?.[currentImageIndex] ? (
                  <Image
                    src={`/images/properties/${config.images.gallery[currentImageIndex]}`}
                    alt={`Property image ${currentImageIndex + 1}`}
                    width={800}
                    height={400}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <div className="text-gray-400 text-center">
                    <p>No image available</p>
                  </div>
                )}
              </div>
              
              {/* Image Navigation */}
              <button
                onClick={prevImage}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full p-2 shadow-lg transition-all"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-100 rounded-full p-2 shadow-lg transition-all"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              
              {/* Image Dots */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {(config.images?.gallery || []).map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-3 h-3 rounded-full transition-all ${
                      index === currentImageIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Thumbnail Gallery */}
            <div className="grid grid-cols-5 gap-2 mb-8">
              {(config.images?.gallery || []).map((image, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`rounded-lg overflow-hidden border-2 transition-all bg-gray-200 ${
                    index === currentImageIndex ? 'border-blue-500' : 'border-transparent'
                  }`}
                  style={{ height: '80px' }}
                >
                  <Image
                    src={`/images/properties/${image}`}
                    alt={`Thumbnail ${index + 1}`}
                    width={120}
                    height={80}
                    className="object-cover hover:scale-105 transition-transform w-full h-full"
                  />
                </button>
              ))}
            </div>

            {/* Description */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">About this place</h2>
              <p className="text-gray-600 leading-relaxed">{propertyConfig.description}</p>
            </div>

            {/* Amenities */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Amenities</h2>
              <div className="grid grid-cols-2 gap-3">
                {propertyConfig.amenities
                  .slice(0, showAllAmenities ? propertyConfig.amenities.length : 8)
                  .map((amenity, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">{amenity}</span>
                  </div>
                ))}
              </div>
              {propertyConfig.amenities.length > 8 && (
                <button
                  onClick={() => setShowAllAmenities(!showAllAmenities)}
                  className="mt-4 text-blue-600 hover:text-blue-800 font-medium"
                >
                  {showAllAmenities ? 'Show less' : `Show all ${propertyConfig.amenities.length} amenities`}
                </button>
              )}
            </div>

            {/* House Rules */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">House Rules</h2>
              <div className="space-y-2">
                {propertyConfig.houseRules.map((rule, index) => (
                  <p key={index} className="text-gray-600 flex items-start space-x-2">
                    <span className="text-gray-400 mt-1">•</span>
                    <span>{rule}</span>
                  </p>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg border p-6 sticky top-8">
              <div className="mb-6">
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-gray-900">${propertyConfig.pricePerNight}</span>
                  <span className="text-gray-600">/ night</span>
                </div>
              </div>

              {/* Date Selection */}
              <div className="space-y-4 mb-6">
                <div className="bg-blue-50 p-3 rounded-lg mb-4">
                  <h4 className="text-sm font-medium text-blue-900 mb-2">Calendar Info</h4>
                  <div className="text-xs text-blue-700 space-y-1">
                    <p>• Gray dates are unavailable</p>
                    <p>• Minimum stay: 1 night</p>
                    <p>• Maximum stay: 30 nights</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Check-in
                    </label>
                    <DatePicker
                      selected={booking.checkIn}
                      onChange={(date) => setBooking(prev => ({ ...prev, checkIn: date }))}
                      selectsStart
                      startDate={booking.checkIn}
                      endDate={booking.checkOut}
                      minDate={new Date()}
                      filterDate={(date) => !isDateUnavailable(date)}
                      placeholderText="Select check-in date"
                      dateFormat="MMM d, yyyy"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      calendarClassName="shadow-lg border"
                      dayClassName={(date) => 
                        isDateUnavailable(date) 
                          ? "bg-gray-200 text-gray-400 cursor-not-allowed" 
                          : "hover:bg-blue-100"
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Check-out
                    </label>
                    <DatePicker
                      selected={booking.checkOut}
                      onChange={(date) => setBooking(prev => ({ ...prev, checkOut: date }))}
                      selectsEnd
                      startDate={booking.checkIn}
                      endDate={booking.checkOut}
                      minDate={booking.checkIn ? new Date(booking.checkIn.getTime() + 86400000) : new Date()}
                      filterDate={(date) => !isDateUnavailable(date)}
                      placeholderText="Select check-out date"
                      dateFormat="MMM d, yyyy"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      calendarClassName="shadow-lg border"
                      dayClassName={(date) => 
                        isDateUnavailable(date) 
                          ? "bg-gray-200 text-gray-400 cursor-not-allowed" 
                          : "hover:bg-blue-100"
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Guests
                  </label>
                  <select
                    value={booking.guests}
                    onChange={(e) => setBooking(prev => ({ ...prev, guests: parseInt(e.target.value) }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {Array.from({ length: propertyConfig.maxGuests }, (_, i) => i + 1).map(num => (
                      <option key={num} value={num}>
                        {num} guest{num > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Price Breakdown */}
              {booking.checkIn && booking.checkOut && (
                <div className="border-t pt-4 mb-6 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>${costBreakdown.pricePerNight} × {costBreakdown.nights} nights</span>
                    <span>${costBreakdown.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Cleaning fee</span>
                    <span>${costBreakdown.cleaningFee}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Service fee</span>
                    <span>${costBreakdown.serviceFee}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-bold">
                    <span>Total</span>
                    <span>${costBreakdown.total}</span>
                  </div>
                </div>
              )}

              {/* Book Button */}
              <button
                onClick={() => setShowBookingForm(true)}
                disabled={!booking.checkIn || !booking.checkOut}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {booking.checkIn && booking.checkOut ? `Book for $${costBreakdown.total}` : 'Select dates to book'}
              </button>

              <p className="text-xs text-gray-500 text-center mt-3">
                You won't be charged yet
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Form Modal */}
      {showBookingForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Complete Your Booking</h3>
              <button
                onClick={() => setShowBookingForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleBookingSubmit}>
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={booking.guestName}
                    onChange={(e) => setBooking(prev => ({ ...prev, guestName: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={booking.guestEmail}
                    onChange={(e) => setBooking(prev => ({ ...prev, guestEmail: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter your email"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={booking.guestPhone}
                    onChange={(e) => setBooking(prev => ({ ...prev, guestPhone: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter your phone number"
                  />
                </div>
              </div>

              {/* Booking Summary */}
              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <h4 className="font-medium text-gray-900 mb-2">Booking Summary</h4>
                <div className="space-y-1 text-sm text-gray-600">
                  <p><span className="font-medium">Property:</span> {config.propertyName || 'Property Name'}</p>
                  <p><span className="font-medium">Check-in:</span> {booking.checkIn?.toLocaleDateString()}</p>
                  <p><span className="font-medium">Check-out:</span> {booking.checkOut?.toLocaleDateString()}</p>
                  <p><span className="font-medium">Guests:</span> {booking.guests}</p>
                  <p><span className="font-medium">Total:</span> ${costBreakdown.total}</p>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowBookingForm(false)}
                  className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

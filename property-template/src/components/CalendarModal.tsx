'use client';

import { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  siteId?: string;
  propertyId?: string;
  onDatesSelected?: (checkIn: Date, checkOut: Date, guests: number) => void;
}

interface BlockedDate {
  date: string;
  reason: string;
}

export default function CalendarModal({ 
  isOpen, 
  onClose, 
  siteId, 
  propertyId,
  onDatesSelected 
}: CalendarModalProps) {
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [guests, setGuests] = useState(2);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadAvailabilityData();
    }
  }, [isOpen, siteId, propertyId]);

  const loadAvailabilityData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const id = propertyId || siteId || 'prop-cozy-mountain-001';
      const response = await fetch(`http://localhost:5000/api/properties/${id}/availability`);
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          setBlockedDates(data.data.blockedDates || []);
        }
      } else {
        console.error('Failed to load availability data');
      }
    } catch (error) {
      console.error('Error loading availability:', error);
      setError('Failed to load calendar data');
    } finally {
      setIsLoading(false);
    }
  };

  const isDateBlocked = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return blockedDates.some(blocked => blocked.date === dateStr);
  };

  const handleBookNow = () => {
    if (checkIn && checkOut && onDatesSelected) {
      onDatesSelected(checkIn, checkOut, guests);
      onClose();
    }
  };

  const getDayClassName = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (isDateBlocked(date)) {
      return 'blocked-date';
    }
    
    if (date < today) {
      return 'past-date';
    }
    
    return '';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Check Availability</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading availability...</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Check-in Date
                  </label>
                  <DatePicker
                    selected={checkIn}
                    onChange={setCheckIn}
                    minDate={new Date()}
                    filterDate={(date) => !isDateBlocked(date)}
                    dayClassName={getDayClassName}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholderText="Select check-in date"
                    dateFormat="MMMM d, yyyy"
                    inline
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Check-out Date
                  </label>
                  <DatePicker
                    selected={checkOut}
                    onChange={setCheckOut}
                    minDate={checkIn || new Date()}
                    filterDate={(date) => !isDateBlocked(date)}
                    dayClassName={getDayClassName}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholderText="Select check-out date"
                    dateFormat="MMMM d, yyyy"
                    inline
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Guests
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
                  <span className="text-gray-600">Unavailable</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
                  <span className="text-gray-600">Available</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  onClick={onClose}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBookNow}
                  disabled={!checkIn || !checkOut}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Book These Dates
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx global>{`
        .blocked-date {
          background-color: #fee2e2 !important;
          color: #dc2626 !important;
          cursor: not-allowed !important;
        }
        
        .past-date {
          color: #9ca3af !important;
          cursor: not-allowed !important;
        }
        
        .react-datepicker__day--disabled {
          color: #9ca3af !important;
          cursor: not-allowed !important;
        }
        
        .react-datepicker__day--selected {
          background-color: #2563eb !important;
          color: white !important;
        }
        
        .react-datepicker__day:hover {
          background-color: #dbeafe !important;
        }
        
        .blocked-date:hover {
          background-color: #fee2e2 !important;
        }
      `}</style>
    </div>
  );
}

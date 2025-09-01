'use client';

import { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import apiClient from '../lib/api';

interface AvailabilityDate {
  id: string;
  propertyId: string;
  date: string;
  isAvailable: boolean;
  price?: number;
  minimumStay?: number;
  notes?: string;
}

interface CalendarManagementProps {
  siteId: string;
  siteName: string;
  onClose?: () => void;
}

export default function CalendarManagement({ siteId, siteName, onClose }: CalendarManagementProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [availabilityData, setAvailabilityData] = useState<AvailabilityDate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0); // Force re-render key
  const [justBlockedDates, setJustBlockedDates] = useState<string[]>([]); // Track recently blocked dates
  const [lastSyncTime, setLastSyncTime] = useState<number>(0); // Prevent rapid API calls
  const [isOperationInProgress, setIsOperationInProgress] = useState(false); // Prevent interference during operations
  const [selectedRange, setSelectedRange] = useState<{ start: Date | null; end: Date | null }>({
    start: null,
    end: null
  });
  const [bulkOperation, setBulkOperation] = useState({
    isAvailable: true,
    price: '',
    minimumStay: 1,
    notes: ''
  });

  useEffect(() => {
    // Only load on initial mount or when siteId changes
    if (siteId) {
      loadAvailability();
    }
  }, [siteId]); // Removed automatic dependency on other state changes

  const loadAvailability = async (skipIfRecent = false, forceSkipIfOperationInProgress = true) => {
    // Prevent rapid successive API calls
    const now = Date.now();
    if (skipIfRecent && (now - lastSyncTime) < 2000) {
      console.log('⏭️ Skipping loadAvailability - too recent');
      return;
    }
    
    // Prevent calls during active operations unless forced
    if (forceSkipIfOperationInProgress && isOperationInProgress) {
      console.log('⏭️ Skipping loadAvailability - operation in progress');
      return;
    }
    
    console.log('🔄 Loading availability for siteId:', siteId, { 
      skipIfRecent, 
      forceSkipIfOperationInProgress, 
      isOperationInProgress,
      caller: new Error().stack?.split('\n')[2]?.trim() // Track who called this
    });
    setIsLoading(true);
    setError('');
    setLastSyncTime(now);
    
    try {
      const response = await apiClient.getAvailability(siteId);
      console.log('📊 Raw availability response:', response);
      
      if (response.success) {
        // Transform backend data to frontend format
        const rawData = response.data || [];
        const transformedData = rawData.map((item: any) => ({
          id: item.id || `${item.property_id}-${item.date}`,
          propertyId: item.property_id || item.propertyId,
          date: item.date,
          isAvailable: item.is_available !== undefined ? item.is_available : item.isAvailable,
          price: item.price,
          minimumStay: item.minimum_stay || item.minimumStay,
          notes: item.notes
        }));
        
        console.log('📈 Transformed availability data:', transformedData);
        console.log('🚫 Blocked dates found:', transformedData.filter(item => !item.isAvailable));
        
        // Only update if we're not in the middle of an operation
        if (!isOperationInProgress) {
          setAvailabilityData(transformedData);
          // Force a re-render by updating the refresh key
          setRefreshKey(prev => prev + 1);
          console.log('🔄 Refresh key updated, forcing re-render');
        } else {
          console.log('⚠️ Skipping state update - operation in progress');
        }
      } else {
        console.error('❌ Failed response:', response);
        setError('Failed to load availability data');
      }
    } catch (error) {
      console.error('💥 Error loading availability:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to connect to server';
      
      if (errorMessage.includes('Authentication failed') || errorMessage.includes('Invalid token')) {
        setError('Your session has expired. Please refresh the page and log in again.');
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getDateAvailability = (date: Date): AvailabilityDate | null => {
    const dateStr = date.toISOString().split('T')[0];
    const found = availabilityData.find(item => item.date === dateStr);
    
    // Debug logging for specific dates
    if (found) {
      console.log(`🔍 Found availability for ${dateStr}:`, found);
    }
    
    return found || null;
  };

  const isDateUnavailable = (date: Date): boolean => {
    const availability = getDateAvailability(date);
    return availability ? !availability.isAvailable : false;
  };

  const isDateSelected = (date: Date): boolean => {
    return selectedDates.some(selectedDate => 
      selectedDate.toISOString().split('T')[0] === date.toISOString().split('T')[0]
    );
  };

  const toggleDateSelection = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    const isAlreadySelected = selectedDates.some(d => 
      d.toISOString().split('T')[0] === dateStr
    );

    if (isAlreadySelected) {
      setSelectedDates(prev => prev.filter(d => 
        d.toISOString().split('T')[0] !== dateStr
      ));
    } else {
      setSelectedDates(prev => [...prev, new Date(date)]);
    }
  };

  const applyStatusToSelectedDates = async () => {
    if (selectedDates.length === 0) {
      setError('Please select at least one date');
      return;
    }

    setIsSaving(true);
    setError('');

    try {
      const updates = selectedDates.map(date => ({
        date: date.toISOString().split('T')[0],
        isAvailable: bulkOperation.isAvailable,
        price: bulkOperation.price ? parseFloat(bulkOperation.price) * 100 : undefined,
        minimumStay: bulkOperation.minimumStay,
        notes: bulkOperation.notes
      }));

      const response = await apiClient.bulkUpdateAvailability(siteId, updates);
      
      if (response.success) {
        await loadAvailability();
        setSelectedDates([]);
        setRefreshKey(prev => prev + 1); // Force UI refresh
        setBulkOperation({
          isAvailable: true,
          price: '',
          minimumStay: 1,
          notes: ''
        });
      } else {
        setError('Failed to update availability');
      }
    } catch (error) {
      console.error('Error with bulk update:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to update availability';
      
      if (errorMessage.includes('Authentication failed') || errorMessage.includes('Invalid token')) {
        setError('Your session has expired. Please refresh the page and log in again.');
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const makeSelectedDatesAvailable = async () => {
    if (selectedDates.length === 0) {
      setError('Please select at least one date');
      return;
    }

    setIsSaving(true);
    setError('');

    try {
      const updates = selectedDates.map(date => ({
        date: date.toISOString().split('T')[0],
        isAvailable: true,
        price: undefined,
        minimumStay: 1,
        notes: ''
      }));

      const response = await apiClient.bulkUpdateAvailability(siteId, updates);
      
      if (response.success) {
        // Update local availability data immediately
        const datesToMakeAvailable = selectedDates.map(d => d.toISOString().split('T')[0]);
        const newAvailabilityData = availabilityData.filter(item => 
          !datesToMakeAvailable.includes(item.date) || item.isAvailable
        );
        
        console.log('📊 Updated local availability after making dates available');
        setAvailabilityData(newAvailabilityData);
        setSelectedDates([]);
        setRefreshKey(prev => prev + 1); // Force UI refresh
        
        // Sync with server after delay
        setTimeout(async () => {
          await loadAvailability(true); // Skip if too recent
        }, 3000);
      } else {
        setError('Failed to update availability');
      }
    } catch (error) {
      console.error('Error making dates available:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to update availability';
      
      if (errorMessage.includes('Authentication failed') || errorMessage.includes('Invalid token')) {
        setError('Your session has expired. Please refresh the page and log in again.');
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const blockSelectedDates = async () => {
    if (selectedDates.length === 0) {
      setError('Please select at least one date');
      return;
    }

    if (isSaving) {
      console.log('⏳ Save operation already in progress, skipping...');
      return;
    }

    const datesToBlock = selectedDates.map(d => d.toISOString().split('T')[0]);
    console.log('🔨 Starting blockSelectedDates with', selectedDates.length, 'dates');
    console.log('📅 Selected dates:', datesToBlock);
    
    setIsSaving(true);
    setIsOperationInProgress(true); // Protect against interfering API calls
    setError('');
    setJustBlockedDates(datesToBlock); // Show immediate feedback

    try {
      const updates = selectedDates.map(date => ({
        date: date.toISOString().split('T')[0],
        isAvailable: false,
        price: undefined,
        minimumStay: 1,
        notes: ''
      }));

      console.log('📦 Sending updates:', updates);
      const response = await apiClient.bulkUpdateAvailability(siteId, updates);
      console.log('📨 Response received:', response);
      
      if (response.success) {
        console.log('✅ Success! Updating local data immediately...');
        
        // Update local availability data immediately and more reliably
        setAvailabilityData(prevData => {
          const newData = [...prevData];
          
          datesToBlock.forEach(dateStr => {
            const existingIndex = newData.findIndex(item => item.date === dateStr);
            if (existingIndex >= 0) {
              newData[existingIndex] = {
                ...newData[existingIndex],
                isAvailable: false
              };
            } else {
              newData.push({
                id: `temp-${dateStr}`,
                propertyId: siteId,
                date: dateStr,
                isAvailable: false,
                price: undefined,
                minimumStay: 1,
                notes: ''
              });
            }
          });
          
          console.log('📊 New local state:', newData.filter(item => !item.isAvailable));
          return newData;
        });
        
        setSelectedDates([]); // Clear selections
        setRefreshKey(prev => prev + 1); // Force re-render
        
        // Clear the just-blocked visual after a delay
        setTimeout(() => {
          setJustBlockedDates([]);
          console.log('🔄 Cleared just-blocked visual feedback');
        }, 2000);
        
        // End operation protection after some time
        setTimeout(() => {
          setIsOperationInProgress(false);
          console.log('� Operation protection cleared');
        }, 8000); // 8 seconds of protection
        
        // NO AUTOMATIC SERVER SYNC - Trust local state completely
        console.log('🚫 Skipping automatic server sync to preserve local state');
        
      } else {
        console.error('❌ Response not successful:', response);
        setError('Failed to update availability');
        setJustBlockedDates([]); // Clear on error
        setIsOperationInProgress(false); // Clear protection on error
      }
    } catch (error) {
      console.error('💥 Error blocking dates:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to update availability';
      
      if (errorMessage.includes('Authentication failed') || errorMessage.includes('Invalid token')) {
        setError('Your session has expired. Please refresh the page and log in again.');
      } else {
        setError(errorMessage);
      }
      setJustBlockedDates([]); // Clear on error
      setIsOperationInProgress(false); // Clear protection on error
    } finally {
      console.log('🏁 blockSelectedDates finished');
      setIsSaving(false);
    }
  };

  const applyBulkOperation = async () => {
    if (!selectedRange.start || !selectedRange.end) {
      setError('Please select a date range');
      return;
    }

    setIsSaving(true);
    setError('');

    try {
      const updates = [];
      const currentDate = new Date(selectedRange.start);
      const endDate = new Date(selectedRange.end);

      while (currentDate <= endDate) {
        updates.push({
          date: currentDate.toISOString().split('T')[0],
          isAvailable: bulkOperation.isAvailable,
          price: bulkOperation.price ? parseFloat(bulkOperation.price) * 100 : undefined, // Convert to cents
          minimumStay: bulkOperation.minimumStay,
          notes: bulkOperation.notes
        });
        currentDate.setDate(currentDate.getDate() + 1);
      }

      const response = await apiClient.bulkUpdateAvailability(siteId, updates);
      
      if (response.success) {
        await loadAvailability();
        setSelectedRange({ start: null, end: null });
        setRefreshKey(prev => prev + 1); // Force UI refresh
        setBulkOperation({
          isAvailable: true,
          price: '',
          minimumStay: 1,
          notes: ''
        });
      } else {
        setError('Failed to update availability');
      }
    } catch (error) {
      console.error('Error with bulk update:', error);
      setError('Failed to update availability');
    } finally {
      setIsSaving(false);
    }
  };

  const CustomDatePicker = () => (
    <DatePicker
      key={refreshKey} // Force re-render when data changes
      selected={null} // Don't use selected to avoid conflicts with multi-select
      onChange={(date) => {
        if (date) {
          toggleDateSelection(date);
        }
      }}
      inline
      minDate={new Date()}
      maxDate={new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)} // 1 year ahead
      dayClassName={(date) => {
        const isSelected = isDateSelected(date);
        const availability = getDateAvailability(date);
        const dateStr = date.toISOString().split('T')[0];
        const isJustBlocked = justBlockedDates.includes(dateStr);
        
        // Enhanced debug logging with refreshKey
        if (isSelected || isJustBlocked || (availability && !availability.isAvailable)) {
          console.log(`🎨 [refreshKey:${refreshKey}] Styling date ${dateStr}:`, {
            isSelected,
            isJustBlocked, 
            availability: availability ? { 
              id: availability.id,
              isAvailable: availability.isAvailable,
              propertyId: availability.propertyId 
            } : null,
            availabilityDataLength: availabilityData.length,
            finalClass: isSelected ? 'selected-date' : 
                       isJustBlocked ? 'just-blocked-date' : 
                       (availability && !availability.isAvailable) ? 'blocked-date' : 'available-date'
          });
        }
        
        // Priority: Selected > Just Blocked > Blocked > Available
        if (isSelected) return 'selected-date';
        if (isJustBlocked) return 'just-blocked-date'; // Special class for recently blocked
        if (availability && !availability.isAvailable) {
          console.log(`🔴 Applying blocked-date class to ${dateStr}`);
          return 'blocked-date';
        }
        return 'available-date'; // Default available
      }}
      renderDayContents={(day, date) => {
        const availability = getDateAvailability(date!);
        const isSelected = isDateSelected(date!);
        
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            <span className={availability && !availability.isAvailable && !isSelected ? 'line-through opacity-60' : ''}>
              {day}
            </span>
            {isSelected && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full border border-white shadow-sm"></div>
            )}
          </div>
        );
      }}
    />
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Loading calendar...</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Calendar Management - {siteName}
        </h2>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ✕
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Calendar Section */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Click dates to select multiple dates
            </h3>
            <button
              onClick={() => {
                console.log('🔄 Manual refresh requested');
                setIsOperationInProgress(false); // Clear any protection
                loadAvailability(false, false); // Force reload
              }}
              disabled={isLoading}
              className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center space-x-1"
            >
              <span>🔄</span>
              <span>{isLoading ? 'Loading...' : 'Refresh'}</span>
            </button>
          </div>
          
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-green-50 border border-green-300 rounded mr-2"></div>
                <span>Available</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-gray-800 border border-gray-600 rounded mr-2 relative opacity-70">
                  <span className="absolute inset-0 flex items-center justify-center text-red-500 text-xs font-bold">✕</span>
                </div>
                <span>Blocked</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-blue-600 border-2 border-blue-800 rounded mr-2 relative shadow-md">
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full border border-white"></div>
                </div>
                <span>Selected</span>
              </div>
            </div>
            
            {/* Operation Status */}
            {isOperationInProgress && (
              <div className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                🔒 Changes protected
              </div>
            )}
          </div>

          <CustomDatePicker />

          {/* Selected Dates Display */}
          {selectedDates.length > 0 && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-semibold text-blue-900">
                  Selected Dates ({selectedDates.length})
                </h4>
                <button
                  onClick={() => setSelectedDates([])}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Clear All
                </button>
              </div>
              <div className="text-sm text-blue-800 max-h-20 overflow-y-auto">
                {selectedDates
                  .sort((a, b) => a.getTime() - b.getTime())
                  .map(date => date.toLocaleDateString())
                  .join(', ')}
              </div>
            </div>
          )}

          {selectedDate && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-2">
                {selectedDate.toLocaleDateString()} Details
              </h4>
              {(() => {
                const availability = getDateAvailability(selectedDate);
                return (
                  <div className="space-y-2 text-sm">
                    <p>Status: <span className={`font-semibold ${availability?.isAvailable !== false ? 'text-green-600' : 'text-red-600'}`}>
                      {availability?.isAvailable !== false ? 'Available' : 'Blocked'}
                    </span></p>
                    {availability?.price && (
                      <p>Custom Price: ${(availability.price / 100).toFixed(2)}</p>
                    )}
                    {availability?.minimumStay && availability.minimumStay > 1 && (
                      <p>Minimum Stay: {availability.minimumStay} nights</p>
                    )}
                    {availability?.notes && (
                      <p>Notes: {availability.notes}</p>
                    )}
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Bulk Operations Section */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Manage Selected Dates
          </h3>

          {/* Quick Actions for Selected Dates */}
          {selectedDates.length > 0 && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-3">Apply to {selectedDates.length} Selected Date{selectedDates.length !== 1 ? 's' : ''}</h4>
              <div className="space-y-3">
                <div className="flex space-x-2">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      makeSelectedDatesAvailable();
                    }}
                    disabled={isSaving}
                    className="flex-1 bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    ✅ Make Available
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      blockSelectedDates();
                    }}
                    disabled={isSaving}
                    className="flex-1 bg-red-600 text-white px-3 py-2 rounded hover:bg-red-700 transition-colors disabled:opacity-50"
                  >
                    ❌ Block Dates
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Availability Status for Bulk Actions
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    checked={bulkOperation.isAvailable}
                    onChange={() => setBulkOperation(prev => ({ ...prev, isAvailable: true }))}
                    className="mr-2"
                  />
                  Available
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    checked={!bulkOperation.isAvailable}
                    onChange={() => setBulkOperation(prev => ({ ...prev, isAvailable: false }))}
                    className="mr-2"
                  />
                  Blocked
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Custom Price (optional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={bulkOperation.price}
                  onChange={(e) => setBulkOperation(prev => ({ ...prev, price: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  placeholder="285.00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Stay
                </label>
                <select
                  value={bulkOperation.minimumStay}
                  onChange={(e) => setBulkOperation(prev => ({ ...prev, minimumStay: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                >
                  {[1,2,3,4,5,6,7].map(num => (
                    <option key={num} value={num}>{num} night{num !== 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes (optional)
              </label>
              <textarea
                value={bulkOperation.notes}
                onChange={(e) => setBulkOperation(prev => ({ ...prev, notes: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Holiday pricing, maintenance, etc."
              />
            </div>

            <button
              onClick={applyStatusToSelectedDates}
              disabled={isSaving || selectedDates.length === 0}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? 'Updating...' : `Apply to ${selectedDates.length} Selected Date${selectedDates.length !== 1 ? 's' : ''}`}
            </button>
          </div>

          {/* Date Range Selection */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-3">Date Range Selection</h4>
            <div className="grid grid-cols-2 gap-4 mb-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date
                </label>
                <DatePicker
                  selected={selectedRange.start}
                  onChange={(date) => setSelectedRange(prev => ({ ...prev, start: date }))}
                  minDate={new Date()}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  placeholderText="Select start date"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date
                </label>
                <DatePicker
                  selected={selectedRange.end}
                  onChange={(date) => setSelectedRange(prev => ({ ...prev, end: date }))}
                  minDate={selectedRange.start || new Date()}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  placeholderText="Select end date"
                />
              </div>
            </div>
            <button
              onClick={applyBulkOperation}
              disabled={isSaving || !selectedRange.start || !selectedRange.end}
              className="w-full bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? 'Updating...' : 'Apply to Date Range'}
            </button>
          </div>

          {/* Quick Actions */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-3">Quick Actions</h4>
            <div className="space-y-2">
              <button
                onClick={() => {
                  const today = new Date();
                  const dates = [];
                  for (let i = 0; i < 30; i++) {
                    const date = new Date(today);
                    date.setDate(today.getDate() + i);
                    dates.push(date);
                  }
                  setSelectedDates(dates);
                }}
                className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
              >
                � Select next 30 days
              </button>
              <button
                onClick={() => {
                  const today = new Date();
                  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
                  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                  const dates = [];
                  for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
                    if (d >= today) {
                      dates.push(new Date(d));
                    }
                  }
                  setSelectedDates(dates);
                  setBulkOperation(prev => ({ ...prev, isAvailable: false, notes: 'Blocked for maintenance' }));
                }}
                className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
              >
                🚫 Block rest of this month
              </button>
              <button
                onClick={() => {
                  const christmas = new Date(2025, 11, 25); // December 25, 2025
                  const newYear = new Date(2026, 0, 1); // January 1, 2026
                  const dates = [];
                  for (let d = new Date(christmas); d <= newYear; d.setDate(d.getDate() + 1)) {
                    dates.push(new Date(d));
                  }
                  setSelectedDates(dates);
                  setBulkOperation(prev => ({ ...prev, isAvailable: true, price: '450', notes: 'Holiday premium pricing' }));
                }}
                className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
              >
                🎄 Select holiday dates (Christmas - New Year)
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .available-date {
          background-color: #f0fdf4 !important;
          border: 1px solid #bbf7d0 !important;
          color: #15803d !important;
          position: relative !important;
        }
        .blocked-date {
          background-color: #1f2937 !important;
          border: 1px solid #374151 !important;
          color: #9ca3af !important;
          position: relative !important;
          opacity: 0.7 !important;
        }
        .selected-date {
          background-color: #2563eb !important;
          border: 2px solid #1d4ed8 !important;
          color: white !important;
          font-weight: bold !important;
          position: relative !important;
          box-shadow: 0 0 0 2px #93c5fd !important;
        }
        .react-datepicker__day--selected {
          background-color: #2563eb !important;
          color: white !important;
          border: 2px solid #1d4ed8 !important;
          box-shadow: 0 0 0 2px #93c5fd !important;
        }
        .react-datepicker__day:hover:not(.selected-date) {
          background-color: #e0e7ff !important;
          border-color: #c7d2fe !important;
        }
        .selected-date:hover {
          background-color: #1d4ed8 !important;
          border-color: #1e40af !important;
        }
        .blocked-date::after {
          content: '✕';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          color: #ef4444;
          font-weight: bold;
          font-size: 14px;
          pointer-events: none;
        }
        .react-datepicker__day {
          position: relative !important;
          border-radius: 6px !important;
          margin: 1px !important;
          transition: all 0.2s ease !important;
        }
      `}</style>
    </div>
  );
}

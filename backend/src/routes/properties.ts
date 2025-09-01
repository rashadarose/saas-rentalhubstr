import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth';
import Database from '../database';

const router = express.Router();

// Get all properties for the authenticated user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated'
      });
    }

    // Get all sites for this user first, then get properties for those sites
    const [sites] = await Database.query(`
      SELECT id, name as siteName, subdomain, created_at 
      FROM sites 
      WHERE user_id = ? 
      ORDER BY created_at DESC
    `, [userId]) as [any[], any];

    // For now, let's return mock data based on sites
    // In a real implementation, you'd query actual properties
    const properties = sites.map((site: any, index: number) => ({
      id: `property-${site.id}`,
      siteId: site.id,
      name: site.siteName || `Property ${index + 1}`,
      location: 'Location TBD', // Will be filled from actual property data
      pricePerNight: 150 + (index * 25), // Mock pricing
      maxGuests: 4 + (index * 2),
      bedrooms: 2 + index,
      bathrooms: 1 + index,
      createdAt: site.created_at,
      status: 'active' as const
    }));

    res.json({
      success: true,
      data: properties
    });
  } catch (error) {
    console.error('Error fetching properties:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch properties'
    });
  }
});

// Get properties by site ID
router.get('/site/:siteId', authenticateToken, async (req, res) => {
  try {
    const { siteId } = req.params;

    // Mock properties data
    const properties = [
      {
        id: 'property-1',
        siteId,
        name: 'Cozy Mountain Cabin',
        description: 'A beautiful cabin with mountain views',
        address: '123 Mountain Road, Aspen, CO',
        price: 25000, // Price in cents
        maxGuests: 4,
        bedrooms: 2,
        bathrooms: 1,
        amenities: ['WiFi', 'Fireplace', 'Hot Tub', 'Kitchen'],
        images: ['image1.jpg', 'image2.jpg'],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    res.json({
      success: true,
      data: properties
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Create property
router.post('/', [
  authenticateToken,
  body('siteId').isString(),
  body('name').trim().isLength({ min: 1 }),
  body('description').trim().isLength({ min: 1 }),
  body('address').trim().isLength({ min: 1 }),
  body('price').isNumeric().isFloat({ min: 0 }),
  body('maxGuests').isInt({ min: 1 }),
  body('bedrooms').isInt({ min: 0 }),
  body('bathrooms').isNumeric().isFloat({ min: 0 })
], async (req: express.Request, res: express.Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const propertyData = req.body;

    // Mock property creation
    const newProperty = {
      id: 'new-property-id',
      ...propertyData,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    res.status(201).json({
      success: true,
      data: newProperty,
      message: 'Property created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Check availability
router.post('/check-availability', [
  body('propertyId').isString(),
  body('checkIn').isISO8601(),
  body('checkOut').isISO8601(),
  body('guests').isInt({ min: 1 })
], async (req: express.Request, res: express.Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { propertyId, checkIn, checkOut, guests } = req.body;
    
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Validate dates
    if (checkInDate < today) {
      return res.status(400).json({
        success: false,
        error: 'Check-in date cannot be in the past'
      });
    }

    if (checkOutDate <= checkInDate) {
      return res.status(400).json({
        success: false,
        error: 'Check-out date must be after check-in date'
      });
    }

    // Calculate nights
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (nights < 1 || nights > 30) {
      return res.status(400).json({
        success: false,
        error: 'Stay must be between 1 and 30 nights'
      });
    }

    // Check if property exists and get its default price
    const propertyQuery = 'SELECT price, max_guests FROM properties WHERE id = ? OR id = (SELECT property_id FROM sites WHERE id = ?)';
    const [propertyRows] = await Database.query(propertyQuery, [propertyId, propertyId]);
    
    if (!Array.isArray(propertyRows) || propertyRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Property not found'
      });
    }

    const property = propertyRows[0] as any;
    
    // Check if guest count exceeds maximum
    if (guests > property.max_guests) {
      return res.status(400).json({
        success: false,
        error: `Maximum ${property.max_guests} guests allowed`
      });
    }

    // Check existing bookings for conflicting dates
    const bookingConflictQuery = `
      SELECT COUNT(*) as conflict_count 
      FROM bookings 
      WHERE property_id = ? 
      AND status IN ('confirmed', 'pending')
      AND (
        (check_in <= ? AND check_out > ?) OR
        (check_in < ? AND check_out >= ?) OR
        (check_in >= ? AND check_out <= ?)
      )
    `;
    
    const checkInStr = checkInDate.toISOString().split('T')[0];
    const checkOutStr = checkOutDate.toISOString().split('T')[0];
    
    const [conflictRows] = await Database.query(bookingConflictQuery, [
      propertyId,
      checkInStr, checkInStr,  // Existing booking starts before/on check-in and ends after check-in
      checkOutStr, checkOutStr, // Existing booking starts before check-out and ends on/after check-out
      checkInStr, checkOutStr   // Existing booking is completely within the requested period
    ]);

    const hasConflict = (conflictRows as any[])[0].conflict_count > 0;

    // Check availability table for specific date restrictions
    const availabilityQuery = `
      SELECT date, is_available, price, minimum_stay
      FROM availability 
      WHERE property_id = ? 
      AND date >= ? 
      AND date < ?
      ORDER BY date
    `;

    const [availabilityRows] = await Database.query(availabilityQuery, [
      propertyId, checkInStr, checkOutStr
    ]);

    let isAvailable = !hasConflict;
    let totalPrice = 0;
    let unavailableDates: string[] = [];

    // Check each date in the range
    const currentDate = new Date(checkInDate);
    while (currentDate < checkOutDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      
      // Check if this specific date has availability restrictions
      const dayAvailability = (availabilityRows as any[]).find(row => row.date === dateStr);
      
      if (dayAvailability) {
        if (!dayAvailability.is_available) {
          isAvailable = false;
          unavailableDates.push(dateStr);
        }
        
        // Use custom price if available, otherwise default property price
        const dayPrice = dayAvailability.price ? dayAvailability.price / 100 : property.price / 100;
        totalPrice += dayPrice;
        
        // Check minimum stay requirement
        if (dayAvailability.minimum_stay && nights < dayAvailability.minimum_stay) {
          return res.status(400).json({
            success: false,
            error: `Minimum stay of ${dayAvailability.minimum_stay} nights required for selected dates`
          });
        }
      } else {
        // No specific availability record, use default property price
        totalPrice += property.price / 100;
      }
      
      currentDate.setDate(currentDate.getDate() + 1);
    }

    res.json({
      success: true,
      data: { 
        available: isAvailable,
        totalPrice: Math.round(totalPrice * 100), // Return in cents
        pricePerNight: property.price / 100,
        nights,
        unavailableDates,
        hasBookingConflict: hasConflict
      },
      message: isAvailable ? 'Dates are available' : 'Selected dates are not available'
    });
  } catch (error) {
    console.error('Availability check error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Get availability data for a property (blocked dates, etc.)
router.get('/:propertyId/availability', async (req, res) => {
  try {
    const { propertyId } = req.params;

    // For now, return mock blocked dates
    // In a real implementation, you'd query your booking database
    const blockedDates = [
      { date: '2025-07-20', reason: 'Booked' },
      { date: '2025-07-21', reason: 'Booked' },
      { date: '2025-07-25', reason: 'Maintenance' },
      { date: '2025-08-01', reason: 'Booked' },
      { date: '2025-08-02', reason: 'Booked' },
      { date: '2025-08-03', reason: 'Booked' }
    ];

    res.json({
      success: true,
      data: {
        propertyId,
        blockedDates,
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching availability:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch availability data'
    });
  }
});

export default router;

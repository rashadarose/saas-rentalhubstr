import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth';
import Database from '../database';

const router = express.Router();

// Create booking (public endpoint - no authentication required for guest bookings)
router.post('/', [
  body('siteId').optional().isString(),
  body('propertyId').isString(),
  body('guestName').trim().isLength({ min: 1 }),
  body('guestEmail').isEmail(),
  body('guestPhone').trim().isLength({ min: 1 }),
  body('checkIn').isISO8601(),
  body('checkOut').isISO8601(),
  body('guests').isInt({ min: 1 }),
  body('totalAmount').isNumeric()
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

    const {
      siteId,
      propertyId,
      guestName,
      guestEmail,
      guestPhone,
      checkIn,
      checkOut,
      guests,
      totalAmount,
      breakdown
    } = req.body;

    // Validate dates
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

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

    // Insert booking into database
    const bookingQuery = `
      INSERT INTO bookings (
        property_id, guest_name, guest_email, guest_phone, 
        check_in, check_out, guests, total_amount, status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    `;

    const notes = breakdown ? JSON.stringify(breakdown) : null;
    
    const [result] = await Database.query(bookingQuery, [
      propertyId,
      guestName.trim(),
      guestEmail.trim(),
      guestPhone.trim(),
      checkInDate.toISOString().split('T')[0], // Format as YYYY-MM-DD
      checkOutDate.toISOString().split('T')[0],
      guests,
      Math.round(totalAmount * 100), // Convert to cents
      notes
    ]);

    // Get the inserted booking
    const bookingId = (result as any).insertId;
    const selectQuery = 'SELECT * FROM bookings WHERE id = ?';
    const [bookingRows] = await Database.query(selectQuery, [bookingId]);

    const newBooking = (bookingRows as any[])[0];

    res.status(201).json({
      success: true,
      data: {
        id: newBooking.id,
        propertyId: newBooking.property_id,
        guestName: newBooking.guest_name,
        guestEmail: newBooking.guest_email,
        guestPhone: newBooking.guest_phone,
        checkIn: newBooking.check_in,
        checkOut: newBooking.check_out,
        guests: newBooking.guests,
        totalAmount: newBooking.total_amount / 100, // Convert back from cents
        status: newBooking.status,
        createdAt: newBooking.created_at,
        updatedAt: newBooking.updated_at
      },
      message: 'Booking created successfully'
    });
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Get bookings for authenticated user
router.get('/', authenticateToken, async (req: express.Request, res: express.Response) => {
  try {
    const { siteId, propertyId } = req.query;
    
    let query = `
      SELECT b.*, p.name as property_name 
      FROM bookings b 
      LEFT JOIN properties p ON b.property_id = p.id 
      WHERE 1=1
    `;
    const params: any[] = [];
    
    if (propertyId) {
      query += ' AND b.property_id = ?';
      params.push(propertyId);
    }
    
    if (siteId) {
      query += ' AND p.site_id = ?';
      params.push(siteId);
    }
    
    query += ' ORDER BY b.created_at DESC';
    
    const [rows] = await Database.query(query, params);
    const bookings = (rows as any[]).map(booking => ({
      id: booking.id,
      propertyId: booking.property_id,
      propertyName: booking.property_name,
      guestName: booking.guest_name,
      guestEmail: booking.guest_email,
      guestPhone: booking.guest_phone,
      checkIn: booking.check_in,
      checkOut: booking.check_out,
      guests: booking.guests,
      totalAmount: booking.total_amount / 100, // Convert from cents
      status: booking.status,
      notes: booking.notes,
      createdAt: booking.created_at,
      updatedAt: booking.updated_at
    }));

    res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Confirm booking
router.post('/:id/confirm', authenticateToken, async (req: express.Request, res: express.Response) => {
  try {
    const { id } = req.params;

    // Update booking status to confirmed
    const updateQuery = 'UPDATE bookings SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    await Database.query(updateQuery, ['confirmed', id]);

    // Get updated booking
    const selectQuery = 'SELECT * FROM bookings WHERE id = ?';
    const [rows] = await Database.query(selectQuery, [id]);
    const booking = (rows as any[])[0];

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    res.json({
      success: true,
      data: {
        id: booking.id,
        status: booking.status,
        updatedAt: booking.updated_at
      },
      message: 'Booking confirmed successfully'
    });
  } catch (error) {
    console.error('Booking confirmation error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Cancel booking
router.post('/:id/cancel', authenticateToken, async (req: express.Request, res: express.Response) => {
  try {
    const { id } = req.params;

    // Update booking status to cancelled
    const updateQuery = 'UPDATE bookings SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    await Database.query(updateQuery, ['cancelled', id]);

    // Get updated booking
    const selectQuery = 'SELECT * FROM bookings WHERE id = ?';
    const [rows] = await Database.query(selectQuery, [id]);
    const booking = (rows as any[])[0];

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    res.json({
      success: true,
      data: {
        id: booking.id,
        status: booking.status,
        updatedAt: booking.updated_at
      },
      message: 'Booking cancelled successfully'
    });
  } catch (error) {
    console.error('Booking cancellation error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

export default router;

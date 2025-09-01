-- ================================
-- DUMMY DATA FOR COZY MOUNTAIN GETAWAY
-- ================================
-- Run this in phpMyAdmin to add appealing dummy data
-- for user jodee@gmail.com

-- First, let's make sure we have the user jodee@gmail.com
-- (This will only insert if the user doesn't already exist)
INSERT IGNORE INTO users (id, email, name, password, role) 
VALUES (
    'user-jodee-123', 
    'jodee@gmail.com', 
    'Jodee Mountain', 
    '$2b$10$bqWww6yEH/rUpi/XJuYZhe7m76iVJ8NTSetZZS7ZvdcI2bdbK1qje', 
    'owner'
);

-- Add a beautiful mountain property site for Jodee
INSERT INTO sites (id, user_id, name, subdomain, description, is_active, property_config) 
VALUES (
    'site-cozy-mountain-001',
    'user-jodee-123',
    'Cozy Mountain Getaway',
    'cozy-mountain-retreat',
    'A stunning mountain retreat perfect for families and couples seeking adventure and relaxation',
    TRUE,
    JSON_OBJECT(
        'businessName', 'Mountain Peak Rentals',
        'propertyName', 'Cozy Mountain Getaway',
        'tagline', 'Where Adventure Meets Serenity',
        'description', 'Escape to our breathtaking mountain retreat nestled among towering pines and pristine wilderness. This beautifully appointed cabin offers the perfect blend of rustic charm and modern amenities, featuring panoramic mountain views, a crackling fireplace, and access to world-class hiking trails. Whether you\'re seeking adventure or tranquility, our getaway provides the ideal base for creating unforgettable memories.',
        'location', 'Blue Ridge Mountains, Colorado',
        'pricePerNight', 285,
        'cleaningFee', 75,
        'serviceFeePercent', 12,
        'maxGuests', 8,
        'bedrooms', 4,
        'bathrooms', 3,
        'phone', '(555) MOUNTAIN',
        'email', 'jodee@gmail.com',
        'amenities', JSON_ARRAY(
            'Mountain Views',
            'Hot Tub on Deck',
            'Fireplace',
            'Full Kitchen',
            'WiFi',
            'Game Room',
            'Hiking Trails Access',
            'Fire Pit',
            'BBQ Grill',
            'Parking',
            'Pet Friendly',
            'Washer/Dryer',
            'Coffee Bar',
            'Smart TV',
            'Board Games'
        ),
        'houseRules', JSON_ARRAY(
            'Check-in: 4:00 PM - 8:00 PM',
            'Check-out: 11:00 AM',
            'Maximum 8 guests',
            'No smoking inside',
            'Pets welcome with $50 fee',
            'Quiet hours: 10 PM - 8 AM',
            'Please respect wildlife',
            'Clean up after use'
        ),
        'unavailableDates', JSON_ARRAY(
            '2025-07-25',
            '2025-07-26',
            '2025-08-15',
            '2025-08-16',
            '2025-09-01',
            '2025-09-02',
            '2025-12-24',
            '2025-12-25',
            '2025-12-31',
            '2026-01-01'
        ),
        'images', JSON_OBJECT(
            'hero', 'cabin-1.jpg',
            'gallery', JSON_ARRAY(
                'cabin-1.jpg',
                'modern-house-1.jpg',
                'modern-house-2.jpg',
                'villa-1.jpg',
                'apartment-1.jpg'
            )
        ),
        'features', JSON_ARRAY(
            JSON_OBJECT(
                'title', 'Mountain Paradise',
                'description', 'Wake up to stunning mountain vistas every morning',
                'icon', '🏔️'
            ),
            JSON_OBJECT(
                'title', 'Adventure Ready',
                'description', 'Direct access to hiking trails and outdoor activities',
                'icon', '🥾'
            ),
            JSON_OBJECT(
                'title', 'Luxury Amenities',
                'description', 'Hot tub, fireplace, and premium furnishings',
                'icon', '✨'
            )
        )
    )
);

-- Add the property record
INSERT INTO properties (id, site_id, name, description, address, price, max_guests, bedrooms, bathrooms, amenities, images, is_active)
VALUES (
    'prop-cozy-mountain-001',
    'site-cozy-mountain-001',
    'Cozy Mountain Getaway',
    'A stunning 4-bedroom mountain retreat with panoramic views, hot tub, and direct trail access. Perfect for families and groups seeking adventure and relaxation in the beautiful Blue Ridge Mountains.',
    '1234 Mountain Peak Drive, Blue Ridge Mountains, CO 80424',
    28500, -- $285 per night in cents
    8,
    4,
    3.0,
    JSON_ARRAY(
        'Mountain Views', 'Hot Tub', 'Fireplace', 'Full Kitchen', 'WiFi', 
        'Game Room', 'Hiking Access', 'Fire Pit', 'BBQ Grill', 'Parking'
    ),
    JSON_OBJECT(
        'hero', 'cabin-1.jpg',
        'gallery', JSON_ARRAY('cabin-1.jpg', 'modern-house-1.jpg', 'modern-house-2.jpg', 'villa-1.jpg')
    ),
    TRUE
);

-- Add availability data for the next 6 months (making most dates available)
-- July 2025
INSERT INTO availability (id, property_id, date, is_available, price, minimum_stay) VALUES
('avail-001', 'prop-cozy-mountain-001', '2025-07-11', TRUE, 28500, 2),
('avail-002', 'prop-cozy-mountain-001', '2025-07-12', TRUE, 28500, 2),
('avail-003', 'prop-cozy-mountain-001', '2025-07-13', TRUE, 28500, 2),
('avail-004', 'prop-cozy-mountain-001', '2025-07-14', TRUE, 28500, 2),
('avail-005', 'prop-cozy-mountain-001', '2025-07-15', TRUE, 28500, 2),
('avail-006', 'prop-cozy-mountain-001', '2025-07-16', TRUE, 28500, 2),
('avail-007', 'prop-cozy-mountain-001', '2025-07-17', TRUE, 28500, 2),
('avail-008', 'prop-cozy-mountain-001', '2025-07-18', TRUE, 28500, 2),
('avail-009', 'prop-cozy-mountain-001', '2025-07-19', TRUE, 28500, 2),
('avail-010', 'prop-cozy-mountain-001', '2025-07-20', TRUE, 28500, 2),
('avail-011', 'prop-cozy-mountain-001', '2025-07-21', TRUE, 28500, 2),
('avail-012', 'prop-cozy-mountain-001', '2025-07-22', TRUE, 28500, 2),
('avail-013', 'prop-cozy-mountain-001', '2025-07-23', TRUE, 28500, 2),
('avail-014', 'prop-cozy-mountain-001', '2025-07-24', TRUE, 28500, 2),
('avail-015', 'prop-cozy-mountain-001', '2025-07-25', FALSE, NULL, NULL), -- Unavailable
('avail-016', 'prop-cozy-mountain-001', '2025-07-26', FALSE, NULL, NULL), -- Unavailable
('avail-017', 'prop-cozy-mountain-001', '2025-07-27', TRUE, 28500, 2),
('avail-018', 'prop-cozy-mountain-001', '2025-07-28', TRUE, 28500, 2),
('avail-019', 'prop-cozy-mountain-001', '2025-07-29', TRUE, 28500, 2),
('avail-020', 'prop-cozy-mountain-001', '2025-07-30', TRUE, 28500, 2),
('avail-021', 'prop-cozy-mountain-001', '2025-07-31', TRUE, 28500, 2);

-- August 2025 (Peak summer season - higher prices on weekends)
INSERT INTO availability (id, property_id, date, is_available, price, minimum_stay) VALUES
('avail-022', 'prop-cozy-mountain-001', '2025-08-01', TRUE, 32500, 2), -- Weekend premium
('avail-023', 'prop-cozy-mountain-001', '2025-08-02', TRUE, 32500, 2), -- Weekend premium
('avail-024', 'prop-cozy-mountain-001', '2025-08-03', TRUE, 28500, 2),
('avail-025', 'prop-cozy-mountain-001', '2025-08-04', TRUE, 28500, 2),
('avail-026', 'prop-cozy-mountain-001', '2025-08-05', TRUE, 28500, 2),
('avail-027', 'prop-cozy-mountain-001', '2025-08-06', TRUE, 28500, 2),
('avail-028', 'prop-cozy-mountain-001', '2025-08-07', TRUE, 28500, 2),
('avail-029', 'prop-cozy-mountain-001', '2025-08-08', TRUE, 32500, 2), -- Weekend premium
('avail-030', 'prop-cozy-mountain-001', '2025-08-09', TRUE, 32500, 2), -- Weekend premium
('avail-031', 'prop-cozy-mountain-001', '2025-08-10', TRUE, 28500, 2),
('avail-032', 'prop-cozy-mountain-001', '2025-08-11', TRUE, 28500, 2),
('avail-033', 'prop-cozy-mountain-001', '2025-08-12', TRUE, 28500, 2),
('avail-034', 'prop-cozy-mountain-001', '2025-08-13', TRUE, 28500, 2),
('avail-035', 'prop-cozy-mountain-001', '2025-08-14', TRUE, 28500, 2),
('avail-036', 'prop-cozy-mountain-001', '2025-08-15', FALSE, NULL, NULL), -- Unavailable
('avail-037', 'prop-cozy-mountain-001', '2025-08-16', FALSE, NULL, NULL), -- Unavailable
('avail-038', 'prop-cozy-mountain-001', '2025-08-17', TRUE, 28500, 2),
('avail-039', 'prop-cozy-mountain-001', '2025-08-18', TRUE, 28500, 2),
('avail-040', 'prop-cozy-mountain-001', '2025-08-19', TRUE, 28500, 2),
('avail-041', 'prop-cozy-mountain-001', '2025-08-20', TRUE, 28500, 2),
('avail-042', 'prop-cozy-mountain-001', '2025-08-21', TRUE, 28500, 2),
('avail-043', 'prop-cozy-mountain-001', '2025-08-22', TRUE, 32500, 2), -- Weekend premium
('avail-044', 'prop-cozy-mountain-001', '2025-08-23', TRUE, 32500, 2), -- Weekend premium
('avail-045', 'prop-cozy-mountain-001', '2025-08-24', TRUE, 28500, 2),
('avail-046', 'prop-cozy-mountain-001', '2025-08-25', TRUE, 28500, 2),
('avail-047', 'prop-cozy-mountain-001', '2025-08-26', TRUE, 28500, 2),
('avail-048', 'prop-cozy-mountain-001', '2025-08-27', TRUE, 28500, 2),
('avail-049', 'prop-cozy-mountain-001', '2025-08-28', TRUE, 28500, 2),
('avail-050', 'prop-cozy-mountain-001', '2025-08-29', TRUE, 32500, 2), -- Weekend premium
('avail-051', 'prop-cozy-mountain-001', '2025-08-30', TRUE, 32500, 2), -- Weekend premium
('avail-052', 'prop-cozy-mountain-001', '2025-08-31', TRUE, 28500, 2);

-- Add some sample bookings to show activity
INSERT INTO bookings (id, property_id, guest_name, guest_email, guest_phone, check_in, check_out, guests, total_amount, status, notes)
VALUES 
(
    'booking-mountain-001',
    'prop-cozy-mountain-001',
    'Sarah & Mike Johnson',
    'sarah.johnson@email.com',
    '(555) 123-4567',
    '2025-08-08',
    '2025-08-11',
    4,
    109500, -- 3 nights: 2 weekend nights at $325 + 1 weekday at $285 + fees
    'confirmed',
    '{"nights": 3, "pricePerNight": 305, "subtotal": 915, "cleaningFee": 75, "serviceFee": 105, "total": 1095}'
),
(
    'booking-mountain-002',
    'prop-cozy-mountain-001',
    'The Martinez Family',
    'carlos.martinez@email.com',
    '(555) 987-6543',
    '2025-08-22',
    '2025-08-25',
    6,
    102000, -- 3 nights: 2 weekend nights at $325 + 1 weekday at $285 + fees
    'pending',
    '{"nights": 3, "pricePerNight": 305, "subtotal": 915, "cleaningFee": 75, "serviceFee": 105, "total": 1020}'
);

-- Success message
SELECT 'Dummy data for Cozy Mountain Getaway has been successfully added!' as Message;
SELECT 'User: jodee@gmail.com' as User;
SELECT 'Property: Cozy Mountain Getaway' as Property;
SELECT 'Site ID: site-cozy-mountain-001' as SiteID;
SELECT 'Property ID: prop-cozy-mountain-001' as PropertyID;

// MongoDB Schema Definitions for Property Rental SaaS

// Users Collection
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });

// Example User Document
/*
{
  _id: ObjectId("..."),
  email: "owner@example.com",
  name: "Property Owner",
  password: "$2b$12$...", // bcrypt hashed
  role: "owner", // "admin" | "owner"
  createdAt: ISODate("2024-01-01T00:00:00Z"),
  updatedAt: ISODate("2024-01-01T00:00:00Z")
}
*/

// Sites Collection
db.sites.createIndex({ userId: 1 });
db.sites.createIndex({ subdomain: 1 }, { unique: true });
db.sites.createIndex({ customDomain: 1 }, { sparse: true });
db.sites.createIndex({ isActive: 1 });

// Example Site Document
/*
{
  _id: ObjectId("..."),
  userId: ObjectId("..."),
  name: "Mountain Retreat Rentals",
  subdomain: "mountain-retreat",
  customDomain: "mountainretreat.com", // optional
  description: "Beautiful mountain retreat properties",
  logo: "https://...",
  theme: {
    primaryColor: "#1a365d",
    secondaryColor: "#2d3748",
    fontFamily: "Inter"
  },
  isActive: true,
  createdAt: ISODate("2024-01-01T00:00:00Z"),
  updatedAt: ISODate("2024-01-01T00:00:00Z")
}
*/

// Properties Collection
db.properties.createIndex({ siteId: 1 });
db.properties.createIndex({ price: 1 });
db.properties.createIndex({ maxGuests: 1 });
db.properties.createIndex({ isActive: 1 });
db.properties.createIndex({ "location.coordinates": "2dsphere" }); // For geospatial queries

// Example Property Document
/*
{
  _id: ObjectId("..."),
  siteId: ObjectId("..."),
  name: "Cozy Mountain Cabin",
  description: "A beautiful 2-bedroom cabin with stunning mountain views...",
  address: "123 Mountain Road, Aspen, CO 81611",
  location: {
    type: "Point",
    coordinates: [-106.8175, 39.1911] // [longitude, latitude]
  },
  price: 25000, // Price in cents ($250.00)
  maxGuests: 4,
  bedrooms: 2,
  bathrooms: 1.5,
  amenities: [
    "WiFi",
    "Fireplace",
    "Hot Tub",
    "Full Kitchen",
    "Ski Storage",
    "Mountain Views"
  ],
  images: [
    {
      url: "https://...",
      alt: "Living room with fireplace",
      order: 1
    },
    {
      url: "https://...",
      alt: "Master bedroom",
      order: 2
    }
  ],
  policies: {
    checkIn: "15:00",
    checkOut: "11:00",
    minimumStay: 2,
    cancellationPolicy: "strict"
  },
  isActive: true,
  createdAt: ISODate("2024-01-01T00:00:00Z"),
  updatedAt: ISODate("2024-01-01T00:00:00Z")
}
*/

// Bookings Collection
db.bookings.createIndex({ propertyId: 1 });
db.bookings.createIndex({ guestEmail: 1 });
db.bookings.createIndex({ checkIn: 1 });
db.bookings.createIndex({ checkOut: 1 });
db.bookings.createIndex({ status: 1 });
db.bookings.createIndex({ stripePaymentIntentId: 1 }, { sparse: true });
db.bookings.createIndex({ checkIn: 1, checkOut: 1 }); // Compound index for date ranges

// Example Booking Document
/*
{
  _id: ObjectId("..."),
  propertyId: ObjectId("..."),
  guestName: "John Doe",
  guestEmail: "john@example.com",
  guestPhone: "+1-555-123-4567",
  checkIn: ISODate("2024-02-15T00:00:00Z"),
  checkOut: ISODate("2024-02-18T00:00:00Z"),
  guests: 2,
  totalAmount: 75000, // $750.00 in cents
  breakdown: {
    nightlyRate: 25000,
    nights: 3,
    subtotal: 75000,
    cleaningFee: 5000,
    serviceFee: 9000,
    taxes: 6750,
    total: 95750
  },
  status: "confirmed", // "pending" | "confirmed" | "cancelled" | "completed"
  stripePaymentIntentId: "pi_...",
  notes: "Early check-in requested",
  communication: [
    {
      type: "email",
      subject: "Booking Confirmation",
      sentAt: ISODate("2024-01-01T00:00:00Z")
    }
  ],
  createdAt: ISODate("2024-01-01T00:00:00Z"),
  updatedAt: ISODate("2024-01-01T00:00:00Z")
}
*/

// Availability Collection
db.availability.createIndex({ propertyId: 1, date: 1 }, { unique: true });
db.availability.createIndex({ date: 1 });
db.availability.createIndex({ isAvailable: 1 });

// Example Availability Document
/*
{
  _id: ObjectId("..."),
  propertyId: ObjectId("..."),
  date: ISODate("2024-02-15T00:00:00Z"),
  isAvailable: true,
  price: 30000, // Custom price for this date (optional)
  minimumStay: 3, // Minimum nights required (optional)
  restrictions: {
    noCheckIn: false,
    noCheckOut: false
  },
  createdAt: ISODate("2024-01-01T00:00:00Z"),
  updatedAt: ISODate("2024-01-01T00:00:00Z")
}
*/

// Refresh Tokens Collection
db.refreshTokens.createIndex({ userId: 1 });
db.refreshTokens.createIndex({ token: 1 });
db.refreshTokens.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

// Example Refresh Token Document
/*
{
  _id: ObjectId("..."),
  userId: ObjectId("..."),
  token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  expiresAt: ISODate("2024-01-08T00:00:00Z"),
  createdAt: ISODate("2024-01-01T00:00:00Z")
}
*/

// Site Deployments Collection
db.siteDeployments.createIndex({ siteId: 1 });
db.siteDeployments.createIndex({ status: 1 });
db.siteDeployments.createIndex({ deployedAt: 1 });

// Example Site Deployment Document
/*
{
  _id: ObjectId("..."),
  siteId: ObjectId("..."),
  deploymentUrl: "https://mountain-retreat.property-rentals.com",
  status: "success", // "building" | "success" | "failed"
  buildLog: "Build completed successfully...",
  buildTime: 45, // seconds
  deployedAt: ISODate("2024-01-01T00:00:00Z"),
  createdAt: ISODate("2024-01-01T00:00:00Z")
}
*/

// Analytics Collection (Optional - for tracking property views, bookings, etc.)
db.analytics.createIndex({ propertyId: 1, date: 1 });
db.analytics.createIndex({ siteId: 1, date: 1 });
db.analytics.createIndex({ eventType: 1 });

// Example Analytics Document
/*
{
  _id: ObjectId("..."),
  siteId: ObjectId("..."),
  propertyId: ObjectId("..."), // optional
  eventType: "page_view", // "page_view" | "booking_started" | "booking_completed"
  data: {
    userAgent: "Mozilla/5.0...",
    ipAddress: "192.168.1.1",
    referrer: "https://google.com",
    page: "/property/cozy-mountain-cabin"
  },
  date: ISODate("2024-01-01T00:00:00Z"),
  createdAt: ISODate("2024-01-01T00:00:00Z")
}
*/

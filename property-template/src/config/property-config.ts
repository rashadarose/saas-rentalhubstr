// ================================
// PROPERTY CONFIGURATION FILE
// ================================
// Property owners: Edit this file to customize your rental website
// This is the ONLY file you need to modify to personalize your site

export const propertyConfig = {
  // ===== BASIC PROPERTY INFORMATION =====
  businessName: "Your Business Name",
  propertyName: "Your Amazing Property",
  tagline: "Your Property Tagline",
  description: "Write a compelling description of your property here. Highlight what makes it special and unique.",
  
  // ===== LOCATION =====
  location: "Your City, State/Country",
  address: "123 Property Street, Your City, State 12345", // Optional: full address
  
  // ===== PRICING =====
  pricePerNight: 200, // Price per night in your currency
  currency: "USD", // USD, EUR, CAD, etc.
  cleaningFee: 50,
  serviceFeePercent: 12, // Percentage for service fees
  
  // ===== PROPERTY DETAILS =====
  maxGuests: 6,
  bedrooms: 3,
  bathrooms: 2,
  squareFeet: 1800, // Optional
  
  // ===== CONTACT INFORMATION =====
  phone: "(555) 123-4567",
  email: "your-email@domain.com",
  website: "www.yourwebsite.com", // Optional
  
  // ===== SOCIAL MEDIA =====
  // Leave empty ("") if you don't want to display
  instagram: "", // @yourusername or full URL
  facebook: "", // Page name or full URL
  airbnb: "", // Your Airbnb listing URL
  
  // ===== PROPERTY IMAGES =====
  // Replace these with your actual image filenames
  // Images should be placed in public/images/properties/
  images: {
    hero: "modern-house-1.jpg", // Main image for homepage hero
    gallery: [
      "modern-house-1.jpg",
      "modern-house-2.jpg", 
      "cabin-1.jpg",
      "villa-1.jpg",
      "apartment-1.jpg"
    ]
  },
  
  // ===== AMENITIES =====
  // Add or remove amenities that your property offers
  amenities: [
    "Free WiFi",
    "Full Kitchen",
    "Air Conditioning",
    "Heating",
    "Parking",
    "Washer & Dryer",
    "TV with Cable",
    "Hot Tub",
    "BBQ Grill",
    "Fireplace",
    "Mountain Views",
    "Pet Friendly"
  ],
  
  // ===== HOUSE RULES =====
  // Customize your property rules
  houseRules: [
    "Check-in: 4:00 PM - 10:00 PM",
    "Check-out: 11:00 AM", 
    "No smoking inside",
    "Quiet hours: 10:00 PM - 8:00 AM",
    "No parties or events",
    "Pets allowed with prior approval"
  ],
  
  // ===== UNAVAILABLE DATES =====
  // Add dates when your property is not available (format: YYYY-MM-DD)
  unavailableDates: [
    "2025-01-01", // New Year's Day
    "2025-12-25", // Christmas Day
    // Add more dates as needed
  ],
  
  // ===== FEATURES FOR HOMEPAGE =====
  features: [
    {
      title: "Luxury Accommodations",
      description: "Beautifully appointed rooms with modern amenities",
      icon: "🏠"
    },
    {
      title: "Perfect Location", 
      description: "Close to attractions and natural beauty",
      icon: "📍"
    },
    {
      title: "Premium Amenities",
      description: "Everything you need for a comfortable stay",
      icon: "✨"
    }
  ],
  
  // ===== BOOKING SETTINGS =====
  booking: {
    minNights: 2, // Minimum number of nights
    maxNights: 30, // Maximum number of nights
    advanceBookingDays: 365, // How far in advance guests can book
    instantBook: true, // Allow instant booking without approval
  },
  
  // ===== SEO & METADATA =====
  seo: {
    title: "Your Property Name - Vacation Rental",
    description: "Book your stay at our amazing vacation rental property",
    keywords: "vacation rental, property name, location, booking"
  }
};

export default propertyConfig;

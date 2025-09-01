# Property Booking Template

This is a pre-made, customizable property booking website template that property owners can easily modify to create their own professional rental website.

## 🏠 What You Get

### Beautiful Homepage (`src/app/page.tsx`)
- Hero section with stunning property photos
- Feature highlights
- Property gallery preview
- Contact information
- Call-to-action buttons

### Complete Booking System (`src/app/booking/page.tsx`)
- Interactive photo gallery with navigation
- Date picker with availability calendar
- Guest selection
- Price calculator with fees
- Booking form with guest details
- Professional property details display

## ✨ Easy Customization

### 1. Basic Property Information
Edit the `propertyData` object in both files to customize:

```javascript
const propertyData = {
  // BASIC INFO - Edit these fields
  businessName: "Your Business Name",
  name: "Your Property Name",
  description: "Your property description...",
  price: 250, // Per night price
  maxGuests: 6,
  bedrooms: 3,
  bathrooms: 2,
  location: "Your Location",
  
  // CONTACT INFO
  phone: "(555) 123-4567",
  email: "your@email.com",
  
  // ... more options
};
```

### 2. Images
Replace images in `public/images/properties/` with your photos:
- `modern-house-1.jpg` (main hero image)
- `modern-house-2.jpg`
- `cabin-1.jpg`
- `villa-1.jpg`
- `apartment-1.jpg`

### 3. Amenities
Customize the amenities list:
```javascript
amenities: [
  "Your Amenity 1",
  "Your Amenity 2",
  // Add or remove as needed
]
```

### 4. Availability
Set unavailable dates:
```javascript
unavailableDates: [
  "2025-01-15",
  "2025-01-16",
  // Add your blocked dates
]
```

### 5. House Rules
Customize your property rules:
```javascript
rules: [
  "Check-in: 4:00 PM - 10:00 PM",
  "Your custom rule",
  // Add your rules
]
```

### 6. Pricing
Adjust fees and pricing:
```javascript
price: 350, // Base nightly rate
cleaningFee: 75,
serviceFeePercent: 12 // 12% service fee
```

## 🚀 Features

### ✅ Homepage Features:
- **Responsive Design**: Works on all devices
- **Hero Section**: Stunning full-screen property showcase
- **Feature Cards**: Highlight your property's best features
- **Gallery Preview**: Showcase multiple property photos
- **Contact Integration**: Phone and email links
- **Professional Footer**: Complete contact information

### ✅ Booking Page Features:
- **Interactive Gallery**: Photo carousel with thumbnails
- **Smart Calendar**: Date picker with blocked dates
- **Dynamic Pricing**: Real-time price calculation
- **Guest Management**: Configurable guest limits
- **Booking Form**: Complete guest information capture
- **Price Breakdown**: Transparent fee display
- **Mobile Responsive**: Perfect on all screen sizes

## 🎨 Styling

The template uses:
- **Tailwind CSS**: Modern, utility-first styling
- **Responsive Design**: Mobile-first approach
- **Professional Color Scheme**: Blue and gray palette
- **Smooth Animations**: Hover effects and transitions
- **Clean Typography**: Easy-to-read fonts

## 📱 Pages Included

1. **Homepage** (`/`) - Property showcase and overview
2. **Booking Page** (`/booking`) - Complete booking interface

## 🔧 Technical Features

- **Next.js 14**: Modern React framework
- **TypeScript**: Type-safe development
- **React DatePicker**: Professional calendar component
- **Image Optimization**: Next.js Image component
- **SEO Ready**: Proper meta tags and structure
- **Performance Optimized**: Fast loading and smooth interactions

## 🎯 Perfect For

- **Vacation Rentals**: Airbnb-style properties
- **Bed & Breakfasts**: Small hospitality businesses
- **Boutique Hotels**: Unique accommodation providers
- **Cabin Rentals**: Mountain, lake, or forest retreats
- **Luxury Villas**: High-end property rentals

## 🚀 Getting Started

1. **Customize Property Data**: Edit the `propertyData` objects
2. **Replace Images**: Add your property photos
3. **Update Content**: Modify descriptions and features
4. **Set Availability**: Configure blocked dates
5. **Test Booking Flow**: Ensure everything works
6. **Deploy**: Launch your property website!

## 💡 Pro Tips

- Use high-quality, professional photos for best results
- Keep descriptions concise but compelling
- Set competitive pricing for your market
- Update availability calendar regularly
- Test the booking flow on mobile devices
- Add your actual contact information

---

**Powered by RentalHub** - The easiest way to create professional property rental websites!

# 🎯 Quick Customization Checklist

Follow this checklist to personalize your rental property website. Everything is designed to be simple - no coding experience required!

## ✅ Step 1: Basic Setup (5 minutes)

### Edit Your Property Information
Open `src/config/property-config.ts` and update:

- [ ] **Business Name** - Your company or property management name
- [ ] **Property Name** - The name of your rental property  
- [ ] **Tagline** - A catchy phrase that describes your property
- [ ] **Description** - Write 2-3 sentences about what makes your property special
- [ ] **Location** - City, state/country where your property is located

### Contact Information
- [ ] **Phone** - Your contact phone number
- [ ] **Email** - Your contact email address
- [ ] **Website** - Your website (optional)
- [ ] **Social Media** - Instagram, Facebook, Airbnb links (optional)

## ✅ Step 2: Pricing & Property Details (3 minutes)

- [ ] **Price Per Night** - Your nightly rate
- [ ] **Currency** - USD, EUR, CAD, etc.
- [ ] **Cleaning Fee** - One-time cleaning fee
- [ ] **Max Guests** - Maximum number of guests allowed
- [ ] **Bedrooms** - Number of bedrooms
- [ ] **Bathrooms** - Number of bathrooms

## ✅ Step 3: Add Your Photos (10 minutes)

### Prepare Your Images
1. Take 5-10 high-quality photos of your property
2. Resize them to be web-friendly (recommended: 1200px wide)
3. Name them descriptively: `main-photo.jpg`, `kitchen.jpg`, `bedroom.jpg`, etc.

### Upload Images
1. Place your photos in: `public/images/properties/`
2. Update the image names in `property-config.ts`:
   - `hero: "your-main-photo.jpg"` (this will be your homepage hero image)
   - Add more images to the `gallery` array

**Image Tips:**
- Use .jpg format for photos
- Keep file sizes under 1MB each
- Include: exterior, living areas, bedrooms, kitchen, bathrooms, amenities

## ✅ Step 4: Customize Features & Amenities (5 minutes)

### Amenities
- [ ] Remove amenities you DON'T have
- [ ] Add any special amenities you DO have
- [ ] Common amenities: WiFi, Kitchen, Parking, Hot Tub, Pool, etc.

### House Rules
- [ ] Set your check-in/check-out times
- [ ] Add any specific rules (smoking, pets, noise, etc.)
- [ ] Set guest limits and restrictions

### Features (Homepage)
- [ ] Update the 3 main features that highlight your property
- [ ] Choose appropriate emojis for each feature

## ✅ Step 5: Booking Settings (2 minutes)

- [ ] **Minimum Nights** - Shortest stay allowed
- [ ] **Maximum Nights** - Longest stay allowed  
- [ ] **Unavailable Dates** - Add dates when property isn't available
- [ ] **Booking Settings** - Instant book or require approval

## ✅ Step 6: Test Your Site (5 minutes)

1. **Run the development server:**
   ```bash
   npm run dev
   ```

2. **Open in browser:** http://localhost:3000

3. **Check everything:**
   - [ ] Homepage looks correct with your info
   - [ ] Images display properly
   - [ ] Booking page shows correct pricing
   - [ ] Contact information is accurate
   - [ ] Test the booking form (don't worry, it won't actually book)

## 🚀 Step 7: Go Live!

Once everything looks good:
1. Build your site: `npm run build`
2. Deploy to your hosting platform
3. Point your domain to the hosted site
4. You're live! 🎉

---

## 🆘 Need Help?

### Common Issues:
- **Images not showing?** Check that image files are in `public/images/properties/` and names match exactly in config
- **Site won't start?** Make sure you saved `property-config.ts` and run `npm run dev`
- **Wrong information displaying?** Double-check your edits in `property-config.ts`

### Quick Tips:
- **Save often** - Save your files after making changes
- **Refresh browser** - After making changes, refresh to see updates
- **Check spelling** - Small typos can cause issues
- **Keep backups** - Save a copy of your customized files

### Still Stuck?
Contact support with:
- What you're trying to do
- What's happening instead
- Screenshots if helpful

---

*Total customization time: About 30 minutes for a complete setup!*

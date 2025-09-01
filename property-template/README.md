# 🏠 Your Property Rental Website Template

**Welcome to your ready-to-use vacation rental website!** This template gives you everything you need to create a professional booking website for your property - no coding required.

## 🎯 What You Get

✅ **Beautiful Homepage** - Professional design with your photos and information  
✅ **Complete Booking System** - Date picker, guest selection, and booking forms  
✅ **Price Calculator** - Automatic pricing with cleaning fees and taxes  
✅ **Mobile Friendly** - Looks great on phones, tablets, and computers  
✅ **Contact Forms** - Let guests reach out easily  
✅ **Photo Gallery** - Showcase your property with an interactive gallery  

## 🚀 Quick Start (5 minutes)

### 1. Run the Setup Helper
```bash
npm run setup
```
This shows you exactly what to customize.

### 2. Edit Your Property Details
Open `src/config/property-config.ts` and update:
- Business name and property name
- Your contact information (phone, email)
- Pricing (nightly rate, cleaning fee)
- Property details (bedrooms, bathrooms, max guests)
- Location and description

### 3. Add Your Photos
- Put your photos in `public/images/properties/`
- Update the image names in your config file
- Run `npm run setup-images` for detailed help

### 4. Preview Your Site
```bash
npm run dev
```
Open http://localhost:3000 to see your website!

## 📁 Easy Customization

### All Settings in One Place
Everything is controlled by **one file**: `src/config/property-config.ts`

```javascript
export const propertyConfig = {
  // ✏️ EDIT THESE VALUES
  businessName: "Your Business Name",
  propertyName: "Your Amazing Property",
  tagline: "Perfect Getaway Destination",
  description: "Your property description here...",
  phone: "(555) 123-4567",
  email: "your@email.com",
  pricePerNight: 200,
  // ... and more!
};
```

### What You Can Customize:
- ✏️ **Property Information** - Name, description, location
- 💰 **Pricing** - Nightly rates, cleaning fees, service charges  
- 📞 **Contact Details** - Phone, email, social media
- 🏠 **Property Features** - Bedrooms, bathrooms, max guests
- 🎯 **Amenities** - WiFi, kitchen, hot tub, etc.
- 📋 **House Rules** - Check-in times, policies, restrictions
- 📅 **Availability** - Block out unavailable dates
- 🖼️ **Images** - Hero image and photo gallery

## 📸 Adding Your Photos

1. **Take great photos** of your property (5-10 images recommended)
2. **Save them** to `public/images/properties/`
3. **Use descriptive names**: `main-exterior.jpg`, `kitchen.jpg`, `bedroom.jpg`
4. **Update your config** with the new image names
5. **Restart** your preview: `npm run dev`

**Pro tip**: Run `npm run setup-images` for detailed photo guidance!

## 🎨 Built-in Features

### Homepage Includes:
- Hero section with your main photo
- Property highlights and features  
- Photo gallery preview
- Contact information
- Call-to-action buttons

### Booking Page Includes:
- Interactive photo gallery
- Date picker with availability calendar
- Guest selection dropdown
- Automatic price calculation
- Booking form with guest details
- Property amenities list
- House rules and policies

## 📱 Mobile Ready

Your website automatically looks great on:
- 📱 Smartphones
- 📱 Tablets  
- 💻 Laptops
- 🖥️ Desktop computers

## 🔧 Development Commands

```bash
npm run dev         # Preview your site locally
npm run build       # Build for production
npm run start       # Run production build
npm run setup       # Show setup instructions
npm run setup-images # Image setup help
```

## 📖 Documentation

- **QUICK_SETUP.md** - 30-minute complete setup guide
- **CUSTOMIZATION_GUIDE.md** - Detailed customization options

## 🆘 Need Help?

### Common Questions:

**Q: How do I change the colors/design?**  
A: The template uses a professional blue and gray theme that works for most properties. Color customization requires CSS knowledge.

**Q: Can I add more pages?**  
A: Yes! The template is built with Next.js. You can add pages to the `src/app/` directory.

**Q: How do I make bookings actually work?**  
A: The booking form currently shows a demo message. To process real bookings, you'll need to integrate with a booking service or payment processor.

**Q: Can I add multiple properties?**  
A: This template is designed for one property. For multiple properties, you'd create separate instances or modify the template.

**Q: What if I want to change the layout?**  
A: The layout is in the React components (`src/app/page.tsx` and `src/app/booking/page.tsx`). Basic HTML/React knowledge is needed for layout changes.

### Still Need Help?
- Check that you saved your config file
- Make sure image filenames match exactly (including case)
- Restart the development server after making changes
- Check the browser console for any error messages

## 🎉 You're Ready!

Your professional vacation rental website is ready to customize. Just:

1. **Edit** your config file
2. **Add** your photos  
3. **Preview** with `npm run dev`
4. **Deploy** when ready!

---

*Created with ❤️ for property owners who want a beautiful website without the hassle.*

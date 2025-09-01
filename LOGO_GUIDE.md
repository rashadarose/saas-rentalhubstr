# RentalHub Logo Integration Guide

## Current Logo Implementation

The application now uses your custom RentalHub logos:
- **Text**: "RentalHub" 
- **Main Logo**: rentalHub3.png (transparent background)
- **Additional Logos**: rentalHub1.png and rentalHub2.png
- **Domain**: rentalhubstr.us

## Current Logo Setup

The logos are configured as follows:
- **rentalHub3.png**: Primary logo used for all variants (transparent background, web-optimized)
- **rentalHub1.png & rentalHub2.png**: Available as alternatives
- **Location**: `admin-dashboard/public/` and `backend/public/` folders

## Favicon Update Needed

To complete the branding, consider creating a favicon from rentalHub3.png:
1. Resize rentalHub3.png to 32x32px and 16x16px
2. Convert to .ico format
3. Replace `public/favicon.ico` in admin-dashboard
4. Or use online tools to generate favicon from PNG

## Customizing Logo Usageb Logo Integration Guide

## Current Logo Implementation

The application currently uses your custom logo with:
- **Text**: "RentalHub" 
- **Logo Files**: rentalHub1.png and rentalHub2.png
- **Domain**: rentalhubstr.us

## Adding Your Custom Logo

### 1. Replace the Logo Component

The logo is implemented in `src/components/Logo.tsx`. To use your custom logo:

```tsx
// Option 1: Replace with image
const iconOnly = (
  <img 
    src="/logo-icon.png" 
    alt="RentalHub" 
    className={`${sizeClasses[size]} ${className}`}
  />
);

// Option 2: Replace with SVG
const iconOnly = (
  <svg className={`${sizeClasses[size]} ${className}`} viewBox="0 0 24 24">
    {/* Your SVG logo code here */}
  </svg>
);
```

### 2. Logo File Placement

Place your logo files in the `public` folder:
- `public/logo.png` - Full logo with text
- `public/logo-icon.png` - Icon only
- `public/favicon.ico` - Browser favicon
- `public/logo.svg` - Vector version (recommended)

### 3. Logo Sizes Used

The application uses these logo sizes:
- **Small (sm)**: 32px height - Footer, mobile navigation
- **Medium (md)**: 48px height - Main navigation
- **Large (lg)**: 64px height - Landing page hero

### 4. Logo Variants

Three variants are supported:
- **icon**: Logo mark only
- **text**: Text/wordmark only  
- **full**: Icon + text combination

### 5. Recommended Specifications

For optimal display:
- **Format**: SVG (scalable) or PNG (high-res)
- **Colors**: Works with blue gradient theme
- **Background**: Transparent
- **Aspect ratio**: Square for icon, horizontal for full logo

### 6. Update Favicon

Replace `public/favicon.ico` with your branded favicon.

## Current Branding

- **Primary Color**: Blue (#3B82F6)
- **Secondary Color**: Blue-700 (#1D4ED8)  
- **Font**: Geist Sans (modern, clean)
- **Style**: Professional, modern, trustworthy

Your logo should complement this existing design system.

#!/usr/bin/env node

/**
 * Image Setup Helper
 * 
 * This script helps property owners set up their images correctly
 */

const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, 'public', 'images', 'properties');

console.log('\n📸 Image Setup Helper');
console.log('='.repeat(30));

// Check if images directory exists
if (!fs.existsSync(imagesDir)) {
  console.log('❌ Images directory not found!');
  console.log(`Expected: ${imagesDir}`);
  process.exit(1);
}

// List current images
const files = fs.readdirSync(imagesDir).filter(file => 
  file.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/i)
);

console.log('\n📁 Current images in public/images/properties/:');
if (files.length === 0) {
  console.log('   (No image files found)');
} else {
  files.forEach((file, index) => {
    console.log(`   ${index + 1}. ${file}`);
  });
}

console.log('\n💡 Image Setup Instructions:');
console.log('');
console.log('1. Add your property photos to: public/images/properties/');
console.log('   - Use descriptive names: main-photo.jpg, kitchen.jpg, bedroom.jpg');
console.log('   - Recommended size: 1200px wide or larger');
console.log('   - Supported formats: .jpg, .jpeg, .png, .gif, .webp');

console.log('\n2. Update your config file: src/config/property-config.ts');
console.log('   - Set images.hero to your main photo filename');
console.log('   - Add all your images to the images.gallery array');

console.log('\n📝 Example config:');
console.log(`
images: {
  hero: "main-photo.jpg",
  gallery: [
    "main-photo.jpg",
    "kitchen.jpg", 
    "living-room.jpg",
    "bedroom.jpg",
    "bathroom.jpg"
  ]
}
`);

console.log('\n✅ Image Tips:');
console.log('   • Take photos in good lighting');
console.log('   • Include exterior, interior, and amenity shots');
console.log('   • Keep file sizes under 1MB each for fast loading');
console.log('   • Use the main exterior shot as your hero image');

console.log('\n🔄 After adding images, restart your dev server:');
console.log('   npm run dev');
console.log('');

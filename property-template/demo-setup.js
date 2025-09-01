#!/usr/bin/env node

/**
 * Property Template Setup Demo
 * 
 * This script shows property owners exactly what they need to customize
 * to make their rental property website their own.
 */

console.log('\n🏠 Welcome to Your Property Website Template!');
console.log('='.repeat(50));

console.log('\n✨ Here\'s what you get:');
console.log('📍 Beautiful homepage with your property photos');
console.log('📅 Complete booking system with calendar');
console.log('💰 Automatic price calculation with fees');
console.log('📧 Contact forms and guest information');
console.log('📱 Mobile-friendly design');

console.log('\n🎯 To customize your site:');
console.log('\n1. Edit ONE file: src/config/property-config.ts');
console.log('   - Change your business name');
console.log('   - Add your property details');
console.log('   - Set your pricing');
console.log('   - Add your contact info');

console.log('\n2. Add your photos to: public/images/properties/');
console.log('   - Replace the example images');
console.log('   - Update image names in the config');

console.log('\n3. Customize your features and amenities');
console.log('   - Edit the amenities list');
console.log('   - Set your house rules');
console.log('   - Add unavailable dates');

console.log('\n🚀 Then just run:');
console.log('   npm run dev    (to preview)');
console.log('   npm run build  (to deploy)');

console.log('\n📖 For detailed instructions, see:');
console.log('   - QUICK_SETUP.md (30-minute setup guide)');
console.log('   - CUSTOMIZATION_GUIDE.md (detailed customization)');

console.log('\n💡 The best part?');
console.log('   NO CODING REQUIRED! Just edit the config file.');

console.log('\n' + '='.repeat(50));
console.log('🎉 You\'re ready to create your rental website!');
console.log('');

// Show a quick example of what the config looks like
console.log('📝 Quick example - your config file will look like this:');
console.log(`
export const propertyConfig = {
  businessName: "Your Business Name",
  propertyName: "Your Amazing Property", 
  tagline: "Your Property Tagline",
  description: "Your property description...",
  location: "Your City, State",
  pricePerNight: 200,
  phone: "(555) 123-4567",
  email: "your@email.com",
  // ... and much more!
};
`);

console.log('💪 That\'s it! Edit those values and you\'re done.');
console.log('');

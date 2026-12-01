/**
 * Icon Generator for Impulsifier PWA
 * 
 * Run with: node generate-icons.js
 * 
 * Requires: npm install sharp
 * Or use online tools like:
 * - https://realfavicongenerator.net/
 * - https://www.pwabuilder.com/imageGenerator
 * - https://maskable.app/editor
 */

const fs = require('fs');
const path = require('path');

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const iconsDir = path.join(__dirname, 'icons');

console.log('📱 Impulsifier Icon Generator');
console.log('==============================');
console.log('');
console.log('This script requires "sharp" package. Install it first:');
console.log('  npm install sharp');
console.log('');
console.log('Or use these online tools (easier, no install needed):');
console.log('  1. https://www.pwabuilder.com/imageGenerator - Upload icons/icon.svg');
console.log('  2. https://realfavicongenerator.net/ - Upload icons/icon.svg');
console.log('  3. https://maskable.app/editor - Upload icons/icon.svg, check "Maskable"');
console.log('');
console.log('Required PNG sizes to generate in icons/ folder:');
sizes.forEach(size => {
  console.log(`  - icon-${size}x${size}.png (${size}x${size})`);
});
console.log('');
console.log('The icon.svg is already created as your source.');
console.log('Design: Dark blue/purple gradient background with gold coin');
console.log('        and red pause symbol (representing "stop and think")');
console.log('');
console.log('After generating, verify with:');
console.log('  npx serve .  (then test at http://localhost:3000)');
console.log('');
console.log('For GitHub Pages deploy:');
console.log('  1. Push to GitHub repo');
console.log('  2. Settings > Pages > Deploy from branch (main)');
console.log('  3. Your PWA will be at https://username.github.io/repo-name/');
# Impulsifier - Impulse Buying Decision Helper

A Progressive Web App (PWA) to help you think before you spend. Built with the same design language as Money Manager PWA.

## Features

- **Profile Setup**: Enter name, monthly salary, working days/week, hours/day
- **Hourly Rate Calculation**: Automatically computes your true hourly rate
- **Wishlist**: Add products with name and price
- **Work Time Display**: Shows each product's cost in hours/days of work
- **Three Actions per Product**:
  - **Buy** → Moves to Purchased list
  - **Later** → Moves to Buy Later list + optional reminder
  - **Reject** → Removes product
- **Buy Later List**: Separate list with reminders
- **Purchased List**: Track what you've bought
- **Statistics**: View totals, work-time equivalents
- **Reminders**: Browser notifications (with permission) or in-app fallback
- **PWA Ready**: Installable, offline-capable, GitHub Pages deployable

## Project Structure

```
Impulsifier/
├── index.html          # Main HTML
├── style.css           # Styling (Money Manager design language)
├── app.js              # Application logic
├── manifest.json       # PWA manifest
├── sw.js               # Service worker
├── generate-icons.js   # Icon generation helper
├── icons/
│   ├── icon.svg        # Source SVG (512x512)
│   └── icon-*.png      # Generated PNGs (required)
└── README.md
```

## Quick Start

### 1. Generate Icons (Required)

**Option A: Online (Recommended, no install)**
1. Open https://www.pwabuilder.com/imageGenerator
2. Upload `icons/icon.svg`
3. Download generated zip
4. Extract PNGs to `icons/` folder

**Option B: Node.js**
```bash
npm install sharp
node generate-icons.js
```

Required sizes: 72, 96, 128, 144, 152, 192, 384, 512

### 2. Test Locally

```bash
# Using Python
python3 -m http.server 8000

# Or Node.js
npx serve .
```

Open http://localhost:8000 (or 3000)

### 3. Deploy to GitHub Pages

1. Create new GitHub repo (e.g., `Impulsifier`)
2. Push this folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOURUSERNAME/Impulsifier.git
   git push -u origin main
   ```
3. Go to Settings → Pages
4. Source: "Deploy from a branch" → `main` → `/ (root)`
5. Save → Your PWA at `https://YOURUSERNAME.github.io/Impulsifier/`

## Icon Design

The `icons/icon.svg` features:
- Dark blue/purple gradient background (matching app theme)
- Gold coin representing money/value
- Red pause symbol (⏸) representing "stop and think"
- Subtle ₹ symbol hint

All icons are **maskable** (safe area centered) for proper display on Android adaptive icons.

## Data Storage

All data stored in `localStorage`:
- `impulsifierProfile` - User profile
- `impulsifierWishlist` - Active wishlist
- `impulsifierBuyLater` - Deferred purchases
- `impulsifierPurchased` - Completed purchases
- `impulsifierReminders` - Notification schedules

## Reminder System

1. Click "Later" on any wishlist item
2. Choose hours or days
3. Grant notification permission when prompted
4. System notification appears at set time (even if app closed)
5. Fallback: In-app toast if notifications blocked

## Customization

### Colors (CSS Variables in style.css)
```css
:root {
  --blue: #3b82f6;      /* Primary */
  --accent: #8b5cf6;    /* Secondary */
  --green: #22c55e;     /* Success/Buy */
  --red: #ef4444;       /* Danger/Reject */
  --gold: #fbbf24;      /* Warning/Later/Work-time */
}
```

### Currency
Currently hardcoded to INR (₹). To change, update `money()` function in `app.js`.

## Browser Support

- Chrome/Edge 70+
- Firefox 65+
- Safari 14.1+
- Samsung Internet 11+

## License

MIT - Feel free to modify and use.
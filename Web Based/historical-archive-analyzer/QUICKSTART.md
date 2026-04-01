# Quick Start Guide - Historical Web Archive Diff Analyzer

## ⚡ Fast Setup (5 minutes)

### Step 1: Install Dependencies (2 minutes)

Open **TWO** terminal windows in the project folder.

**Terminal 1 - Backend:**

```bash
cd backend
npm install
```

**Terminal 2 - Frontend:**

```bash
cd frontend
npm install
```

### Step 2: Start Servers (1 minute)

**Terminal 1 - Start Backend:**

```bash
cd backend
npm start
```

✅ You should see: `🚀 Historical Archive Analyzer API running on port 5000`

**Terminal 2 - Start Frontend:**

```bash
cd frontend
npm run dev
```

✅ You should see: `Local: http://localhost:3000`

### Step 3: Open Browser

Navigate to: **http://localhost:3000**

### Step 4: Test the App (2 minutes)

1. **Enter a URL**: Type `example.com` or `github.com`
2. **Click "Analyze"**: Wait 5-10 seconds
3. **Select Snapshots**: Choose two different dates
4. **Click "Compare Snapshots"**: View the results!

---

## 🎯 Example URLs to Try

These websites have extensive archive history:

- `example.com` - Simple, fast to analyze
- `github.com` - Tech company with many changes
- `google.com` - See how Google evolved
- `wikipedia.org` - Educational content changes
- `bbc.com` - News site transformations

---

## 📦 What Gets Installed?

### Backend (Node.js)

- express - Web server
- axios - HTTP requests
- cheerio - HTML parsing
- diff-match-patch - Text comparison
- cors - API security

### Frontend (React)

- react - UI framework
- vite - Development server
- tailwindcss - Styling
- axios - API calls

---

## 🔍 Verify Installation

### Check Backend:

```bash
curl http://localhost:5000/api/health
```

Should return: `{"status":"OK","timestamp":"..."}`

### Check Frontend:

Open http://localhost:3000 - You should see the app interface

---

## ❌ Common Issues & Fixes

### Issue 1: Port Already in Use

**Error:** `Port 5000 is already in use`

**Fix:**

```bash
# In backend/.env file, change:
PORT=5001

# In frontend/src/utils/api.js, change:
const API_BASE_URL = "http://localhost:5001/api";
```

### Issue 2: Command Not Found

**Error:** `npm: command not found`

**Fix:** Install Node.js from https://nodejs.org

### Issue 3: Module Not Found

**Error:** `Cannot find module 'express'`

**Fix:**

```bash
cd backend
rm -rf node_modules
npm install
```

### Issue 4: CORS Error in Browser

**Error:** `CORS policy: No 'Access-Control-Allow-Origin'`

**Fix:** Make sure backend server is running on port 5000

---

## 🎨 UI Overview

```
┌─────────────────────────────────────────────┐
│  🕐 Historical Web Archive Analyzer         │  ← Navbar
├─────────────────────────────────────────────┤
│  📝 [Enter URL here] [Analyze Button]      │  ← Input Section
├─────────────────────────────────────────────┤
│  📅 Select Snapshots:                       │
│  Old: [2010-01-01] New: [2024-01-01]       │  ← Timeline Selector
│  [Compare Snapshots Button]                 │
├─────────────────────────────────────────────┤
│  Results:                                   │
│  ┌─────────────┬─────────┐                 │
│  │ Diff Viewer │ Summary │                  │  ← Split View
│  │ (Changes)   │ (Stats) │                  │
│  └─────────────┴─────────┘                 │
└─────────────────────────────────────────────┘
```

---

## 📊 Understanding the Results

### Text Changes Tab

- **Green boxes** = Text that was ADDED
- **Red boxes** = Text that was REMOVED

### Link Changes Tab

- **Green items** = New links added to the page
- **Red items** = Links removed from the page

### Summary Panel

- **Statistics**: Numbers of changes
- **Archive Links**: View original snapshots
- **Export Button**: Download JSON report

---

## 🚀 Next Steps

1. ✅ App is running
2. Try analyzing different websites
3. Compare multiple time periods
4. Export reports for documentation
5. Share findings with your team!

---

## 📞 Need Help?

- Check the main README.md for detailed documentation
- Review backend/server.js for API details
- Inspect frontend/src/App.jsx for UI logic

Happy analyzing! 🎉

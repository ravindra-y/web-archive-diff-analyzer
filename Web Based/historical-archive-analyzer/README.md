# Historical Web Archive Diff Analyzer

A full-stack web application that compares historical snapshots of websites using the Internet Archive's Wayback Machine API. Analyze how websites have changed over time by detecting added/removed text, modified sections, and link changes.

![Tech Stack](https://img.shields.io/badge/React-18.2-blue)
![Tech Stack](https://img.shields.io/badge/Node.js-Express-green)
![Tech Stack](https://img.shields.io/badge/TailwindCSS-3.3-purple)

## 🌟 Features

- **Historical Snapshot Analysis**: Fetch and compare website snapshots from different time periods
- **Intelligent Diff Detection**: Automatically detect:
  - Added text content
  - Removed text content
  - Modified sections
  - Added/removed outbound links
- **Interactive Timeline**: Select any two snapshots to compare
- **Visual Diff Viewer**: Side-by-side comparison with color-coded changes
  - 🟢 Green: Added content
  - 🔴 Red: Removed content
  - 🟡 Yellow: Modified content
- **Comprehensive Summary**: Statistical overview of all changes
- **Export Functionality**: Download analysis reports as JSON
- **Dark Theme UI**: Modern, clean interface with Tailwind CSS
- **Wayback Machine Integration**: Direct links to view original archived pages

## 🏗️ Project Structure

```
historical-archive-analyzer/
├── backend/
│   ├── server.js           # Express API server
│   ├── package.json        # Backend dependencies
│   └── .env               # Environment variables
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx           # Top navigation bar
│   │   │   ├── InputSection.jsx     # URL input component
│   │   │   ├── TimelineSelector.jsx # Snapshot selection
│   │   │   ├── DiffViewer.jsx       # Diff comparison display
│   │   │   └── SummaryPanel.jsx     # Statistics and export
│   │   ├── utils/
│   │   │   └── api.js               # API utility functions
│   │   ├── App.jsx                  # Main app component
│   │   ├── main.jsx                 # React entry point
│   │   └── index.css                # Global styles
│   ├── index.html
│   ├── package.json        # Frontend dependencies
│   ├── vite.config.js      # Vite configuration
│   ├── tailwind.config.js  # Tailwind CSS config
│   └── postcss.config.js   # PostCSS config
│
└── README.md              # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Internet connection (for Wayback Machine API)

### Installation

1. **Clone or navigate to the project directory:**

   ```bash
   cd historical-archive-analyzer
   ```

2. **Install Backend Dependencies:**

   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies:**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

You need to run both the backend and frontend servers:

#### Terminal 1 - Backend Server:

```bash
cd backend
npm start
```

The API server will start on `http://localhost:5000`

#### Terminal 2 - Frontend Development Server:

```bash
cd frontend
npm run dev
```

The React app will start on `http://localhost:3000`

## 📖 Usage Guide

1. **Enter a URL**: Type any website URL (e.g., `example.com` or `https://example.com`)

2. **Click "Analyze"**: The app will fetch all available snapshots from the Wayback Machine

3. **Select Snapshots**: Choose two different dates/times to compare
   - By default, the oldest and newest snapshots are pre-selected

4. **View Results**:
   - **Text Changes Tab**: See added and removed text segments
   - **Link Changes Tab**: View added and removed links
   - **Summary Panel**: View statistics and export options

5. **Export**: Click "Export as JSON" to download the full analysis report

## 🔧 API Endpoints

### Backend API

#### `GET /api/snapshots`

Fetch available snapshots for a URL.

**Query Parameters:**

- `url` (required): Website URL to check

**Response:**

```json
{
  "url": "example.com",
  "totalSnapshots": 150,
  "snapshots": [
    {
      "timestamp": "20100101120000",
      "url": "example.com",
      "archiveUrl": "https://web.archive.org/web/20100101120000/example.com",
      "formattedDate": "2010-01-01 12:00"
    }
  ]
}
```

#### `POST /api/analyze`

Analyze differences between two snapshots.

**Request Body:**

```json
{
  "url": "example.com",
  "timestamp1": "20100101120000", // Optional
  "timestamp2": "20200101120000" // Optional
}
```

**Response:**

```json
{
  "url": "example.com",
  "oldSnapshot": {
    "timestamp": "20100101120000",
    "date": "2010-01-01 12:00",
    "archiveUrl": "...",
    "stats": {
      "textLength": 5000,
      "linkCount": 25,
      "headingCount": 10
    }
  },
  "newSnapshot": {
    /* ... */
  },
  "changes": {
    "addedText": ["..."],
    "removedText": ["..."],
    "addedLinks": [{ "href": "...", "text": "..." }],
    "removedLinks": [{ "href": "...", "text": "..." }],
    "summary": {
      "textAdded": 50,
      "textRemoved": 30,
      "linksAdded": 5,
      "linksRemoved": 3,
      "totalChanges": 150
    }
  }
}
```

#### `GET /api/health`

Health check endpoint.

## 🎨 Tech Stack Details

### Backend

- **Express.js**: Web framework
- **Axios**: HTTP client for API requests
- **Cheerio**: HTML parsing and DOM manipulation
- **diff-match-patch**: Text comparison and diff generation
- **CORS**: Cross-origin resource sharing
- **dotenv**: Environment variable management

### Frontend

- **React 18**: UI framework
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: API communication

## 🎯 Key Features Explained

### 1. Automatic Snapshot Selection

If you don't select specific timestamps, the app automatically compares the oldest and newest available snapshots.

### 2. Intelligent Text Comparison

The diff algorithm:

- Cleans and normalizes text
- Ignores very small changes (< 5 characters)
- Groups related changes together
- Provides semantic diff output

### 3. Link Analysis

Tracks:

- Completely new links
- Removed links
- Link text and href attributes

### 4. HTML Parsing

- Removes scripts, styles, and non-content elements
- Extracts main text content
- Preserves heading structure

## 📝 Environment Variables

Create a `.env` file in the `backend` directory:

```env
PORT=5000
```

## 🐛 Troubleshooting

### Common Issues

1. **"No snapshots found"**
   - The URL may not be archived in the Wayback Machine
   - Try a more popular website (e.g., google.com, github.com)

2. **CORS Errors**
   - Make sure the backend server is running
   - Check that the frontend is accessing `http://localhost:5000`

3. **Timeout Errors**
   - Wayback Machine API can be slow
   - Try again or select a different snapshot

4. **Port Already in Use**
   - Change the port in backend `.env` file
   - Update the API_BASE_URL in `frontend/src/utils/api.js`

## 🔮 Future Enhancements

- [ ] AI-powered summary generation
- [ ] Visual screenshot comparison
- [ ] Support for multiple URLs
- [ ] Scheduled monitoring
- [ ] Email notifications for changes
- [ ] Database for storing analysis history
- [ ] User accounts and saved searches

## 📄 License

MIT License - feel free to use this project for learning and development.

## 🙏 Acknowledgments

- [Internet Archive](https://archive.org) for the Wayback Machine API
- [diff-match-patch](https://github.com/google/diff-match-patch) by Google

## 👨‍💻 Development

### Backend Development

```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

### Frontend Development

```bash
cd frontend
npm run dev  # Vite hot-reload enabled
```

### Build for Production

```bash
cd frontend
npm run build  # Creates optimized production build
```

---

**Made with ❤️ using React, Node.js, and the Wayback Machine API**

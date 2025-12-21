# React Setup Guide - Attendance Management System

This guide provides step-by-step commands to convert the frontend from HTML/CSS/JS to React using Vite.

## Prerequisites
- Node.js (v16 or higher)
- npm (v7 or higher)

---

## Step 1: Create React Frontend

Navigate to this project directory and run:

```bash
cd attendance-management-system
mkdir frontend-react
cd frontend-react
```

## Step 2: Initialize Vite React Project

```bash
npm create vite@latest . -- --template react
```

When prompted, select:
- Framework: **React**
- Variant: **JavaScript**

## Step 3: Install Dependencies

```bash
npm install
```

## Step 4: Configure API Proxy

Create or update `vite.config.js`:

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
})
```

## Step 5: Update Backend Port

In the backend `server.js`, change the PORT to 3001 and add CORS:

```javascript
const cors = require("cors");
const PORT = 3001;
app.use(cors());
```

Install CORS in backend:
```bash
cd ../backend
npm install cors
```

## Step 6: Create React Components

Suggested component structure:
```
src/
├── App.jsx
├── App.css
├── main.jsx
└── components/
    ├── AttendanceForm.jsx
    └── AttendanceTable.jsx
```

## Step 7: Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend-react
npm run dev
```

The app will be available at `http://localhost:3000`

---

## Quick Start Commands (Copy & Paste)

```bash
# One-time setup
mkdir frontend-react && cd frontend-react
npm create vite@latest . -- --template react
npm install

# Update backend
cd ../backend
npm install cors

# Run (in separate terminals)
# Terminal 1: cd backend && npm start
# Terminal 2: cd frontend-react && npm run dev
```

---

## Notes

- The React frontend runs on port 3000
- The backend should run on port 3001
- Vite proxy forwards `/api` requests to the backend
- Remember to convert DOM manipulation to React state management

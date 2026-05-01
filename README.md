# FitCal AI - Smart Fitness Calorie Tracker

A React capstone project for tracking daily calories, meals, food nutrition, uploaded food images, and workout activity.

## Problem Definition

People often eat without knowing how many calories they consume or burn through activity. FitCal AI gives users one dashboard to search foods from a public nutrition API, add meals, review calorie charts, upload food images for quick estimates, and track workout burn.

## Tech Stack

- React with Vite
- React Router for routing and protected pages
- Context-like local state with React hooks and localStorage persistence
- Axios with OpenFoodFacts public food API
- Chart.js and react-chartjs-2 for calorie graphs
- CSS modules-style scoped app CSS
- Lucide React icons

## Features

- Login and signup demo
- Protected dashboard routes
- Food search API with debounced requests and offline fallback
- Add and remove meals
- Chart.js weekly calorie graph
- Upload food image preview with smart calorie suggestion
- Activity tracker with calorie burn estimation
- Workout calorie bar chart
- Smart suggestion box
- Dark mode toggle
- Responsive full UI design
- Error handling for API failure

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deployment

This Vite app can be deployed directly on Vercel or Netlify. Use `npm run build` and publish the `dist` folder.

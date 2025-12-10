# Meal Reminder App for Steph

A beautiful, feature-rich meal reminder application built with Next.js to help Steph remember to eat breakfast, lunch, and dinner.

## Features

- 🕐 **Real-time Clock**: Live updating time and date display
- 🍽️ **Meal Reminders**: Visual reminders for breakfast, lunch, and dinner
- 🔔 **Notifications**: Browser notifications and sound alerts
- 📊 **Meal Tracking**: Track completed meals with daily and total statistics
- ⚙️ **Customizable Settings**: Adjust meal times and notification preferences
- 🎨 **Beautiful UI**: Animated backgrounds with glassmorphism design
- 💾 **Local Storage**: Saves preferences and meal history

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Usage

- **View Reminders**: The app automatically shows which meal is currently active
- **Mark Complete**: Click on any meal card to mark it as completed
- **Settings**: Click the gear icon (⚙️) in the top-left to customize meal times and notifications
- **Notifications**: Allow browser notifications when prompted for desktop alerts

## Technologies

- Next.js 14 (App Router)
- React 18
- TypeScript
- CSS3 with animations

## Project Structure

```
├── app/
│   ├── layout.tsx      # Root layout
│   ├── page.tsx        # Main page component
│   └── globals.css     # Global styles
├── components/
│   ├── Clock.tsx       # Clock component
│   ├── MealReminder.tsx # Meal reminder card
│   ├── Stats.tsx       # Statistics display
│   ├── Notification.tsx # Notification badge
│   └── Settings.tsx     # Settings modal
├── public/
│   └── pics/           # Background images
└── package.json
```

## Customization

All meal times and preferences are customizable through the settings panel. Your preferences are saved locally in your browser.


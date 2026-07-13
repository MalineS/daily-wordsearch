Daily WordSearch

Daily WordSearch is a competitive 10×10 word search game built for the Reddit Games Hackathon using Devvit Web, React, TypeScript, and Phaser.

Every day, players receive the same themed puzzle and race to find all eight hidden words as quickly as possible. The completion times are recorded on a daily leaderboard for fun competition, while streaks and achievements encourage players to keep coming back.

How to Play
Open the Daily WordSearch post on Reddit.
Tap the “Play Today's Puzzle” button.
Drag across letters to highlight the correct words.
Words may appear horizontally, vertically, diagonally, forwards, or backwards.
Find all eight words to complete the puzzle.
Your completion time is recorded in seconds, on the daily leaderboard.

Features
Daily Puzzles
One new puzzle every day
Every player receives the same puzzle for fair competition
Eight puzzle themes are available 
Randomized word selection using a seeded algorithm
Automatic 10×10 grid generation

Leaderboards
Records daily fastest times 
Longest active streaks
Top three players receive medal rankings 

Progress Tracking
Daily streak counter
Progress indicator during game play
Achievement badges 

Community Features
Vote for tomorrow's puzzle theme
Share results directly in Reddit comments
Friendly daily competition

Visual Effects
Phaser is used to add lightweight game effects, including:
Screen shake for invalid selections
Animated completion screen
Confetti when a puzzle is completed
Themed ripple wave for correct selections 

Screens
Splash Screen
Home Screen
Game Screen
Puzzle Complete Screen
Leaderboard

Tech Stack

Layer
Technology
Platform
Devvit Web (Reddit Developer Platform)
Frontend
React + TypeScript
Game Effects
Phaser 3
Backend
Hono (Node.js server via Devvit)
Database
Redis (via Devvit KV store)
Styling
Tailwind CSS
Fonts
Google Fonts (Fraunces, JetBrains Mono)

Project Structure
public/
├── animals-bg.jpg        # Animals theme background
├── food-bg.jpg           # Food theme background
├── movies-bg.jpg         # Movies theme background
├── music-bg.jpg          # Music theme background
├── ocean-bg.jpg          # Ocean theme background
├── space-bg.jpg          # Space theme background
├── splash-bg.jpg         # Splash screen background
├── sports-bg.jpg         # Sports theme background
├── technology-bg.jpg     # Technology theme background
└── snoo.png              # Reddit mascot image
src/
├── client/
│   ├── game.tsx          # Main game — all screens and UI
│   ├── splash.tsx        # Splash/loading screen
│   ├── PhaserTimer.tsx   # All Phaser effects
│   ├── game.html         # Game HTML entry point
│   ├── splash.html       # Splash HTML entry point
│   ├── global.ts         # Global TypeScript config
│   ├── module.d.ts       # Module declarations
│   ├── index.css         # Global styles and animations
│   └── hooks/            # Custom React hooks
├── server/
│   ├── core/
│   │   ├── post.ts       # Post creation logic
│   │   └── puzzle.ts     # Word pools and puzzle generation
│   ├── routes/
│   │   ├── api.ts        # All backend API routes
│   │   ├── triggers.ts   # App install and daily scheduler
│   │   ├── menu.ts       # Mod menu items
│   │   └── forms.ts      # Form handlers
│   └── index.ts          # Server entry point
└── shared/
    └── api.ts            # Shared TypeScript types

Installation
npm install

Running Locally
npm run dev

To publish the app:
npx devvit publish

Challenges
Another challenge was balancing competition with replayability. Since everyone receives the same puzzle each day, fairness was important, but the game also needed enough variety to stay interesting over time.
Integrating Phaser into a React application also required careful coordination so that visual effects felt responsive without affecting gameplay.
Future Improvements
Multiple difficulty levels
Weekly tournaments
More achievements and player statistics
Additional puzzle categories

Built For
Reddit Games Hackathon
Built using Devvit Web, React, TypeScript, Phaser, and Tailwind CSS.

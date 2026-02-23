# Electron UI for GitHub Copilot

A modern and clean Electron-based desktop application that provides an intuitive chat interface for GitHub Copilot, featuring local storage for chat sessions and a creativity scoring system.

## Features

- 🎨 **Modern, Clean UI**: Dark-themed interface with smooth animations and professional design
- 💬 **Chat Interface**: Interactive chat with GitHub Copilot SDK integration
- 💾 **Local Storage**: Automatically saves chat sessions for easy access later
- ⭐ **Creativity Scoring**: Rewards users with a creativity score based on request complexity and originality
- 🔄 **Real-time Streaming**: See responses as they're generated
- 📝 **Session Management**: View and switch between multiple chat sessions

## Prerequisites

Before running the application, you need to:

1. **Install Node.js** (version 18 or later)
2. **Install GitHub Copilot CLI** and authenticate:
   ```bash
   npm install -g @github/copilot
   copilot
   ```
   Follow the prompts to sign in with your GitHub account.

3. **Have a GitHub Copilot subscription** (required for API access)

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/midgard-org/ghc-electron-ui.git
   cd ghc-electron-ui
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Usage

Start the application:
```bash
npm start
```

For development mode (with DevTools):
```bash
npm run dev
```

## How It Works

### Chat Sessions
- Each chat session is automatically saved to local storage
- Sessions persist across application restarts
- Up to 50 recent sessions are kept
- Click on any previous session in the sidebar to resume it

### Creativity Scoring
The app analyzes your messages and assigns a creativity score (0-100) based on:
- **Message complexity**: Length and detail of the request
- **Creative language**: Use of words like "imagine", "create", "design"
- **Technical creativity**: Mentions of architecture, patterns, optimization
- **Unique thinking**: Original, novel, or innovative requests
- **Analogies**: Use of metaphors and comparisons

Higher scores indicate more creative and thoughtful requests!

## Project Structure

```
ghc-electron-ui/
├── main.js          # Main Electron process
├── preload.js       # Preload script for secure IPC
├── renderer.js      # Renderer process logic
├── index.html       # UI structure
├── styles.css       # Modern UI styling
├── package.json     # Dependencies and scripts
└── README.md        # This file
```

## Technologies Used

- **Electron**: Cross-platform desktop application framework
- **GitHub Copilot SDK**: Official SDK for GitHub Copilot integration
- **Local Storage**: Browser API for persistent data storage
- **Modern CSS**: Custom styling with CSS variables and animations

## License

MIT

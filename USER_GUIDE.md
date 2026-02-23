# User Guide - GitHub Copilot Electron UI

## Getting Started

### First Launch

When you first launch the application, you'll see a welcome screen with:
- A clean, dark-themed interface
- The GitHub Copilot logo and welcome message
- An empty chat history sidebar on the left
- A message input box at the bottom

### Sending Your First Message

1. Click on the text area at the bottom that says "Ask GitHub Copilot..."
2. Type your question or request
3. Press Enter or click the send button (arrow icon)
4. Watch as Copilot responds in real-time with streaming text

## Features in Detail

### 1. Chat Interface

**User Messages**: Your messages appear on the right side with a blue background and "U" avatar.

**Copilot Responses**: Copilot's responses appear with a sparkle (✨) avatar and gray background, streaming in real-time as they're generated.

**Typing Indicator**: When Copilot is thinking, you'll see animated dots indicating processing.

### 2. Local Storage - Chat Sessions

#### Automatic Saving
- Every chat session is automatically saved to your browser's local storage
- Sessions persist even after closing the application
- The app can store up to 50 recent sessions

#### Session List (Left Sidebar)
Each saved session shows:
- **Title**: The first message or "New Chat"
- **Preview**: A snippet of the last message
- **Date**: When it was last updated
- **Creativity Score**: A star (⭐) with your highest creativity score from that session

#### Managing Sessions
- **New Chat**: Click the "+" button in the sidebar header to start a fresh conversation
- **Switch Sessions**: Click any session in the list to load and continue it
- **Active Session**: The current session is highlighted with a blue border

### 3. Creativity Scoring System

The app analyzes your messages and assigns a creativity score from 0-100 based on:

#### Scoring Factors

**Base Score (50 points)**
- Every message starts with 50 points

**Length & Detail (+20 points max)**
- +10 points for messages over 20 words
- +10 additional points for messages over 50 words
- Rewards thorough, detailed requests

**Question Words (+10 points)**
- Detects: "how", "why", "what if", "imagine", "create", "design", "build"
- Rewards inquisitive, constructive thinking

**Technical Creativity (+10 points)**
- Detects: "algorithm", "architecture", "pattern", "optimization", "refactor", "innovative"
- Rewards technical depth and problem-solving mindset

**Creative Language (+15 points)**
- Detects: "unique", "creative", "novel", "original", "innovative", "artistic"
- Rewards original and innovative thinking

**Metaphors & Analogies (+5 points)**
- Detects: "like", "similar to", "as if", "imagine", "compare"
- Rewards creative comparisons and conceptual thinking

#### Score Display
- After sending a message, your creativity score appears below the input box
- Shows a colored progress bar (blue to green gradient)
- Displays for 5 seconds, then hides automatically
- Your highest score is saved with each session

#### Examples

**Low Score (~50)**: "Hello"
- Just the base score, no creative elements

**Medium Score (~70-85)**: "How can I create a unique sorting algorithm?"
- Question words: +10
- Creative language ("create", "unique"): +15
- Technical terms ("algorithm"): +10

**High Score (~90-100)**: "Imagine if we could design a novel architecture pattern that works like a symphony, optimizing each component to create innovative solutions"
- Length (over 20 words): +10
- Question/creative words: +10
- Technical terms: +10
- Creative language: +15
- Metaphors ("like a symphony"): +5

### 4. User Interface Elements

#### Title Bar
- Draggable area to move the window
- GitHub Copilot icon and app name
- System window controls (minimize, maximize, close)

#### Chat Area
- **Welcome Screen**: Shown when starting a new chat
- **Messages**: Scrollable list of conversation history
- **Auto-scroll**: Automatically scrolls to show new messages

#### Input Area
- **Text Area**: Expands automatically as you type (up to 200px)
- **Send Button**: Enabled only when you have text to send
- **Enter to Send**: Press Enter to send, Shift+Enter for new line
- **Creativity Score Display**: Shows after each message

## Tips for High Creativity Scores

1. **Be Detailed**: Longer, more detailed requests score higher
2. **Ask Questions**: Use "how", "why", "what if" to frame your requests
3. **Use Creative Language**: Words like "imagine", "innovative", "unique" boost your score
4. **Include Technical Terms**: Mention "architecture", "patterns", "optimization"
5. **Make Comparisons**: Use analogies and metaphors to explain your ideas

## Keyboard Shortcuts

- **Enter**: Send message
- **Shift + Enter**: New line in message
- Focus automatically returns to input after each response

## Troubleshooting

### "Failed to initialize Copilot" Error

If you see this error:
1. Ensure GitHub Copilot CLI is installed:
   ```bash
   npm install -g @github/copilot
   ```
2. Authenticate with GitHub:
   ```bash
   copilot
   ```
   Then follow the login prompts
3. Verify you have an active GitHub Copilot subscription
4. Restart the application

### Chat Sessions Not Saving

- Check that your browser's local storage is enabled
- Try clearing the cache and restarting
- Ensure you have disk space available

### Application Won't Start

- Verify Node.js 18+ is installed
- Check that all dependencies are installed: `npm install`
- Look for error messages in the console

## Privacy & Data

- **Local Storage Only**: All chat sessions are stored locally on your computer
- **No External Database**: Data never leaves your machine except for API calls to Copilot
- **Clear Data**: To clear all sessions, open browser DevTools (F12) and clear local storage
- **Session Limit**: Only the 50 most recent sessions are kept automatically

## Development Mode

To enable developer tools:
```bash
npm run dev
```

This opens the application with DevTools visible for debugging.

---

**Version**: 1.0.0
**Last Updated**: February 2026

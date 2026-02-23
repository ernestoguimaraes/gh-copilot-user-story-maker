# UI Design Overview

## Color Scheme

The application uses a modern, dark-themed color palette inspired by Visual Studio Code:

- **Primary Background**: `#1e1e1e` - Deep dark gray
- **Secondary Background**: `#252526` - Slightly lighter gray
- **Tertiary Background**: `#2d2d30` - Medium gray for elements
- **Hover States**: `#37373d` - Lighter gray for interactivity
- **Borders**: `#3e3e42` - Subtle borders
- **Text Primary**: `#cccccc` - Light gray for main text
- **Text Secondary**: `#858585` - Muted gray for metadata
- **Accent Color**: `#0078d4` - Microsoft blue for interactive elements
- **Success/Copilot**: `#4ec9b0` - Teal for Copilot branding
- **Error**: `#f48771` - Coral red for errors

## Layout Structure

```
┌────────────────────────────────────────────────────────────────┐
│ ✨ GitHub Copilot Chat                                   [─][□][×]│ Title Bar (40px)
├──────────────┬─────────────────────────────────────────────────┤
│              │                                                  │
│  Chat        │              Chat Messages Area                  │
│  History     │                                                  │
│              │   [Welcome Screen on New Chat]                  │
│  [+ New]     │   or                                            │
│              │   [User/Assistant Message Bubbles]              │
│  ┌──────┐   │                                                  │
│  │Chat 1│   │                                                  │
│  │⭐ 85  │   │                                                  │
│  └──────┘   │                                                  │
│              │                                                  │
│  ┌──────┐   │                                                  │
│  │Chat 2│   │                                                  │
│  │⭐ 72  │   │                                                  │
│  └──────┘   │                                                  │
│              │                                                  │
│              │                                                  │
│  280px       │                 Flex (rest of width)            │
├──────────────┼─────────────────────────────────────────────────┤
│              │  ┌─────────────────────────────────────┐ [➤]   │
│              │  │ Ask GitHub Copilot...               │       │ Input Area
│              │  └─────────────────────────────────────┘       │
│              │  Creativity Score: 85 ████████▒▒ 85%          │
└──────────────┴─────────────────────────────────────────────────┘
```

## UI Components

### 1. Title Bar
- **Height**: 40px
- **Background**: Secondary dark (`#252526`)
- **Draggable**: Yes (entire area)
- **Elements**:
  - Copilot icon (teal, 20x20px) on the left
  - "GitHub Copilot Chat" title text
  - System controls on the right (handled by OS)

### 2. Sidebar (Left Panel)
- **Width**: 280px
- **Background**: Secondary dark (`#252526`)
- **Border**: 1px solid border-color on right edge
- **Header**:
  - "Chat History" text (14px, semi-bold)
  - New Chat button (+ icon, blue accent background)
- **Chat Items**:
  - Rounded corners (6px)
  - Padding: 12px
  - Hover effect: Lighter background
  - Active: Blue border accent
  - Shows: Title, preview, date, creativity score

### 3. Main Chat Area
- **Background**: Primary dark (`#1e1e1e`)
- **Header**:
  - Shows current chat title
  - 16px padding, border bottom
- **Messages**:
  - Padding: 24px
  - Scrollable with custom scrollbar
  - Auto-scrolls to bottom

### 4. Message Bubbles

**User Messages**:
- Avatar: Blue circle with "U"
- Background: Blue (`#0078d4`)
- Text: White
- Rounded: 8px

**Assistant Messages**:
- Avatar: Teal circle with sparkle ✨
- Background: Tertiary dark (`#2d2d30`)
- Text: Light gray
- Rounded: 8px

**Both**:
- Display: Flex with 12px gap
- Avatar: 32x32px circle
- Fade-in animation on appearance

### 5. Input Container
- **Background**: Secondary dark (`#252526`)
- **Border**: 1px solid border-color on top
- **Padding**: 16px 24px
- **Textarea**:
  - Background: Tertiary dark with border
  - Border radius: 8px
  - Auto-expands (max 200px height)
  - Placeholder: Muted text
  - Focus: Blue border
- **Send Button**:
  - Blue accent background
  - Arrow icon (➤)
  - Rounded: 6px
  - Hover: Slight scale up
  - Disabled: Gray and semi-transparent

### 6. Creativity Score Display
- **Layout**: Horizontal flex
- **Background**: Tertiary dark
- **Border radius**: 8px
- **Elements**:
  - Label: "Creativity Score:" (muted)
  - Value: Large, teal color (16px, bold)
  - Progress bar: Gradient from blue to teal
  - Animation: Slides in, auto-hides after 5s

### 7. Welcome Screen
- **Position**: Centered in chat area
- **Elements**:
  - Large Copilot icon (48x48px, teal, 60% opacity)
  - Heading: "Welcome to GitHub Copilot Chat" (24px)
  - Subtext: "Ask me anything!" (14px, muted)
  - Vertical layout with gaps

### 8. Typing Indicator
- **Three dots**: 8x8px circles
- **Animation**: Pulsing opacity (1.4s infinite)
- **Color**: Muted gray
- **Stagger**: 0.2s delay between dots

## Responsive Design

- **Minimum width**: 800px recommended
- **Sidebar**: Fixed 280px (240px on smaller screens)
- **Chat area**: Flexible, takes remaining space
- **Mobile**: Not optimized (desktop application)

## Animations & Transitions

1. **Message Fade-In**:
   - Duration: 0.3s
   - From: opacity 0, translateY(10px)
   - To: opacity 1, translateY(0)

2. **Hover Effects**:
   - Duration: 0.2s
   - Background color transitions

3. **Send Button Scale**:
   - Hover: scale(1.05)
   - Transition: 0.2s

4. **Score Bar Fill**:
   - Duration: 0.5s ease-out
   - Width: 0% to score%

5. **Typing Indicator**:
   - Duration: 1.4s infinite
   - Keyframes: opacity 0.3 → 1 → 0.3

## Custom Scrollbar

- **Width**: 8px
- **Track**: Primary dark background
- **Thumb**: Hover-state gray
- **Thumb hover**: Active-state gray
- **Border radius**: 4px

## Typography

- **Font Family**: System fonts (-apple-system, Segoe UI, Roboto, etc.)
- **Sizes**:
  - Title: 14px
  - Body: 14px
  - Small: 13px
  - Tiny: 12px
  - Metadata: 11px
- **Weights**:
  - Normal: 400
  - Semi-bold: 500
  - Bold: 600/700
- **Line Height**: 1.5-1.6 for readability

## Icons

All icons are SVG-based for crisp rendering:
- **Copilot Logo**: Custom path (16x16)
- **Plus (+)**: For new chat
- **Arrow (➤)**: For send button
- **Sparkle (✨)**: For assistant avatar (Unicode emoji)
- **Star (⭐)**: For creativity scores (Unicode emoji)

## Accessibility

- **High contrast**: Good contrast ratios
- **Focus indicators**: Blue borders on focus
- **Keyboard navigation**: Full support
- **Semantic HTML**: Proper structure
- **ARIA labels**: Would be added in production

## States

1. **Default**: Normal colors and styling
2. **Hover**: Lighter backgrounds, slight scale
3. **Active/Selected**: Blue accent borders
4. **Disabled**: Reduced opacity, no interaction
5. **Focus**: Blue accent borders
6. **Processing**: Typing indicator, disabled send button
7. **Error**: Red border/background with error message

This design creates a professional, modern interface that's comfortable for extended use and clearly communicates the application's purpose and functionality.

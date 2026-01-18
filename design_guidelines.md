# NotebookLM Clone - Design Guidelines

## Brand Identity

**Purpose**: A knowledge companion that transforms documents into interactive conversations and engaging podcasts. Designed for learners, researchers, and knowledge workers who want to deeply understand their materials.

**Aesthetic Direction**: Dark Futuristic - Deep space-inspired backgrounds with neon cyan and purple accents. Think cyberpunk meets AI interface with glowing elements and sleek, minimal design.

**Memorable Element**: Dual-voice podcast visualization with animated waveforms and synchronized text highlighting that makes AI-generated audio feel alive and engaging.

## Navigation Architecture

**Root Navigation**: Tab Bar (3 tabs)
- **Documents** - Upload and manage source materials
- **Chat** - Ask questions about uploaded content
- **Podcast** - Generate and listen to AI conversations

**Settings**: Accessible via gear icon in top-right of Documents tab

## Screen Specifications

### 1. Documents Screen
**Purpose**: Upload, view, and manage source documents

**Layout**:
- Header: Transparent, title "Documents", right button (settings icon)
- Scrollable content area
- Floating action button (Upload +) in bottom-right with glow effect
- Safe area: top = headerHeight + Spacing.xl, bottom = tabBarHeight + Spacing.xl + 60

**States**:
- Empty: Full-screen empty state with illustration, "No Documents Yet" heading
- With content: Vertical list of document cards with subtle borders

**Document Card**:
- Icon (file type), document name, file size, upload date
- Subtle cyan border glow on hover/press
- Dark background with neon accent icons

### 2. Chat Screen
**Purpose**: Interactive Q&A about uploaded documents

**Layout**:
- Header: Transparent, title "Chat"
- Scrollable messages area (reverse list)
- Fixed input bar at bottom with text field + send button
- Safe area: top = headerHeight + Spacing.xl, bottom = tabBarHeight + Spacing.xl

**States**:
- Empty: Centered illustration, "Start a conversation" heading, suggested questions as tappable chips
- Active: Chat bubbles (user right-aligned with purple, AI left-aligned with dark surface)

**Message Styling**:
- User: Purple gradient background, white text
- AI: Dark surface background, light text
- Typing indicator: Animated cyan dots

### 3. Podcast Screen
**Purpose**: Generate and play AI-hosted conversations

**Layout**:
- Header: Transparent, title "Podcast"
- Scrollable content
- Safe area: top = headerHeight + Spacing.xl, bottom = tabBarHeight + Spacing.xl

**States**:
- Not Generated: Empty state illustration, "Generate Podcast" button with glow
- Generated: Audio player card + scrollable transcript

**Audio Player Card**:
- Dark glass card with subtle glow border
- Waveform visualization (animated bars synced to audio)
- Play/pause button (center) with cyan glow, progress bar
- Host names ("Alex" purple, "Sam" cyan) with colored voice indicators

**Transcript**:
- Auto-scrolls to current segment
- Current segment highlighted with accent color
- Speaker labels with distinct neon colors

### 4. Settings Screen
**Purpose**: App preferences and user customization

**Layout**:
- Default header with back button, "Settings" title
- Scrollable form
- Safe area: top = Spacing.xl, bottom = insets.bottom + Spacing.xl

**Content**:
- User profile section
- Preferences: Theme toggle, notification settings
- About: Version, privacy policy link

## Color Palette

**Direction**: Dark futuristic with neon accents

- **Primary**: #00D9FF (Cyan - electric, futuristic)
- **Accent Purple**: #A855F7 (Vibrant purple)
- **Accent Magenta**: #EC4899 (Hot pink for highlights)
- **Background Root**: #0A0E14 (Deep space black)
- **Background Default**: #111827 (Dark surface)
- **Background Secondary**: #1E293B (Elevated surface)
- **Background Tertiary**: #334155 (Cards, inputs)
- **Border**: #1E293B (Subtle borders)
- **Text Primary**: #F0F4F8 (Crisp white)
- **Text Secondary**: #94A3B8 (Muted gray)
- **Success**: #10B981 (Emerald)
- **Error**: #EF4444 (Red)
- **Host Alex**: #A855F7 (Purple)
- **Host Sam**: #00D9FF (Cyan)

## Typography

**Font**: System (SF Pro / Roboto)

**Type Scale**:
- Display: 32pt Bold (onboarding, empty states)
- H1: 24pt Bold (screen titles)
- H2: 20pt Semibold (section headers)
- H3: 18pt Semibold (card titles)
- Body: 16pt Regular (main content)
- Caption: 14pt Regular (metadata, labels)
- Small: 12pt Regular (timestamps, file sizes)

## Visual Design

- **Touchable Feedback**: Opacity 0.7 on press with subtle scale
- **Icons**: Feather icons from @expo/vector-icons
- **Borders**: 1px solid with subtle glow on interactive elements
- **Corner Radius**: 12pt (cards), 8pt (buttons), 20pt (chat bubbles)
- **Spacing Scale**: xs:4, sm:8, md:12, lg:16, xl:24, xxl:32
- **Glow Effects**: Subtle cyan/purple box shadows on buttons and FABs

## Assets

**Required**:
1. **icon.png** - App icon: Abstract AI brain with sound waves, cyan and purple gradient
2. **splash-icon.png** - Same as icon.png
3. **empty-documents.png** - Floating holographic documents, dark futuristic style
4. **empty-chat.png** - AI conversation bubble with circuit patterns
5. **empty-podcast.png** - Two abstract AI heads with sound waves, neon colors
6. **avatar-preset.png** - Geometric avatar, cyan and purple abstract pattern

**Style**: Minimalist futuristic with neon accents, dark backgrounds, subtle glow effects

# NotebookLM Clone - Design Guidelines

## Brand Identity

**Purpose**: A knowledge companion that transforms documents into interactive conversations and engaging podcasts. Designed for learners, researchers, and knowledge workers who want to deeply understand their materials.

**Aesthetic Direction**: Editorial/Magazine - Clean typographic hierarchy, generous whitespace, and content-first design. Think of a sophisticated digital publication where every element serves readability and comprehension.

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
- Floating action button (Upload +) in bottom-right
- Safe area: top = headerHeight + Spacing.xl, bottom = tabBarHeight + Spacing.xl + 60

**States**:
- Empty: Full-screen empty state with illustration, "No Documents Yet" heading, "Upload PDFs, DOCX, or TXT files to get started" subtitle
- With content: Vertical list of document cards

**Document Card**:
- Icon (file type), document name, file size, upload date
- Tap to preview, swipe-left to delete
- Subtle border, no shadow

### 2. Chat Screen
**Purpose**: Interactive Q&A about uploaded documents

**Layout**:
- Header: Transparent, title "Chat"
- Scrollable messages area (reverse list)
- Fixed input bar at bottom with text field + send button
- Safe area: top = headerHeight + Spacing.xl, bottom = tabBarHeight + Spacing.xl

**States**:
- Empty: Centered illustration, "Start a conversation" heading, suggested questions as tappable chips
- Active: Chat bubbles (user right-aligned, AI left-aligned)

**Message Styling**:
- User: Primary color background, white text, rounded-right-square
- AI: Surface color background, text color, rounded-left-square
- Typing indicator: Animated dots

### 3. Podcast Screen
**Purpose**: Generate and play AI-hosted conversations

**Layout**:
- Header: Transparent, title "Podcast"
- Scrollable content
- Safe area: top = headerHeight + Spacing.xl, bottom = tabBarHeight + Spacing.xl

**States**:
- Not Generated: Empty state illustration, "Generate Podcast" primary button
- Generated: Audio player card + scrollable transcript

**Audio Player Card**:
- Floating card (shadow: offset 0,2 / opacity 0.10 / radius 2)
- Waveform visualization (animated bars synced to audio)
- Play/pause button (center), progress bar, time stamps
- Host names ("Alex" left, "Sam" right) with colored voice indicators

**Transcript**:
- Auto-scrolls to current segment
- Current segment highlighted with accent color background
- Speaker labels with distinct colors

### 4. Settings Screen
**Purpose**: App preferences and user customization

**Layout**:
- Default header with back button, "Settings" title
- Scrollable form
- Safe area: top = Spacing.xl, bottom = insets.bottom + Spacing.xl

**Content**:
- User profile section: Avatar (generated), display name field
- Preferences: Theme toggle, notification settings
- About: Version, privacy policy link

## Color Palette

**Direction**: Sophisticated editorial with warm accents

- **Primary**: #E85D75 (Coral pink - distinctive, energetic)
- **Secondary**: #4A5568 (Slate - serious, readable)
- **Background**: #FAFAFA (Warm white)
- **Surface**: #FFFFFF
- **Border**: #E2E8F0
- **Text Primary**: #1A202C
- **Text Secondary**: #718096
- **Success**: #48BB78
- **Error**: #F56565
- **Accent 1**: #6B46C1 (Purple - for Alex host)
- **Accent 2**: #3182CE (Blue - for Sam host)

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

- **Touchable Feedback**: Opacity 0.6 on press
- **Icons**: Feather icons from @expo/vector-icons
- **Borders**: 1px solid Border color
- **Corner Radius**: 12pt (cards), 8pt (buttons), 20pt (chat bubbles)
- **Spacing Scale**: xs:4, sm:8, md:12, lg:16, xl:24, xxl:32

## Assets to Generate

**Required**:
1. **icon.png** - App icon: Stylized open notebook with sound wave emerging, coral and purple gradient
2. **splash-icon.png** - Same as icon.png
3. **empty-documents.png** - Stack of floating documents with upload arrow, warm coral tones, WHERE USED: Documents empty state
4. **empty-chat.png** - Speech bubble with question mark, minimalist line art, WHERE USED: Chat empty state
5. **empty-podcast.png** - Two abstract heads facing each other with sound waves between them, WHERE USED: Podcast empty state
6. **avatar-preset.png** - Geometric circular avatar, coral and purple abstract pattern, WHERE USED: Settings profile

**Style**: Minimal line art with subtle color fills, editorial illustration style, warm and approachable
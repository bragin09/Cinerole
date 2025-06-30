# CineRole Mobile App - Screen Design & Mockups

## Core User Flow
1. **Onboarding** → 2. **Authentication** → 3. **Home** → 4. **Movie Library** → 5. **Story Creation** → 6. **Voice Conversation** → 7. **Profile**

## Screen List & Descriptions

### 1. Onboarding Screens (3 screens)
- **Welcome Screen**: App logo, tagline "Transform into legendary characters"
- **Features Screen**: Voice conversations, AI storytelling, cinematic experience
- **Permissions Screen**: Microphone access, notifications

### 2. Authentication Screens
- **Login Screen**: Email/password, social login options
- **Signup Screen**: Email, password, initials
- **Forgot Password**: Email recovery

### 3. Home Screen
- **Header**: Credits display, profile avatar, settings
- **Hero Section**: Featured movie/character of the day
- **Quick Actions**: Continue last story, start new conversation
- **Categories**: Popular movies, new releases, your favorites

### 4. Movie Library
- **Search Bar**: Voice search + text search
- **Filter Tabs**: Free, Premium, Genres, Directors
- **Movie Grid**: Poster thumbnails with titles
- **Movie Detail**: Poster, description, trailer, start story button

### 5. Story Creation
- **Movie Selection**: Choose from available movies
- **Character Selection**: Pick main character to embody
- **Story Format**: Original, Sequel, Prequel, etc.
- **Director Style**: Nolan, Tarantino, Kubrick, etc.
- **Timeline**: Beginning, specific moment

### 6. Voice Conversation (Main Feature)
- **Character Avatar**: Large character headshot
- **Conversation Window**: Chat-style dialogue bubbles
- **Voice Controls**: Tap to speak, auto-listening indicator
- **Scene Description**: Atmospheric text at top
- **Options Menu**: End conversation, save, share

### 7. Profile & Settings
- **Profile**: Avatar, name, subscription tier, credits
- **My Stories**: Saved conversations, favorites
- **Settings**: Audio preferences, notifications, account
- **Credits**: Purchase packs, transaction history
- **Subscription**: Upgrade plans, billing

### 8. Additional Screens
- **Credits Shop**: Purchase credit packages
- **Subscription Plans**: Free, Director, Auteur tiers
- **Audio Settings**: Voice quality, speaker/headphones
- **Help & Support**: FAQ, contact, tutorials

## Mobile UI Mockups (Text-Based)

### Home Screen Mockup
```
┌─────────────────────────────┐
│ ⚡ 250 Credits    👤 [Avatar] │
├─────────────────────────────┤
│                             │
│    🎬 Featured Today        │
│   [BRAVEHEART POSTER]       │
│   "Lead William Wallace"    │
│   [Start Conversation] ▶️    │
│                             │
├─────────────────────────────┤
│ 📚 Continue Your Stories    │
│ [Scar] [Tyler] [Hannibal]   │
├─────────────────────────────┤
│ 🔥 Popular Characters       │
│ [Grid of movie posters]     │
│                             │
└─────────────────────────────┘
```

### Voice Conversation Screen Mockup
```
┌─────────────────────────────┐
│ INT. SCOTTISH HIGHLANDS     │
│ Mist rolls across ancient  │
│ battlefields...             │
├─────────────────────────────┤
│                             │
│      [SCAR CHARACTER]       │
│         🦁 Avatar           │
│                             │
├─────────────────────────────┤
│ 💬 "Life's not fair,        │
│    is it?" (пауза)          │
│                             │
│ 👤 "Tell me about Mufasa"   │
│                             │
│ 💬 "Ah, my brother...       │
│    (вздыхает) He was..."    │
├─────────────────────────────┤
│                             │
│    🎤 Listening...          │
│   [Speak naturally]         │
│                             │
│ [End] [Save] [Settings] ⚙️   │
└─────────────────────────────┘
```

### Movie Library Screen Mockup
```
┌─────────────────────────────┐
│ 🔍 Search movies...    🎙️   │
├─────────────────────────────┤
│ [Free] [Premium] [Action]   │
│ [Drama] [Sci-Fi] [Classic]  │
├─────────────────────────────┤
│                             │
│ [🎬]  [🎬]  [🎬]           │
│ Scar  Tyler  Neo           │
│ FREE  25₵   25₵            │
│                             │
│ [🎬]  [🎬]  [🎬]           │
│ Bond  Vader  Anton         │
│ 25₵   25₵   25₵            │
│                             │
│ [🎬]  [🎬]  [🎬]           │
│ More characters...          │
│                             │
└─────────────────────────────┘
```

### Story Creation Screen Mockup
```
┌─────────────────────────────┐
│ ← Create Your Story         │
├─────────────────────────────┤
│                             │
│ 🎬 Movie: BRAVEHEART        │
│ [Change Movie]              │
│                             │
│ 👤 Character: William       │
│ [Change Character]          │
│                             │
│ 📖 Format: Original Story   │
│ [Original][Sequel][Prequel] │
│                             │
│ 🎭 Director: Christopher    │
│     Nolan Style             │
│ [Nolan][Tarantino][Kubrick] │
│                             │
│ ⏰ Timeline: Beginning      │
│ [Beginning][Custom Moment]  │
│                             │
│        [Begin Story] ▶️      │
│           25 Credits        │
└─────────────────────────────┘
```

### Profile Screen Mockup
```
┌─────────────────────────────┐
│ ← Profile                   │
├─────────────────────────────┤
│                             │
│     👤 [Large Avatar]       │
│         Player_123          │
│                             │
│ ⚡ 250 Credits Available    │
│ 👑 Director Tier            │
│                             │
├─────────────────────────────┤
│ 📚 My Stories (12)          │
│ 💳 Credits & Billing        │
│ ⚙️ Settings                 │
│ 🔔 Notifications            │
│ ❓ Help & Support           │
│ 📤 Share App                │
│ 🚪 Logout                   │
└─────────────────────────────┘
```

## Mobile-Specific Features

### Voice Interface Optimizations
- **Large tap areas** for voice activation
- **Visual feedback** during speech recognition
- **Haptic feedback** for button presses
- **Auto-brightness** adjustment during conversations

### Performance Considerations
- **Offline character avatars** cached locally
- **Progressive voice loading** to reduce wait times
- **Background audio processing** for smooth conversations
- **Low battery mode** with reduced visual effects

### Platform-Specific Features
- **iOS**: Siri Shortcuts for quick character access
- **Android**: Voice Commands integration
- **Both**: Widget for quick story continuation

## Navigation Structure
```
Tab Bar Navigation:
🏠 Home | 📚 Library | 🎤 Voice | 👤 Profile

Modal Presentations:
- Story Creation
- Credits Purchase
- Settings
- Character Selection
```

This mobile design maintains the core CineRole experience while optimizing for touch interfaces and mobile usage patterns. The voice conversation remains the central feature with enhanced mobile-specific interactions.
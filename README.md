# Quiz Master App

A comprehensive cross-platform quiz application with separate admin and user interfaces.

## Project Overview

**Quiz Master** is a full-featured quiz platform that allows administrators to create and manage quizzes while users can participate, compete, and track their progress on a global leaderboard.

## Features

### Admin Features
- **Authentication**: Secure email/password login for administrators
- **Quiz Management**: Create, edit, publish, and schedule quizzes
- **Question Builder**: Add MCQ questions with 4 answer options
- **Educational Feedback**: Add descriptive notes for each question to educate users
- **Category Organization**: Organize quizzes by categories
- **Publishing Controls**: Publish immediately or schedule for future dates
- **Web-based Dashboard**: Responsive admin panel accessible from any browser

### User Features
- **Authentication**: Secure email/password registration and login
- **Browse Quizzes**: View all live quizzes filtered by categories
- **Take Quizzes**: Interactive quiz interface with immediate feedback
- **Educational Experience**: View explanatory notes after each answer
- **Unlimited Retakes**: Retake quizzes to improve scores
- **Leaderboard**: Global ranking showing username, total score, and quiz completion count
- **Score Tracking**: Track best scores and progress over time

## Tech Stack

### Mobile App (iOS & Android)
- **Framework**: React Native
- **Language**: TypeScript
- **State Management**: React Context API + Hooks
- **Navigation**: React Navigation v6
- **UI Components**: React Native Paper
- **Forms**: React Hook Form
- **HTTP Client**: Firebase SDK

### Admin Panel (Web)
- **Framework**: React
- **Language**: TypeScript
- **Build Tool**: Vite
- **State Management**: React Context API + Hooks
- **Routing**: React Router v6
- **UI Framework**: Material-UI (MUI)
- **Forms**: React Hook Form
- **HTTP Client**: Firebase SDK

### Backend
- **Platform**: Firebase
- **Authentication**: Firebase Auth
- **Database**: Cloud Firestore
- **Functions**: Cloud Functions (Node.js)
- **Hosting**: Firebase Hosting (for admin panel)
- **Storage**: Cloud Storage (for future assets)

## Project Structure

```
quiz-master-app/
├── mobile/                 # React Native mobile application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── screens/       # Screen components
│   │   ├── navigation/    # Navigation configuration
│   │   ├── contexts/      # React contexts for state management
│   │   ├── services/      # API and Firebase services
│   │   ├── hooks/         # Custom React hooks
│   │   ├── types/         # TypeScript type definitions
│   │   ├── utils/         # Utility functions
│   │   └── config/        # App configuration
│   ├── android/           # Android native files
│   ├── ios/               # iOS native files
│   └── package.json
│
├── admin/                 # React web admin panel
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts for state management
│   │   ├── services/      # API and Firebase services
│   │   ├── hooks/         # Custom React hooks
│   │   ├── types/         # TypeScript type definitions
│   │   ├── utils/         # Utility functions
│   │   └── config/        # App configuration
│   ├── public/            # Static assets
│   └── package.json
│
├── functions/             # Firebase Cloud Functions
│   ├── src/
│   │   ├── triggers/      # Firestore triggers
│   │   ├── api/           # HTTP callable functions
│   │   └── utils/         # Shared utilities
│   └── package.json
│
├── shared/                # Shared types and utilities
│   └── types/             # Shared TypeScript types
│
└── firebase/              # Firebase configuration
    └── firestore.rules    # Security rules
```

## Data Models

### User
```typescript
{
  id: string;
  email: string;
  username: string;
  role: 'admin' | 'user';
  createdAt: timestamp;
  totalScore: number;
  quizzesCompleted: number;
}
```

### Quiz
```typescript
{
  id: string;
  title: string;
  description: string;
  category: string;
  createdBy: string;
  createdAt: timestamp;
  updatedAt: timestamp;
  status: 'draft' | 'published' | 'scheduled';
  publishedAt?: timestamp;
  scheduledStartDate?: timestamp;
  scheduledEndDate?: timestamp;
  questionCount: number;
  pointsPerQuestion: number;
}
```

### Question
```typescript
{
  id: string;
  quizId: string;
  questionText: string;
  options: string[]; // Array of 4 options
  correctAnswerIndex: number; // 0-3
  explanation: string;
  order: number;
}
```

### QuizAttempt
```typescript
{
  id: string;
  userId: string;
  quizId: string;
  answers: { questionId: string; selectedIndex: number; isCorrect: boolean }[];
  score: number;
  completedAt: timestamp;
  timeSpent: number;
}
```

### UserQuizStats
```typescript
{
  userId: string;
  quizId: string;
  attemptCount: number;
  bestScore: number;
  lastAttemptDate: timestamp;
}
```

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Firebase account
- Xcode (for iOS development)
- Android Studio (for Android development)
- React Native development environment set up

### Installation

1. Clone the repository
```bash
git clone <your-repo-url>
cd quiz-master-app
```

2. Install dependencies for all projects
```bash
# Mobile app
cd mobile
npm install

# Admin panel
cd ../admin
npm install

# Cloud Functions
cd ../functions
npm install
```

3. Firebase Setup
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase project
firebase init
```

4. Configure Firebase
- Create a Firebase project at https://console.firebase.google.com
- Enable Authentication (Email/Password)
- Create Firestore database
- Add your Firebase configuration to:
  - `mobile/src/config/firebase.ts`
  - `admin/src/config/firebase.ts`

5. Run the mobile app
```bash
cd mobile

# iOS
npx react-native run-ios

# Android
npx react-native run-android
```

6. Run the admin panel
```bash
cd admin
npm run dev
```

7. Deploy Firebase Functions
```bash
cd functions
npm run deploy
```

## Development Guidelines

### Code Style
- Use TypeScript for type safety
- Follow ESLint and Prettier configurations
- Use functional components and hooks
- Implement proper error handling
- Write meaningful comments for complex logic

### Git Workflow
- Use feature branches
- Write descriptive commit messages
- Create pull requests for review
- Keep commits atomic and focused

### Testing
- Write unit tests for utilities and services
- Implement integration tests for critical flows
- Test on both iOS and Android devices

## Security Considerations

- Firebase Security Rules are configured for data protection
- Authentication required for all sensitive operations
- Admin role verification on backend
- Input validation on both client and server
- Secure storage of sensitive configuration

## Future Enhancements

- [ ] Image support in questions
- [ ] Timed quizzes
- [ ] Quiz categories with icons
- [ ] User profiles with avatars
- [ ] Social sharing of scores
- [ ] Push notifications for new quizzes
- [ ] Offline support
- [ ] Analytics dashboard for admins
- [ ] Question bank for reusable questions
- [ ] Quiz templates

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please open an issue on GitHub.

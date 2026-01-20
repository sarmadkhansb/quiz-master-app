# Quiz Master App - Complete Setup Guide

This guide will walk you through setting up the Quiz Master application from scratch.

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Git
- Firebase account
- For mobile development:
  - macOS with Xcode (for iOS)
  - Android Studio (for Android)
  - React Native development environment configured

## Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd quiz-master-app
```

## Step 2: Firebase Project Setup

### 2.1 Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: `quiz-master-app` (or your preferred name)
4. Disable Google Analytics (optional)
5. Click "Create project"

### 2.2 Enable Authentication

1. In Firebase Console, go to **Authentication**
2. Click "Get started"
3. Click on **Sign-in method** tab
4. Enable **Email/Password** provider
5. Save

### 2.3 Create Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click "Create database"
3. Choose **Start in production mode** (we'll deploy custom rules)
4. Select your preferred region
5. Click "Enable"

### 2.4 Register Web App (for Admin Panel)

1. In Firebase Console Project Overview, click the **Web** icon (</>)
2. Register app nickname: "Quiz Master Admin"
3. Check "Also set up Firebase Hosting"
4. Click "Register app"
5. **Copy the Firebase configuration object** - you'll need this

### 2.5 Register Apps for Mobile

#### For iOS:
1. Click **Add app** > **iOS**
2. Enter iOS bundle ID: `com.quizmaster.app`
3. Download `GoogleService-Info.plist`
4. Follow Firebase instructions to add to your iOS project

#### For Android:
1. Click **Add app** > **Android**
2. Enter Android package name: `com.quizmaster.app`
3. Download `google-services.json`
4. Follow Firebase instructions to add to your Android project

## Step 3: Configure Firebase in Your Code

### 3.1 Admin Panel Configuration

Open `admin/src/config/firebase.ts` and replace with your Firebase config:

```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 3.2 Mobile App Configuration

Open `mobile/src/config/firebase.ts` and add the same configuration.

## Step 4: Install Dependencies

### 4.1 Mobile App

```bash
cd mobile
npm install

# For iOS (macOS only)
cd ios
pod install
cd ..

# Return to project root
cd ..
```

### 4.2 Admin Panel

```bash
cd admin
npm install
cd ..
```

### 4.3 Cloud Functions

```bash
cd functions
npm install
cd ..
```

## Step 5: Deploy Firebase Configuration

### 5.1 Install Firebase CLI

```bash
npm install -g firebase-tools
```

### 5.2 Login to Firebase

```bash
firebase login
```

### 5.3 Initialize Firebase (if not already done)

```bash
firebase init
```

Select:
- Firestore
- Functions
- Hosting

Choose your existing project and accept defaults or customize as needed.

### 5.4 Deploy Firestore Rules and Indexes

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

### 5.5 Deploy Cloud Functions

```bash
cd functions
npm run build
cd ..
firebase deploy --only functions
```

## Step 6: Create Your First Admin User

Since you need an admin account to access the admin panel, you'll need to create one manually.

### Option A: Using Firebase Console (Recommended for first admin)

1. Go to Firebase Console > Authentication > Users
2. Click "Add user"
3. Enter email and password
4. Click "Add user" and note the User UID

5. Go to Firestore Database
6. Click "Start collection"
7. Collection ID: `users`
8. Document ID: [paste the User UID from step 4]
9. Add fields:
   - `email` (string): the admin email
   - `username` (string): admin username
   - `role` (string): `admin` **← IMPORTANT**
   - `createdAt` (timestamp): current date/time
   - `totalScore` (number): `0`
   - `quizzesCompleted` (number): `0`
10. Click "Save"

### Option B: Using Cloud Function (after deployment)

You can call the `createAdminUser` function, but you'll need to implement additional security measures.

## Step 7: Run the Applications

### 7.1 Run Mobile App

```bash
cd mobile

# For iOS (macOS only)
npm run ios

# For Android
npm run android

# Or start Metro bundler separately
npm start
```

### 7.2 Run Admin Panel (Development)

```bash
cd admin
npm run dev
```

The admin panel will be available at `http://localhost:3000`

### 7.3 Build Admin Panel for Production

```bash
cd admin
npm run build
```

### 7.4 Deploy Admin Panel to Firebase Hosting

```bash
# From project root
firebase deploy --only hosting
```

## Step 8: Test the Application

### 8.1 Test Admin Panel

1. Open `http://localhost:3000` (or your deployed URL)
2. Login with the admin credentials you created
3. Create a test quiz
4. Add questions with 4 options each
5. Publish the quiz

### 8.2 Test Mobile App

1. Register a new user account (will have 'user' role by default)
2. Browse available quizzes
3. Take a quiz
4. View leaderboard
5. Retake quiz to improve score

## Step 9: Environment-Specific Configuration

### Development Environment

For local development, you can use Firebase Emulators:

```bash
firebase emulators:start
```

Update your Firebase config to point to local emulators when in development.

### Production Environment

Ensure all Firebase security rules are properly configured and deployed before going live.

## Troubleshooting

### Mobile App Issues

**Metro bundler errors:**
```bash
cd mobile
npm start -- --reset-cache
```

**iOS build errors:**
```bash
cd mobile/ios
pod deintegrate
pod install
cd ..
```

**Android build errors:**
```bash
cd mobile/android
./gradlew clean
cd ..
```

### Admin Panel Issues

**Build errors:**
```bash
cd admin
rm -rf node_modules package-lock.json
npm install
```

**Vite port already in use:**
```bash
npm run dev -- --port 3001
```

### Firebase Issues

**Permission denied errors:**
- Check Firestore security rules
- Verify user authentication
- Ensure user has correct role (admin vs user)

**Functions deployment errors:**
```bash
cd functions
npm run build
# Check for TypeScript errors
```

## Security Considerations

1. **Never commit Firebase config with sensitive keys** to public repositories
2. **Use environment variables** for sensitive configuration
3. **Regularly review Firestore security rules**
4. **Implement rate limiting** for Cloud Functions
5. **Enable App Check** for production apps
6. **Monitor Firebase usage** to prevent abuse

## Next Steps

1. Customize the app theme and branding
2. Add push notifications for new quizzes
3. Implement social sharing features
4. Add analytics tracking
5. Create backup/export functionality
6. Add question images support
7. Implement timed quizzes
8. Add quiz categories with icons

## Support

For issues:
- Check the troubleshooting section
- Review Firebase Console logs
- Open an issue on GitHub

## License

MIT License - See LICENSE file for details

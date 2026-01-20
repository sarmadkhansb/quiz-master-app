# Next Steps - Getting Your Quiz Master App Running

This guide will help you get the Quiz Master App up and running quickly.

## Quick Start Checklist

- [ ] Set up Firebase project
- [ ] Configure Firebase credentials
- [ ] Install dependencies
- [ ] Create first admin user
- [ ] Deploy Firebase components
- [ ] Run the applications

## Detailed Steps

### Step 1: Firebase Project Setup (15 minutes)

1. **Create Firebase Project**
   - Go to https://console.firebase.google.com
   - Click "Create a project"
   - Project name: `quiz-master-app`
   - Disable Google Analytics (optional)

2. **Enable Authentication**
   - Navigate to Authentication → Get Started
   - Sign-in method → Email/Password → Enable

3. **Create Firestore Database**
   - Navigate to Firestore Database → Create database
   - Start in production mode
   - Choose your region
   - Click Enable

4. **Register Web App**
   - Project Overview → Add app → Web
   - App nickname: "Quiz Master Admin"
   - Register app
   - **Copy the firebaseConfig object**

5. **Register Mobile Apps** (optional for now, can do later)
   - iOS: Add iOS app with bundle ID `com.quizmaster.app`
   - Android: Add Android app with package `com.quizmaster.app`

### Step 2: Configure Firebase Credentials (5 minutes)

**Admin Panel:**
Edit `admin/src/config/firebase.ts`:
```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

**Mobile App:**
Edit `mobile/src/config/firebase.ts` with the same configuration.

### Step 3: Install Dependencies (10 minutes)

```bash
# Install Firebase CLI globally
npm install -g firebase-tools

# Admin Panel
cd admin
npm install

# Mobile App
cd ../mobile
npm install

# Cloud Functions
cd ../functions
npm install

# Return to root
cd ..
```

### Step 4: Deploy Firebase Components (5 minutes)

```bash
# Login to Firebase
firebase login

# Initialize Firebase (if .firebaserc doesn't exist)
firebase init

# Select your project when prompted

# Deploy Firestore rules and indexes
firebase deploy --only firestore:rules,firestore:indexes

# Deploy Cloud Functions
firebase deploy --only functions
```

### Step 5: Create Your First Admin User (5 minutes)

**Option A: Using Firebase Console (Recommended)**

1. Firebase Console → Authentication → Users → Add user
2. Enter email and password, click "Add user"
3. Copy the User UID shown

4. Firebase Console → Firestore Database → Start collection
5. Collection ID: `users`
6. Document ID: [paste the User UID]
7. Add these fields:
   - `email` (string): your admin email
   - `username` (string): your admin username
   - `role` (string): **`admin`** ← Very important!
   - `createdAt` (timestamp): current time
   - `totalScore` (number): 0
   - `quizzesCompleted` (number): 0
8. Save

**Option B: Using Cloud Function**

Call the `createAdminUser` function (requires additional setup for security).

### Step 6: Run the Admin Panel (2 minutes)

```bash
cd admin
npm run dev
```

Open http://localhost:3000 and login with your admin credentials.

### Step 7: Run the Mobile App (5 minutes)

```bash
cd mobile

# For iOS (macOS only)
npm run ios

# For Android
npm run android
```

**Note**: Make sure you have:
- Xcode installed (for iOS)
- Android Studio with emulator (for Android)
- React Native environment set up

## What You Can Do Now

### Admin Panel
1. ✅ Login with your admin account
2. 🚧 Dashboard (placeholder - shows welcome)
3. 🚧 Create quizzes (service ready, UI needs implementation)
4. 🚧 Manage questions (service ready, UI needs implementation)

### Mobile App
1. ✅ Register new users
2. ✅ Login as user
3. ✅ Browse quizzes (once you create some)
4. ✅ Take quizzes with immediate feedback
5. ✅ View leaderboard
6. ✅ Retake quizzes to improve scores

## Completing the Admin UI

The backend services are fully implemented. To complete the admin panel UI:

### 1. Quiz Creation Form
Edit `admin/src/pages/CreateQuizPage.tsx` to add:
- Title input
- Description textarea
- Category selection
- Points per question input
- Status selection (draft/published/scheduled)
- Date pickers for scheduling

### 2. Quiz List
Edit `admin/src/pages/QuizzesPage.tsx` to:
- Fetch and display quizzes using `getAdminQuizzes`
- Add edit, delete, publish buttons
- Show quiz statistics

### 3. Questions Management
Edit `admin/src/pages/QuizQuestionsPage.tsx` to:
- Display list of questions
- Add form for new questions (4 options, correct answer, explanation)
- Edit/delete questions
- Reorder questions

## Troubleshooting

### "Permission denied" errors
- Check Firestore rules are deployed
- Verify user has correct role
- Ensure user is authenticated

### Mobile app won't start
```bash
cd mobile
npm start -- --reset-cache
```

### Admin panel build errors
```bash
cd admin
rm -rf node_modules package-lock.json
npm install
```

### Firebase deployment fails
```bash
firebase login --reauth
firebase use --add  # Select your project
```

## Testing Your Setup

1. **Create a test quiz** (via Firestore Console or admin UI when complete):
   - Add to `quizzes` collection with status: 'published'

2. **Add test questions**:
   - Add to `questions` collection with quizId matching your quiz

3. **Test on mobile**:
   - Register a user
   - See the quiz appear
   - Take the quiz
   - Check leaderboard

## Production Deployment

### Admin Panel
```bash
cd admin
npm run build
firebase deploy --only hosting
```

### Mobile Apps
- iOS: Use Xcode to archive and upload to App Store
- Android: Generate signed APK/AAB and upload to Play Store

## Getting Help

- Check `SETUP_GUIDE.md` for detailed information
- Review `PROJECT_STATUS.md` for implementation status
- Check Firebase Console logs for errors
- Review Firestore security rules if permission errors occur

## Recommended Development Order

1. ✅ Set up Firebase (you're doing this now!)
2. ✅ Create admin user and test login
3. 🎯 Implement admin quiz creation form
4. 🎯 Implement questions management
5. 🎯 Create a few test quizzes
6. ✅ Test mobile app with real quizzes
7. 🎯 Polish admin dashboard with statistics
8. 🎯 Add remaining mobile screens (quiz detail, result, profile)
9. 🎯 Test end-to-end flow
10. 🎯 Deploy to production

---

**Current Status**: You have a production-ready structure. Following these steps will get you a working app in under an hour!

Good luck with your Quiz Master App! 🚀

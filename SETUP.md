# Setup Guide - Let Me Go Parking App

## Quick Start (5 minutes)

### Step 1: Install Dependencies
\`\`\`bash
npm install
\`\`\`

### Step 2: Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a new project"
3. Name it "LetMeGo" (or your choice)
4. Enable Google Analytics (optional)
5. Click "Create project"

### Step 3: Enable Authentication
1. In Firebase Console, go to **Authentication**
2. Click **Get Started**
3. Enable **Email/Password** provider
4. Enable **Google** provider
   - You'll need a Google Cloud project (created automatically)
   - Add your domain to authorized redirect URIs

### Step 4: Create Firestore Database
1. In Firebase Console, go to **Firestore Database**
2. Click **Create database**
3. Choose **Start in production mode**
4. Select your location
5. Click **Create**

### Step 5: Get Firebase Config
1. Go to **Project Settings** (gear icon)
2. Scroll to **Your apps** section
3. Click on the web app (or create one if needed)
4. Copy the config object

### Step 6: Setup Environment Variables
Create `.env.local` file in project root:
\`\`\`
NEXT_PUBLIC_FIREBASE_API_KEY=your_config_apiKey
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
\`\`\`

### Step 7: Run Development Server
\`\`\`bash
npm run dev
\`\`\`

Visit `http://localhost:3000` and start using the app!

## Firestore Setup (Optional)

### Create Security Rules
Go to **Firestore Database** > **Rules** tab:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    
    // Anyone can read parking slots, only owners can write
    match /parking_slots/{slotId} {
      allow read: if true;
      allow create, update, delete: if request.auth.uid == resource.data.ownerId;
    }
  }
}

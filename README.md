# My Habit Tracker

> Be 1% less mediocre. (Sort of.)

A full-stack, real-time habit tracker built to help you build streaks, stay consistent, and (maybe) finally get your life together.

https://habit-tracker-gamma-pink.vercel.app

 ---

## 🚀 Features

  * **Full Authentication:** Secure sign-up, login, and Google Sign-In using Firebase Auth.
  * **Protected Routes:** A private dashboard only accessible to logged-in users.
  * **Real-time Database:** Create, Read, and Delete habits instantly with a real-time connection to Firestore.
  * **Daily Tracking:** Check off habits for the day. Data is stored in a `completions` array on each habit.
  * **Streak Calculation:** A custom logic function calculates your "🔥 streak" in real-time.
  * **Modern UI:** Built with Tailwind CSS, including mobile-first responsive design, hover effects, and a sleek dark-mode homepage.
  * **Toast Notifications:** Clean, non-blocking notifications for all app actions (login, add, delete) using `react-hot-toast`.
  * **Secure Firestore Rules:** Database rules ensure users can only ever read or write their *own* data.

-----

## 🛠️ Tech Stack

  * **Framework:** [Next.js](https://nextjs.org/) (App Router)
  * **Backend & Database:** [Firebase](https://firebase.google.com/) (Auth & Firestore)
  * **Styling:** [Tailwind CSS](https://tailwindcss.com/)
  * **Notifications:** [React Hot Toast](https://react-hot-toast.com/)

-----

## 🏁 Getting Started

To run this project locally, you'll need to set up your own Firebase project.

### 1\. Prerequisites

  * [Node.js](https://nodejs.org/en/) (v18 or later)
  * A [Firebase](https://console.firebase.google.com/) account (free "Spark" plan is all you need)

### 2\. Clone & Install

```bash
# Clone the repository
git clone https://github.com/your-username/your-repo-name.git

# Navigate into the project
cd your-repo-name

# Install dependencies
npm install
```

### 3\. Set Up Firebase

1.  Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project.
2.  Go to Authentication \> Sign-in method and enable Email/Password and Google.
3.  Go to Firestore Database \> Create database. Start in Test Mode (secure it later).
4.  You'll need to create a Composite Index for the dashboard query:
      * Go to Firestore \> Indexes.
      * Create a new index for the `habits` collection.
      * Add `userId` (Ascending) and `createdAt` (Descending) as fields.
5.  Go to Project Settings \> Your apps \> Web app (`</>`).
6.  Register a new web app and copy the `firebaseConfig` object.

### 4\. Environment Variables

1.  In the root of your project, create a new file named `.env.local`.
2.  Copy your `firebaseConfig` values into it, prefixing each one with `NEXT_PUBLIC_`:

<!-- end list -->

```.env.local
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

### 5\. Secure Your Database

Don't forget to update your Firestore rules to secure your data\!

Go to **Firestore** \> **Rules** and paste in the following:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /habits/{habitId} {
      allow read, update, delete: if request.auth.uid == resource.data.userId;
      allow create: if request.auth.uid == request.resource.data.userId;
    }
  }
}
```

### 6\. Run the App

You're all set. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the app.

-----

## 🧑‍💻 Author

Made with 🔥 by Abieyuwa.
(Blame him if it works.)

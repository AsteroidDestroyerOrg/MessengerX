// Import the Firebase SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore, enableIndexedDbPersistence } from "firebase/firestore"; // ✅ Added missing import
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDUZPODwlh-JNBstqAnqW9MsYxLu0Ii56Y",
  authDomain: "messengerx-a041e.firebaseapp.com",
  projectId: "messengerx-a041e",
  storageBucket: "messengerx-a041e.appspot.com",
  messagingSenderId: "555241772412",
  appId: "1:555241772412:web:3cd971dae27120fa6880f9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const db = getFirestore(app);

// Enable Firestore offline persistence
enableIndexedDbPersistence(db).catch((err) => {
  if (err.code === "failed-precondition") {
    console.error("⚠️ Multiple tabs open, persistence can only be enabled in one tab.");
  } else if (err.code === "unimplemented") {
    console.error("⚠️ Browser does not support offline persistence.");
  }
});

export { db, auth, provider };

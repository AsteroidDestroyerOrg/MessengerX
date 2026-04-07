import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import app from "./firebaseConfig";  // Import Firebase config

// Initialize Firebase Authentication
const auth = getAuth(app);

// Sign Up Function
export const signUp = async (email, password) => {
  return await createUserWithEmailAndPassword(auth, email, password);
};

// Sign In Function
export const signIn = async (email, password) => {
  return await signInWithEmailAndPassword(auth, email, password);
};

// Sign Out Function
export const logout = async () => {
  return await signOut(auth);
};


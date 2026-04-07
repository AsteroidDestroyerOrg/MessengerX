import { getFirestore, collection, addDoc, query, orderBy, onSnapshot } from "firebase/firestore";
import app from "./firebaseConfig";

const db = getFirestore(app);

// Send Message
export const sendMessage = async (userId, message) => {
  return await addDoc(collection(db, "messages"), {
    userId,
    message,
    timestamp: new Date(),
  });
};

// Listen for Messages
export const getMessages = (callback) => {
  const q = query(collection(db, "messages"), orderBy("timestamp", "asc"));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  });
};

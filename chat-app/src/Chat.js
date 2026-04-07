import React, { useState, useEffect, useRef } from "react";
import { db, auth, provider } from "./firebase";
import { signInWithPopup, signOut, updateProfile } from "firebase/auth";
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, doc, setDoc, getDocs } from "firebase/firestore";
import "./styles.css"; // Importing CSS file

const fictionalNames = [
  "IronMan", "Batman", "Spiderman", "MichealScott", "Hulk", "Thor",
  "Balayya", "Doreamon", "GoodFella", "SalaarDevarathaRiser", "AsteroidDestroyer",
  "Bahubali", "Heisenberg", "BillyButcher", "TyrionLannister", "MahathmaGandhi",
  "Erripuk", "KingSnow", "Homelander"
];

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [user, setUser] = useState(null);
  const [chatPartners, setChatPartners] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        const userRef = doc(db, "users", currentUser.uid);
        const snapshot = await getDocs(collection(db, "users"));
        const existingUser = snapshot.docs.find(doc => doc.id === currentUser.uid);
  
        let uniqueName = currentUser.displayName;
  
        if (!existingUser) {  
          const randomName = fictionalNames[Math.floor(Math.random() * fictionalNames.length)];
          uniqueName = `${randomName}${Math.random().toString(36).substring(2, 6)}`;
  
          await setDoc(userRef, {
            uid: currentUser.uid,
            displayName: uniqueName,
            photoURL: currentUser.photoURL || "https://via.placeholder.com/40",
          });
  
          await updateProfile(currentUser, { displayName: uniqueName });
          await auth.currentUser.reload();
          setUser(auth.currentUser);
        } else {
          setUser({ ...currentUser, displayName: existingUser.data().displayName });
        }
      } else {
        setUser(null);
      }
    });
  
    return () => unsubscribe();
  }, []);
  
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "users"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersList = snapshot.docs.map(doc => doc.data()).filter(u => u.uid !== user.uid);
      setChatPartners(usersList);
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user || !selectedPartner) return;
    const chatId = user.uid < selectedPartner.uid ? `${user.uid}_${selectedPartner.uid}` : `${selectedPartner.uid}_${user.uid}`;
    const q = query(collection(db, `chats/${chatId}/messages`), orderBy("timestamp", "asc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [user, selectedPartner]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const signIn = async () => {
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Error signing in:", error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setSelectedPartner(null);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !user || !selectedPartner) return;
    
    const chatId = user.uid < selectedPartner.uid ? `${user.uid}_${selectedPartner.uid}` : `${selectedPartner.uid}_${user.uid}`;
    
    try {
      await addDoc(collection(db, `chats/${chatId}/messages`), {
        text: input,
        uid: user.uid,
        displayName: user.displayName || "Anonymous",
        photoURL: user.photoURL || "https://via.placeholder.com/40",
        timestamp: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error sending message:", error);
    }
    setInput("");
  };

  return (
    <div className="chat-container">
      <h1 className="chat-title">MessengerX</h1>
      {user ? (
        <>
          <p>Logged in as <strong>{user.displayName}</strong></p>
          <button onClick={handleSignOut} className="signout-button">Sign Out</button>
          <h3>Chat with:</h3>
          {chatPartners.length > 0 ? (
            chatPartners.map((partner) => (
              <div key={partner.uid} onClick={() => setSelectedPartner(partner)} className="chat-partner">
                {partner.displayName}
              </div>
            ))
          ) : (
            <p>No users available to chat.</p>
          )}
          {selectedPartner && (
            <div className="chat-box">
              <h3 className="chat-title">Chat with {selectedPartner.displayName}</h3>
              <div className="messages-container">
                {messages.map(msg => (
                  <div key={msg.id} className={`message ${msg.uid === user.uid ? "sent" : "received"}`}>
                    <div className="message-bubble">
                      <div className="message-name">{msg.displayName}</div>
                      <div>{msg.text}</div>
                      <div className="message-time">
                        {msg.timestamp ? new Date(msg.timestamp.toDate()).toLocaleTimeString() : "Sending..."}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef}></div>
              </div>
              <form onSubmit={sendMessage} className="chat-input">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a message..."
                />
                <button type="submit">Send</button>
              </form>
            </div>
          )}
        </>
      ) : (
        <button onClick={signIn} className="signin-button">Sign in with Google</button>
      )}
    </div>
  );
};

export default Chat;
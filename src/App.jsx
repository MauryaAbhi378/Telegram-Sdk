import { CometChat } from "@cometchat/chat-sdk-javascript";
import { CometChatCalls } from "@cometchat/calls-sdk-javascript";
import { Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";
import Login from "./pages/Login";
import { UserProvider } from "./context/UserProvider.jsx";
import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

// Initialize Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCZ0j5LaOeyCSHDpL_8S4dfqenqQimnfWs",
  authDomain: "telegram-3cede.firebaseapp.com",
  projectId: "telegram-3cede",
  storageBucket: "telegram-3cede.firebasestorage.app",
  messagingSenderId: "4001271146",
  appId: "1:4001271146:web:9861f525349f941c546913",
  measurementId: "G-TD2YW9NTW0",
};

// REPLACE THIS WITH YOUR ACTUAL VAPID KEY FROM FIREBASE CONSOLE
const VAPID_KEY =
  "BBxDl4LN_gedRJPsZUHLLlom5G3x8X0yrX5tzvEf7ClnsTHyBNYWi9zj85bBOpa6M2rlcyTy_REqqkuU8_L9tEs";

const app = initializeApp(firebaseConfig);

// Firebase push token generation logic
const useFCMToken = () => {
  const [fcmToken, setFcmToken] = useState(null);

  useEffect(() => {
    const messaging = getMessaging(app);

    const requestToken = async () => {
      try {
        // Check if service worker is supported
        if (!('serviceWorker' in navigator)) {
          console.log('Service workers are not supported');
          return;
        }

        // Request permission for notifications
        const permission = await Notification.requestPermission();

        if (permission === "granted") {
          // Get the push token
          const token = await getToken(messaging, {
            vapidKey: VAPID_KEY,
          });

          if (token) {
            // console.log("FCM Token: ", token);
            setFcmToken(token);
          } else {
            console.log("No registration token available.");
          }
        } else {
          console.log("Notification permission denied.");
        }
      } catch (error) {
        console.error("Error retrieving FCM token: ", error);
        // Don't throw - just log and continue without notifications
      }
    };

    requestToken();

    // Listen for foreground messages
    const unsubscribe = onMessage(messaging, (payload) => {
      console.log("Message received in foreground: ", payload);
    });

    // Cleanup
    return () => {
      unsubscribe();
    };
  }, []);

  return fcmToken;
};

function App() {
  const fcmToken = useFCMToken();

  // Initialize CometChat
  let appID = "16707974c173ad0c7";
  let region = "in";

  let appSetting = new CometChat.AppSettingsBuilder()
    .subscribePresenceForAllUsers()
    .setRegion(region)
    .autoEstablishSocketConnection(true)
    .build();
  CometChat.init(appID, appSetting).then(
    () => {
      console.log("CometChat initialization completed successfully");
    },
    (error) => {
      console.log("CometChat initialization failed with error:", error);
    }
  );

  // Initialize CometChat Call
  const callAppSetting = new CometChatCalls.CallAppSettingsBuilder()
    .setAppId(appID)
    .setRegion(region)
    .build();

  CometChatCalls.init(callAppSetting).then(
    () => {
      console.log("CometChatCalls initialization completed successfully");
    },
    (error) => {
      console.log("CometChatCalls initialization failed with error:", error);
    }
  );

  return (
    <>
      <UserProvider>
        <Routes>
          <Route path="/" element={<Login fcmToken={fcmToken} />} />
        </Routes>
      </UserProvider>
    </>
  );
}

export default App;

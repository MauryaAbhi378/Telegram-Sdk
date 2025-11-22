import { useEffect, useState } from "react";
import {
  CometChat,
  CometChatNotifications,
} from "@cometchat/chat-sdk-javascript";
import HomePage from "./HomePage";

const Login = ({ fcmToken }) => {
  const [user, setUser] = useState(null);
  const [uid, setUid] = useState("");
  const authKey = "f69513ac96929ccdfa8fde84d25cfa1940c5bbdf";

  // Check if user is already logged in
  useEffect(() => {
    CometChat.getLoggedInUser().then(
      (user) => {
        if (user) {
          setUser(user);
          // Register token if user is already logged in and token is available
          if (fcmToken) {
            registerPushToken(fcmToken);
          }
        }
      },
      (error) => {
        console.log("No user logged in:", error);
      }
    );
  }, []);

  // Register push token when it becomes available
  useEffect(() => {
    if (user && fcmToken) {
      registerPushToken(fcmToken);
    }
  }, [fcmToken, user]);

  // Function to register the push token
  const registerPushToken = (token) => {
    CometChatNotifications.registerPushToken(
      token,
      CometChatNotifications.PushPlatforms.FCM_WEB,
      "tele"
    )
      .then(() => {
        console.log("Push token registered successfully");
      })
      .catch((err) => {
        console.error("Push token registration failed:", err);
      });
  };

  // Login Function
  const handleLogin = () => {
    if (!uid) return alert("Enter UID");

    let u = uid.trim();
    CometChat.login(u, authKey).then(
      (user) => {
        console.log("Login successful:", user);
        setUser(user);

        // Register the Firebase push token if available
        if (fcmToken) {
          registerPushToken(fcmToken);
        } else {
          console.log("⏳ Waiting for FCM Token...");
        }
      },
      (error) => {
        console.log("Login failed with exception:", { error });
        alert("Login failed. Please check your UID.");
      }
    );
  };

  // Login with Enter button
  const handleClick = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <>
      {user ? (
        <HomePage />
      ) : (
        <>
          <div className="flex flex-col items-center justify-center h-screen bg-sky-50">
            <div className="bg-white shadow-lg rounded-2xl p-8 w-80 text-center">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/8/82/Telegram_logo.svg"
                alt="Telegram"
                className="w-16 h-16 mx-auto mb-4"
              />
              <h2 className="text-xl font-semibold mb-6 text-sky-600">
                Login to Telegram
              </h2>

              <input
                type="text"
                placeholder="Enter your UID"
                value={uid}
                onChange={(e) => setUid(e.target.value)}
                onKeyDown={handleClick}
                className="w-full border border-gray-300 rounded-md px-3 py-2 mb-4 focus:ring-2 focus:ring-sky-400 focus:outline-none"
              />

              <button
                onClick={handleLogin}
                className="w-full bg-sky-500 text-white py-2 rounded-md hover:bg-sky-600 transition"
              >
                Login
              </button>

              {/* Optional: Show token status */}
              {fcmToken && (
                <p className="text-xs text-green-600 mt-3">
                  ✓ Push notifications ready
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Login;

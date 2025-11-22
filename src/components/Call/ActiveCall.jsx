import { CometChat } from "@cometchat/chat-sdk-javascript";
import { useContext, useEffect, useRef, useState } from "react";
import { UserContext } from "../../context/UserContext";
import { CometChatCalls } from "@cometchat/calls-sdk-javascript";

const ActiveCall = ({ call }) => {
  const { setActiveCall } = useContext(UserContext);
  const callScreenRef = useRef(null);
  const [token, setToken] = useState(null);

  // Fetch token when component mounts
  useEffect(() => {
    const fetchToken = async () => {
      const loggedInUser = await CometChat.getLoggedinUser();
      if (loggedInUser) {
        const authToken = loggedInUser.getAuthToken();
        const sessionID = call.sessionId;

        if (authToken && sessionID) {
          try {
            const res = await CometChatCalls.generateToken(
              sessionID,
              authToken
            );
            // console.log("Call token fetched:", res.token);
            if (res.token) {
              setToken(res.token);
            } else {
              console.log("Error: Token is invalid");
            }
          } catch (err) {
            console.log("Generating call token failed with error:", err);
          }
        } else {
          console.log("Auth token or sessionID is invalid");
        }
      }
    };

    fetchToken();
  }, [call]);

  // Start call session when token is available
  useEffect(() => {
    if (token && callScreenRef.current) {
      startCallSession();
    }
  }, [token]);

  // useEffect(() => {
  //   return () => {
  //     CometChatCalls.endSession();
  //   };
  // }, []);

  const startCallSession = () => {
    if (!token) {
      console.log("Invalid token");
      return;
    }

    const audioOnly = call.type === CometChat.CALL_TYPE.AUDIO;
    const defaultLayout = true;

    const callSettings = new CometChatCalls.CallSettingsBuilder()
      .enableDefaultLayout(defaultLayout)
      .setIsAudioOnlyCall(audioOnly)
      .setCallListener(
        new CometChatCalls.OngoingCallListener({
          onUserListUpdated: (userList) => {
            console.log("user list:", userList);
          },
          onCallEnded: async () => {
            console.log("Call ended");
            await CometChatCalls.endSession();
            CometChat.clearActiveCall();
            setActiveCall(null);
          },
          onSessionTimeout: async () => {
            console.log("Call ended due to session timeout");
            await CometChatCalls.endSession();
            CometChat.clearActiveCall();
            setActiveCall(null);
          },
          onError: (error) => {
            console.log("Error :", error);
          },
          onMediaDeviceListUpdated: (deviceList) => {
            console.log("Device List:", deviceList);
          },
        })
      )
      .build();

    CometChatCalls.startSession(token, callSettings, callScreenRef.current);
  };

  return (
    <div className="fixed inset-0 bg-black z-50">
      <div ref={callScreenRef} className="w-full h-full"></div>
    </div>
  );
};

export default ActiveCall;

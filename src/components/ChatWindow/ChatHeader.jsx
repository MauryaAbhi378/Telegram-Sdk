import { Phone, Video } from "lucide-react";
import { useContext, useEffect } from "react";
import { UserContext } from "../../context/UserContext";
import { CometChat } from "@cometchat/chat-sdk-javascript";
import { CometChatCalls } from "@cometchat/calls-sdk-javascript";

const ChatHeader = ({ typing }) => {
  const {
    selectedUser,
    selectedGroup,
    openDetails,
    setOpenDetails,
    fetchGroupDetails,
    setOpenUDetails,
    openUDetails,
    setIncomingCall,
    setOutgoingCall,
    setActiveCall,
  } = useContext(UserContext);
  const isGroup = !!selectedGroup;
  const entity = selectedUser || selectedGroup;

  // Call Listeners
  useEffect(() => {
    const listenerId = "CALL_LISTENER";

    CometChat.addCallListener(
      listenerId,
      new CometChat.CallListener({
        onIncomingCallReceived: (call) => {
          console.log("Incoming call:", call);
          setIncomingCall(call);
        },

        onOutgoingCallAccepted: (call) => {
          console.log("Outgoing call accepted:", call);
          setOutgoingCall(null);
          setIncomingCall(null);
          setActiveCall(call);
        },

        onOutgoingCallRejected: async (call) => {
          console.log("Outgoing call rejected:", call);
          setOutgoingCall(null);
          await CometChat.clearActiveCall();
        },

        onIncomingCallCancelled: async (call) => {
          console.log("Incoming call cancelled:", call);
          setIncomingCall(null);
          await CometChat.clearActiveCall();
        },

        onCallEndedMessageReceived: async (call) => {
          console.log("Call ended:", call);
          try {
            await CometChatCalls.endSession();
          } catch (err) {
            console.log("No active session to end");
          }

          await CometChat.clearActiveCall();
          setActiveCall(null);
        },
      })
    );

    return () => CometChat.removeCallListener(listenerId);
  }, []);

  // Initialize Call - Now accepts call type as parameter
  const initCall = async (callType) => {
    try {
      const isGroupCall = !!selectedGroup;
      const receiverID = isGroupCall ? selectedGroup.guid : selectedUser.uid;
      const receiverType = isGroupCall
        ? CometChat.RECEIVER_TYPE.GROUP
        : CometChat.RECEIVER_TYPE.USER;

      const call = new CometChat.Call(receiverID, callType, receiverType);
      const outGoingCall = await CometChat.initiateCall(call);

      console.log("Call initiated successfully:", outGoingCall);
      setOutgoingCall(outGoingCall);

      // Send custom message for group calls
      if (isGroupCall) {
        const customData = {
          type: "call",
          callType: callType,
          sessionId: outGoingCall.sessionId,
          text: `${(await CometChat.getLoggedinUser()).name} started a ${
            callType === CometChat.CALL_TYPE.VIDEO ? "video" : "audio"
          } call`,
          button: {
            label: "Join Call",
            action: "join_call",
          },
        };

        const customMessage = new CometChat.CustomMessage(
          receiverID,
          receiverType,
          "call_notification",
          customData
        );

        await CometChat.sendCustomMessage(customMessage);
        console.log("Custom call message sent to group");
      }
    } catch (error) {
      console.log("Call initialization failed with exception:", error);

      if (error.code === "CALL_ALREADY_INITIATED") {
        try {
          await CometChatCalls.endSession();
          await CometChat.clearActiveCall();
          await new Promise((resolve) => setTimeout(resolve, 500));

          const receiverID = selectedUser?.uid || selectedGroup?.guid;
          const receiverType = selectedUser
            ? CometChat.RECEIVER_TYPE.USER
            : CometChat.RECEIVER_TYPE.GROUP;
          const call = new CometChat.Call(receiverID, callType, receiverType);

          const outGoingCall = await CometChat.initiateCall(call);
          console.log("Call initiated successfully on retry:", outGoingCall);
          setOutgoingCall(outGoingCall);
        } catch (retryError) {
          console.log("Retry also failed:", retryError);
          alert("Unable to start call. Please try again in a moment.");
        }
      }
    }
  };

  const lastSeenTime =
    selectedUser?.lastActiveAt &&
    new Date(selectedUser.lastActiveAt * 1000).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-white shadow">
      <div className="flex items-center space-x-3">
        {/* Avatar */}
        {isGroup ? (
          entity?.icon ? (
            <img
              src={entity.icon}
              alt={entity.name}
              className="w-12 h-12 rounded-full object-cover mr-3"
              onClick={() => {
                if (entity) {
                  setOpenDetails(!openDetails);
                  fetchGroupDetails(entity);
                }
              }}
            />
          ) : (
            <div
              className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center mr-3"
              onClick={() => {
                if (entity) {
                  setOpenDetails(!openDetails);
                  fetchGroupDetails(entity);
                }
              }}
            >
              <span className="text-xl font-semibold text-white">
                {entity.name?.charAt(0).toUpperCase()}{" "}
              </span>
            </div>
          )
        ) : entity?.avatar ? (
          <img
            src={entity.avatar}
            alt={entity.name}
            className="w-12 h-12 rounded-full object-cover mr-3"
            onClick={() => setOpenUDetails(!openUDetails)}
          />
        ) : (
          <div
            className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center mr-3"
            onClick={() => setOpenUDetails(!openUDetails)}
          >
            <span className="text-xl font-semibold text-white">
              {entity.name?.charAt(0).toUpperCase()}{" "}
            </span>
          </div>
        )}

        {/* Name and status */}
        <div>
          <p className="font-semibold">{entity.name}</p>
          {isGroup ? (
            typing ? (
              <p className="text-xs text-blue-500 animate-pulse">
                Someone is typing...
              </p>
            ) : (
              <p className="text-sm text-gray-500">
                {entity.membersCount} members
              </p>
            )
          ) : typing ? (
            <p className="text-xs text-blue-500 animate-pulse">typing...</p>
          ) : selectedUser?.status?.toLowerCase() === "online" ? (
            <p className="text-sm text-gray-500">Online</p>
          ) : (
            <p className="text-xs text-gray-500">
              Last seen {lastSeenTime || "a while ago"}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Phone
          className="w-5 h-5 cursor-pointer hover:text-blue-600 transition-colors"
          onClick={() => initCall(CometChat.CALL_TYPE.AUDIO)}
        />
        <Video
          className="w-5 h-5 cursor-pointer hover:text-blue-600 transition-colors"
          onClick={() => initCall(CometChat.CALL_TYPE.VIDEO)}
        />
      </div>
    </div>
  );
};

export default ChatHeader;

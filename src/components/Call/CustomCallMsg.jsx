import { CometChat } from "@cometchat/chat-sdk-javascript";
import { useContext } from "react";
import { UserContext } from "../../context/UserContext";

const CustomCallMessage = ({ message }) => {
  const { setActiveCall } = useContext(UserContext);

  const handleJoinCall = async () => {
    try {
      const sessionId = message.data?.customData?.sessionId;

      if (!sessionId) {
        console.log("No session ID found");
        return;
      }

      // Create a call object to join
      const call = new CometChat.Call(
        message.receiverId,
        CometChat.CALL_TYPE.VIDEO, 
        CometChat.RECEIVER_TYPE.GROUP
      );
      call.setSessionId(sessionId);

      // Join the ongoing call
      const joinedCall = await CometChat.acceptCall(sessionId);
      console.log("Joined call successfully:", joinedCall);
      setActiveCall(joinedCall);
    } catch (error) {
      console.log("Failed to join call:", error);
      alert("Unable to join the call. It may have ended.");
    }
  };

  return (
    <div className="flex justify-center my-2">
      <div className="bg-blue-100 border border-blue-300 rounded-lg p-3 shadow-sm max-w-md">
        <p className="text-blue-800 text-sm mb-2 text-center">
          {message.data?.customData?.text || "Someone started a call"}
        </p>
        <button
          onClick={handleJoinCall}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition-colors"
        >
          {message.data?.customData?.button?.label || "Join Call"}
        </button>
      </div>
    </div>
  );
};

export default CustomCallMessage;

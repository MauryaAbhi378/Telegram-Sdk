import { CometChat } from "@cometchat/chat-sdk-javascript";
import { useContext, useEffect, useRef } from "react";
import { UserContext } from "../../context/UserContext";

const IncomingCall = ({ call }) => {
  const { setIncomingCall, setActiveCall, selectedUser } =
    useContext(UserContext);

  const acceptCall = () => {
    CometChat.acceptCall(call.sessionId).then(
      (acceptedCall) => {
        console.log("Call accepted successfully:", acceptedCall);
        setIncomingCall(null);
        setActiveCall(acceptedCall);
      },
      (error) => {
        console.log("Call acceptance failed with error", error);
      }
    );
  };

  const rejectCall = () => {
    CometChat.rejectCall(call.sessionId, CometChat.CALL_STATUS.REJECTED).then(
      (rejectedCall) => {
        console.log("Call rejected successfully:", rejectedCall);
        setIncomingCall(null);
      },
      (error) => {
        console.log("Call rejection failed with error:", error);
      }
    );
  };

  return (
    selectedUser && (
      <div className="fixed inset-0 bg-black/90 text-white flex flex-col items-center justify-center z-50">
        <p className="text-xl font-semibold mb-4">
          Incoming {call.type === CometChat.CALL_TYPE.VIDEO ? "video" : "audio"}{" "}
          call from {call.sender?.name}
        </p>
        <div className="flex gap-4">
          <button
            className="bg-green-600 px-5 py-3 rounded-full"
            onClick={acceptCall}
          >
            Accept
          </button>
          <button
            className="bg-red-600 px-5 py-3 rounded-full"
            onClick={rejectCall}
          >
            Reject
          </button>
        </div>
      </div>
    )
  );
};

export default IncomingCall;

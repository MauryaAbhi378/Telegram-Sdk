import { CometChat } from "@cometchat/chat-sdk-javascript";
import { useContext } from "react";
import { UserContext } from "../../context/UserContext";

const OutgoingCall = ({ call }) => {
  const { setOutgoingCall, selectedUser } = useContext(UserContext);

  const cancel = () => {
    CometChat.rejectCall(call.sessionId, CometChat.CALL_STATUS.CANCELLED).then(
      () => setOutgoingCall(null)
    );
  };

  return (
    selectedUser && (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
        <div className="bg-white p-5 rounded-xl text-center shadow-xl">
          <p className="text-lg font-semibold">
            {call.type === CometChat.CALL_TYPE.VIDEO ? "Video" : "Audio"}{" "}
            calling {call.receiver?.name}
          </p>
          <button
            className="bg-red-500 text-white px-4 py-2 mt-4 rounded"
            onClick={cancel}
          >
            Cancel
          </button>
        </div>
      </div>
    )
  );
};

export default OutgoingCall;

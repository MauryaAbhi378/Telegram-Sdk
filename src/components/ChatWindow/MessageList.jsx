import MessageBubble from "./MessageBubble";
import CustomCallMessage from "../Call/CustomCallMsg";
import { formatDate } from "../../utils/chatUtils";
import { useContext, useEffect } from "react";
import { UserContext } from "../../context/UserContext";

const SystemMessage = ({ message }) => {
  const getActionText = () => {
    const actionBy = message.actionBy?.name || "Someone";
    const actionOn = message.actionOn?.name || "a member";

    switch (message.action) {
      case "joined":
        return `${actionOn} has joined the group`;
      case "added":
        return `${actionBy} added ${actionOn} to the group`;
      case "kicked":
        return `${actionBy} removed ${actionOn} from the group`;
      case "banned":
        return `${actionBy} banned ${actionOn} from the group`;
      case "unbanned":
        return `${actionBy} unbanned ${actionOn}`;
      case "left":
        return `${actionOn} left the group`;
      default:
        return `${actionBy} performed an action on ${actionOn}`;
    }
  };

  return (
    <div className="flex justify-center my-2">
      <div className="bg-blue-50 text-blue-700 text-sm px-4 py-2 rounded-lg shadow-sm max-w-md text-center">
        {getActionText()}
      </div>
    </div>
  );
};

const MessageList = ({ chatContainerRef, handleScroll }) => {
  const { msg, selectedGroup } = useContext(UserContext);
  const isGroupChat = selectedGroup != null;

  return (
    <div
      ref={chatContainerRef}
      onScroll={handleScroll}
      className="flex-1 p-4 overflow-y-auto"
    >
      {msg.length === 0 ? (
        <div className="text-center text-gray-500 mt-10">
          {isGroupChat ? "No messages in this group yet." : "No messages yet."}
        </div>
      ) : (
        msg.map((m, i) => {
          if (
            m.category === "action" &&
            (m.action === "deleted" || m.action === "edited")
          ) {
            return null;
          }

          const currentDate = formatDate(m.sentAt);
          const prevDate = i > 0 ? formatDate(msg[i - 1].sentAt) : null;

          const showDateSeparator = currentDate !== prevDate;

          return (
            <div key={m.id}>
              {showDateSeparator && (
                <div className="flex justify-center my-3">
                  <span className="bg-gray-200 text-gray-700 text-xs px-3 py-1 rounded-full shadow-sm">
                    {currentDate}
                  </span>
                </div>
              )}

              {/* Check message type */}
              {m.category === "action" ? (
                <SystemMessage message={m} />
              ) : m.category === "custom" && m.type === "call_notification" ? (
                <CustomCallMessage message={m} />
              ) : (
                <MessageBubble message={m} />
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

export default MessageList;

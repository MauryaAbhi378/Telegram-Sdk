import { CometChat } from "@cometchat/chat-sdk-javascript";

export const attachThreadedMsgListenerForMessage = (
  listenerID,
  messageId,
  setThreadMessages,
  setMsg
) => {
  CometChat.addMessageListener(
    listenerID,
    new CometChat.MessageListener({
      onTextMessageReceived: (textMessage) => {
        const parentId = textMessage.getParentMessageId();
        if (parentId) {
          console.log("Thread message received:", textMessage);

          setMsg((prevMessages) =>
            prevMessages.map((msg) => {
              if (msg.id === parentId) {
                return {
                  ...msg,
                  replyCount: (msg.replyCount || 0) + 1,
                };
              }
              return msg;
            })
          );

          // If this is a reply to the current message, add it to thread
          if (parentId === messageId) {
            setThreadMessages((prev) => [...prev, textMessage]);
          }
        }
      },
      onMediaMessageReceived: (mediaMessage) => {
        const parentId = mediaMessage.getParentMessageId();
        if (parentId) {
          console.log("Thread media message received:", mediaMessage);

          setMsg((prevMessages) =>
            prevMessages.map((msg) => {
              if (msg.id === parentId) {
                return {
                  ...msg,
                  replyCount: (msg.replyCount || 0) + 1,
                };
              }
              return msg;
            })
          );

          if (parentId === messageId) {
            setThreadMessages((prev) => [...prev, mediaMessage]);
          }
        }
      },
      onCustomMessageReceived: (customMessage) => {
        const parentId = customMessage.getParentMessageId();
        if (parentId) {
          console.log("Thread custom message received:", customMessage);

          setMsg((prevMessages) =>
            prevMessages.map((msg) => {
              if (msg.id === parentId) {
                return {
                  ...msg,
                  replyCount: (msg.replyCount || 0) + 1,
                };
              }
              return msg;
            })
          );

          if (parentId === messageId) {
            setThreadMessages((prev) => [...prev, customMessage]);
          }
        }
      },
    })
  );
};

export const removeThreadedMsgListener = (listenerID) => {
  CometChat.removeMessageListener(listenerID);
};

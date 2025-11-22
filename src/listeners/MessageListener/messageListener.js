import { CometChat } from "@cometchat/chat-sdk-javascript";

export const attachMessageListener = (
  listenerID,
  receiver,
  receiverType,
  setMsg,
  scrollCallback
) => {
  CometChat.addMessageListener(
    listenerID,
    new CometChat.MessageListener({
      onTextMessageReceived: (textMessage) => {
        // Filter out threaded messages - only show parent messages
        if (!textMessage.getParentMessageId()) {
          if (
            (receiverType === CometChat.RECEIVER_TYPE.USER &&
              textMessage.sender.uid === receiver.uid) ||
            (receiverType === CometChat.RECEIVER_TYPE.GROUP &&
              textMessage.receiverId === receiver.guid)
          ) {
            setMsg((prevMessages) => [...prevMessages, textMessage]);
            if (scrollCallback) scrollCallback();
          }
        }
      },
      onMediaMessageReceived: (mediaMessage) => {
        // Filter out threaded messages
        if (!mediaMessage.getParentMessageId()) {
          if (
            (receiverType === CometChat.RECEIVER_TYPE.USER &&
              mediaMessage.sender.uid === receiver.uid) ||
            (receiverType === CometChat.RECEIVER_TYPE.GROUP &&
              mediaMessage.receiverId === receiver.guid)
          ) {
            setMsg((prevMessages) => [...prevMessages, mediaMessage]);
            if (scrollCallback) scrollCallback();
          }
        }
      },
      onCustomMessageReceived: (customMessage) => {
        // Filter out threaded messages
        if (!customMessage.getParentMessageId()) {
          if (
            (receiverType === CometChat.RECEIVER_TYPE.USER &&
              customMessage.sender.uid === receiver.uid) ||
            (receiverType === CometChat.RECEIVER_TYPE.GROUP &&
              customMessage.receiverId === receiver.guid)
          ) {
            setMsg((prevMessages) => [...prevMessages, customMessage]);
            if (scrollCallback) scrollCallback();
          }
        }
      },
    })
  );
};

export const removeMessageListener = (listenerID) => {
  CometChat.removeMessageListener(listenerID);
};

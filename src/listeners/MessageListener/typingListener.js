import { CometChat } from "@cometchat/chat-sdk-javascript";

export const attachTypingListener = (
  listenerId,
  receiverType,
  receiver,
  setTyping
) => {
  CometChat.addMessageListener(
    listenerId,
    new CometChat.MessageListener({
      onTypingStarted: (typingIndicator) => {
        // console.log(typingIndicator)
        if (
          receiverType === CometChat.RECEIVER_TYPE.USER &&
          typingIndicator.sender?.uid === receiver.uid
        ) {
          setTyping(true);
        } else if (
          receiverType === CometChat.RECEIVER_TYPE.GROUP &&
          typingIndicator.sender?.guid === receiver.guid
        ) {
          console.log("Someone from group Started Typing");
          setTyping(true);
        }
      },
      onTypingEnded: (typingIndicator) => {
        if (
          receiverType === CometChat.RECEIVER_TYPE.USER &&
          typingIndicator.sender?.uid === receiver.uid
        ) {
          setTyping(false);
        } else if (
          receiverType === CometChat.RECEIVER_TYPE.GROUP &&
          typingIndicator.sender?.guid === receiver.guid
        ) {
          setTyping(false);
        }
      },
    })
  );
};

export const removeTypingListener = (listenerId) => {
  CometChat.removeMessageListener(listenerId);
};

import { CometChat } from "@cometchat/chat-sdk-javascript";

export const attachReactionListener = (listenerId, callback) => {
  CometChat.addMessageListener(
    listenerId,
    new CometChat.MessageListener({
      onReactionAdded: (event) => {
        callback({
          messageId: event.messageId,
          reactions: event.reactions,
        });
      },
      onReactionRemoved: (event) => {
        callback({
          messageId: event.messageId,
          reactions: event.reactions,
        });
      },
    })
  );
};

export const removeReactionListener = (listenerID) => {
  CometChat.removeMessageListener(listenerID);
};

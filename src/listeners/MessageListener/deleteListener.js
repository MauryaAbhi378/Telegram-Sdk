import { CometChat } from "@cometchat/chat-sdk-javascript";

export const attachDeleteListener = (listenerID, setMsg) => {
  const listener = new CometChat.MessageListener({
    onMessageDeleted: (message) => {
      setMsg((prev) =>
        prev.map((m) =>
          m.id === message.id
            ? { ...m, deletedAt: Date.now(), text: "This message was deleted" }
            : m
        )
      );
    },
  });

  CometChat.addMessageListener(listenerID, listener);
};

export const removeDeleteListener = (listenerID) =>
  CometChat.removeMessageListener(listenerID);

import { CometChat } from "@cometchat/chat-sdk-javascript";

export const attachEditListener = (listenerID, setMsg) => {
  const listener = new CometChat.MessageListener({
    onMessageEdited: (message) => {
      setMsg((prev) => prev.map((m) => (m.id === message.id ? message : m)));
    },
  });

  CometChat.addMessageListener(listenerID, listener);
};

export const removeEditListener = (listenerID) =>
  CometChat.removeMessageListener(listenerID);

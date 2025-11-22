import { CometChat } from "@cometchat/chat-sdk-javascript";

export const attachReadReceiptListener = (listenerID, setMsg) => {
  const listener = new CometChat.MessageListener({
    onMessagesDelivered: (messageReceipt) => {
      setMsg((prev) =>
        prev.map((m) => {
          if (m.id === messageReceipt.messageId) {
            console.log("Msg delivered", messageReceipt);
            return { ...m, deliveredAt: messageReceipt.deliveredAt };
          }
          return m;
        })
      );
    },
    onMessagesRead: (messageReceipt) => {
      // console.log("Msg Read", messageReceipt);
      setMsg((prev) =>
        prev.map((m) =>
          m.id === messageReceipt.messageId
            ? {
                ...m,
                readAt: messageReceipt.readAt,
              }
            : m
        )
      );
    },
  });

  CometChat.addMessageListener(listenerID, listener);
};

export const removeReadReceiptListener = (listenerID) =>
  CometChat.removeMessageListener(listenerID);

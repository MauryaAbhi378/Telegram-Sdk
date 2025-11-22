import { CometChat } from "@cometchat/chat-sdk-javascript";

export const scrollToBottom = (ref) => {
  ref.current?.scrollTo({
    top: ref.current.scrollHeight,
    behavior: "smooth",
  });
};

export const formatDate = (timestamp) => {
  const date = new Date(timestamp * 1000);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const getTime = (time) => {
  if (!time) return "";
  const ts = time.toString().length === 10 ? time * 1000 : time;
  return new Date(ts).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const markMessagesAsDelivered = async (
  selectedUser,
  messages,
  setMessages
) => {
  if (!selectedUser || messages.length === 0) return;

  try {
    const loggedInUser = await CometChat.getLoggedinUser();
    const currentUser = loggedInUser.uid;

    // All messages sent BY ME and received BY selectedUser that are not delivered
    const undelivered = messages.filter(
      (m) =>
        m.receiver?.uid === selectedUser.uid &&
        !m.deliveredAt &&
        m.sender?.uid === currentUser
    );

    for (const msg of undelivered) {
      try {
        await CometChat.markAsDelivered(
          msg.id,
          selectedUser.uid,
          CometChat.RECEIVER_TYPE.USER,
          loggedInUser.uid
        );

        setMessages((prev) =>
          prev.map((m) =>
            m.id === msg.id ? { ...m, deliveredAt: Date.now() } : m
          )
        );
      } catch (err) {
        console.error("Mark as delivered failed:", err);
      }
    }
  } catch (error) {
    console.error("markMessagesAsDelivered error:", error);
  }
};

export const markMessagesAsRead = async (
  selectedUser,
  messages,
  setMessages
) => {
  if (!selectedUser || messages.length === 0) return;
  if (document.hidden) return;

  try {
    const loggedInUser = await CometChat.getLoggedinUser();

    const unread = messages.filter(
      (m) => m.sender?.uid === selectedUser.uid && !m.readAt
    );

    for (const msg of unread) {
      try {
        await CometChat.markAsRead(
          msg.id,
          selectedUser.uid,
          CometChat.RECEIVER_TYPE.USER,
          loggedInUser.uid 
        );

        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, readAt: Date.now() } : m))
        );
      } catch (err) {
        console.error("Error marking message as read:", err);
      }
    }
  } catch (error) {
    console.error("markMessagesAsRead failed:", error);
  }
};

export const getLastMessageText = (message) => {
  if (!message) return "No messages yet";

  if (message.type === "text") {
    return message.text;
  } else if (message.type === "image") {
    return "📷 Image";
  } else if (message.type === "video") {
    return "🎥 Video";
  } else if (message.type === "audio") {
    return "🎵 Audio";
  } else if (message.type === "file") {
    return "📎 File";
  }

  return "New message";
};

export const fetchMessagesWithReactions = async (
  id,
  isGroup = false,
  limit = 50
) => {
  try {
    const messagesRequest = isGroup
      ? new CometChat.MessagesRequestBuilder()
          .setGUID(id)
          .setLimit(limit)
          .build()
      : new CometChat.MessagesRequestBuilder()
          .setUID(id)
          .setLimit(limit)
          .build();

    const messages = await messagesRequest.fetchPrevious();
    console.log("Messages fetched:", messages.length);

    // Fetch reactions for each message
    const messagesWithReactions = await Promise.all(
      messages.map(async (message) => {
        try {
          const reactions = await CometChat.getReactions(message.id);
          console.log(`Reactions for message ${message.id}:`, reactions);

          return {
            ...message,
            reactions: reactions || [],
          };
        } catch (error) {
          // If no reactions exist, the API might throw an error
          console.log(`No reactions for message ${message.id}`);
          return {
            ...message,
            reactions: [],
          };
        }
      })
    );

    return messagesWithReactions.reverse(); // Reverse to show oldest first
  } catch (error) {
    console.error("Error fetching messages with reactions:", error);
    return [];
  }
};

export const fetchPreviousMessagesWithReactions = async (messagesRequest) => {
  try {
    const messages = await messagesRequest.fetchPrevious();
    console.log("Previous messages fetched:", messages.length);

    // Fetch reactions for each message
    const messagesWithReactions = await Promise.all(
      messages.map(async (message) => {
        try {
          const reactions = await CometChat.getReactions(message.id);
          return {
            ...message,
            reactions: reactions || [],
          };
        } catch (error) {
          return {
            ...message,
            reactions: [],
          };
        }
      })
    );

    return messagesWithReactions.reverse();
  } catch (error) {
    console.error("Error fetching previous messages:", error);
    return [];
  }
};

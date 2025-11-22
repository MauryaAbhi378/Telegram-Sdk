import { useContext, useState, useEffect, useRef } from "react";
import { UserContext } from "../../context/UserContext";
import { CometChat } from "@cometchat/chat-sdk-javascript";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import NoChats from "./NoChats";
import {
  scrollToBottom,
  markMessagesAsRead,
  markMessagesAsDelivered,
} from "../../utils/chatUtils";
import GroupDetails from "../Groups/GroupDetails";
import JoinGroupPopup from "../Groups/JoinGroupPopup";
import {
  attachMessageListener,
  removeMessageListener,
} from "../../listeners/MessageListener/messageListener";
import {
  attachTypingListener,
  removeTypingListener,
} from "../../listeners/MessageListener/typingListener";
import {
  attachDeleteListener,
  removeDeleteListener,
} from "../../listeners/MessageListener/deleteListener";
import {
  attachEditListener,
  removeEditListener,
} from "../../listeners/MessageListener/editListener";
import {
  attachReadReceiptListener,
  removeReadReceiptListener,
} from "../../listeners/MessageListener/readListener";
import UserDetails from "../UserDetails";

const ChatWindow = () => {
  const {
    selectedUser,
    msg,
    setMsg,
    selectedGroup,
    setSelectedGroup,
    openDetails,
    details,
    openUDetails,
  } = useContext(UserContext);

  const [users, setUsers] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [typing, setTyping] = useState(false);
  const [showJoinPopup, setShowJoinPopup] = useState(false);
  const chatContainerRef = useRef(null);
  const messageRequestRef = useRef(null);
  const receiver = selectedUser || selectedGroup;
  const receiverType = selectedUser
    ? CometChat.RECEIVER_TYPE.USER
    : CometChat.RECEIVER_TYPE.GROUP;

  // Fetch Users
  useEffect(() => {
    let limit = 20;
    let usersRequest = new CometChat.UsersRequestBuilder()
      .setLimit(limit)
      .build();

    usersRequest.fetchNext().then(
      (userList) => {
        setUsers(userList);
      },
      (error) => {
        console.log("Error fetching users", error);
      }
    );
  }, []);

  // Mark unread messages as read when window becomes visible or focused
  useEffect(() => {
    if (!selectedUser) return;

    const markUnreadAsRead = async () => {
      const loggedInUser = CometChat.getLoggedinUser();

      const unreadMessages = msg.filter(
        (message) => message.sender?.uid !== loggedInUser.uid && !message.readAt
      );

      if (unreadMessages.length > 0) {
        await markMessagesAsRead(selectedUser, unreadMessages, setMsg);
      }
    };

    const handleVisibilityChange = async () => {
      if (!document.hidden) {
        await markUnreadAsRead();
      }
    };

    const handleFocus = async () => {
      await markUnreadAsRead();
    };

    // Mark as read immediately if window is already focused
    if (!document.hidden) {
      markUnreadAsRead();
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, [selectedUser, msg]);

  // Message Listeners
  useEffect(() => {
    if (!selectedUser && !selectedGroup) return;

    setMsg([]);
    setHasMoreMessages(true);
    messageRequestRef.current = null;

    // Fetch messages and scroll after they're loaded
    fetchPrevMessages(true).then(() => {
      setTimeout(() => {
        scrollToBottom(chatContainerRef);
      }, 150);
    });

    // Action Message Listener
    CometChat.addMessageListener(
      "ACTION_MESSAGE_LISTENER",
      new CometChat.MessageListener({
        onActionMessageReceived: (actionMessage) => {
          console.log("ACTION MESSAGE RECEIVED", actionMessage);
          setMsg((prev) => [...prev, actionMessage]);
          scrollToBottom(chatContainerRef);
        },
      })
    );

    // Group Event Listener
    CometChat.addGroupListener(
      "GROUP_EVENT_LISTENER",
      new CometChat.GroupListener({
        onMemberAddedToGroup: (message, addedUser, addedBy, group) => {
          setMsg((prev) => [...prev, message]);
          scrollToBottom(chatContainerRef);
        },

        onGroupMemberKicked: (message, kickedUser, kickedBy, kickedFrom) => {
          setMsg((prev) => [...prev, message]);
          scrollToBottom(chatContainerRef);
        },

        onGroupMemberBanned: (message, bannedUser, bannedBy, bannedFrom) => {
          setMsg((prev) => [...prev, message]);
          scrollToBottom(chatContainerRef);
        },

        onGroupMemberUnbanned: (
          message,
          unbannedUser,
          unbannedBy,
          unbannedFrom
        ) => {
          setMsg((prev) => [...prev, message]);
          scrollToBottom(chatContainerRef);
        },

        onGroupMemberLeft: (message, leftUser, leftGroup) => {
          setMsg((prev) => [...prev, message]);
          scrollToBottom(chatContainerRef);
        },
      })
    );

    // Reaction Listener
    CometChat.addMessageListener("REACTION_LISTENER", {
      onMessageReactionAdded: (reactionEvent) => {
        const { messageId } = reactionEvent.reaction;
        const newReaction = reactionEvent.reaction;

        setMsg((prev) =>
          prev.map((m) => {
            if (m.id === messageId) {
              const existing = m.reactions || [];

              // Check if reaction type already exists
              const updated = [...existing];

              const index = updated.findIndex(
                (r) => r.reaction === newReaction.reaction
              );

              if (index >= 0) {
                // Update existing reaction count
                updated[index] = newReaction;
              } else {
                // Add new reaction
                updated.push(newReaction);
              }

              return { ...m, reactions: updated };
            }
            return m;
          })
        );
      },
      onMessageReactionRemoved: (reactionEvent) => {
        const messageId = reactionEvent.getMessageId();
        const removedReaction = reactionEvent.getReaction(); // single reaction object

        setMsg((prev) =>
          prev.map((m) => {
            if (m.id === messageId) {
              const existing = m.reactions || [];

              // Remove the reaction from the array
              const updated = existing.filter(
                (r) => r.reaction !== removedReaction.reaction
              );

              return { ...m, reactions: updated };
            }
            return m;
          })
        );
      },
    });

    // Attach listeners for real-time message updates
    attachMessageListener(
      "SEND_MESSAGE_LISTENER",
      receiver,
      receiverType,
      setMsg,
      async (newMessages) => {
        requestAnimationFrame(() => {
          scrollToBottom(chatContainerRef);
        });

        // Mark incoming messages as delivered and read immediately
        if (selectedUser && newMessages && newMessages.length > 0) {
          setTimeout(async () => {
            await markMessagesAsDelivered(selectedUser, newMessages, setMsg);
            await markMessagesAsRead(selectedUser, newMessages, setMsg);
          }, 500);
        }
      }
    );
    attachTypingListener("TYPING_LISTENER", receiverType, receiver, setTyping);
    attachDeleteListener("DELETE_LISTENER", setMsg);
    attachEditListener("EDIT_LISTENER", setMsg);
    attachReadReceiptListener("READ_RECEIPT_LISTENER", setMsg);

    // Cleanup listeners on component unmount
    return () => {
      removeMessageListener("SEND_MESSAGE_LISTENER");
      removeTypingListener("TYPING_LISTENER");
      removeDeleteListener("DELETE_LISTENER");
      removeEditListener("EDIT_LISTENER");
      removeReadReceiptListener("READ_RECEIPT_LISTENER");
      CometChat.removeGroupListener("GROUP_EVENT_LISTENER");
      CometChat.removeMessageListener("ACTION_MESSAGE_LISTENER");
      CometChat.removeMessageListener("REACTION_LISTENER");
    };
  }, [selectedUser, selectedGroup]);

  // Fetch Prev Message Function
  const fetchPrevMessages = async (isInitial = true) => {
    if ((!selectedUser && !selectedGroup) || fetching) return;
    setFetching(true);

    try {
      const limit = 30;
      // If message Ref is null or it is Initial Load
      if (isInitial || !messageRequestRef.current) {
        if (selectedUser) {
          const UID = selectedUser.uid;
          messageRequestRef.current = new CometChat.MessagesRequestBuilder()
            .setUID(UID)
            .hideReplies(true)
            .setLimit(limit)
            .build();
        } else if (selectedGroup) {
          const GUID = selectedGroup.guid;
          messageRequestRef.current = new CometChat.MessagesRequestBuilder()
            .setGUID(GUID)
            .setLimit(limit)
            .hideReplies(true)
            .build();
        } else {
          return;
        }
      }
      const messages = await messageRequestRef.current.fetchPrevious();

      if (messages.length === 0) {
        setHasMoreMessages(false);
        return;
      }

      // Fetch reactions for each message
      const messagesWithReactions = await Promise.all(
        messages.map(async (msg) => {
          // Skip call messages, action messages, and signal messages
          if (
            msg.category === CometChat.CATEGORY_CALL ||
            msg.category === CometChat.CATEGORY_ACTION
          ) {
            return { ...msg, reactions: [] };
          }

          try {
            const reactionRequest = new CometChat.ReactionsRequestBuilder()
              .setMessageId(msg.id)
              .setLimit(20)
              .build();

            const reactions = await reactionRequest.fetchPrevious();
            return { ...msg, reactions };
          } catch (error) {
            console.warn("Reaction fetch failed for message:", msg.id, error);
            return { ...msg, reactions: [] };
          }
        })
      );

      setMsg((prev) => [...messagesWithReactions, ...prev]);

      // Scroll to bottom after messages are rendered (only for initial load)
      if (isInitial) {
        setTimeout(() => {
          scrollToBottom(chatContainerRef);
        }, 100);
      }
    } catch (error) {
      console.error("Message fetching failed:", error);
    } finally {
      setFetching(false);
    }
  };

  // Function for scrolling
  const handleScroll = (e) => {
    if (e.target.scrollTop === 0 && hasMoreMessages && !fetching) {
      const prevHeight = chatContainerRef.current.scrollHeight;
      fetchPrevMessages(false).then(() => {
        requestAnimationFrame(() => {
          const newHeight = chatContainerRef.current.scrollHeight;
          chatContainerRef.current.scrollTop = newHeight - prevHeight;
        });
      });
    }
  };

  return (
    <>
      {selectedUser ? (
        <div className="flex h-screen overflow-hidden w-full">
          <div
            className={`flex flex-col bg-[url('src/assets/background.png')] relative transition-all duration-300 ${
              openDetails ? "w-[calc(100%-25%)]" : "w-full"
            }`}
          >
            <ChatHeader typing={typing} />

            <MessageList
              chatContainerRef={chatContainerRef}
              handleScroll={handleScroll}
            />

            <ChatInput chatContainerRef={chatContainerRef} />
          </div>
          {openUDetails && <UserDetails selectedUser={selectedUser} />}
        </div>
      ) : selectedGroup && selectedGroup.hasJoined ? (
        <>
          <div className="flex h-screen overflow-hidden w-full">
            <div
              className={`flex flex-col bg-[url('src/assets/background.png')] relative transition-all duration-300 ${
                openDetails ? "w-[calc(100%-25%)]" : "w-full"
              }`}
            >
              <ChatHeader typing={typing} />
              <MessageList
                chatContainerRef={chatContainerRef}
                handleScroll={handleScroll}
              />
              <ChatInput chatContainerRef={chatContainerRef} />
            </div>
            {openDetails && details !== null && <GroupDetails />}
          </div>
        </>
      ) : (
        <NoChats />
      )}

      {/* Show Pop Up for Joining Group */}
      {showJoinPopup && (
        <JoinGroupPopup
          onClose={() => (
            setShowJoinPopup(!showJoinPopup), setSelectedGroup(null)
          )}
        />
      )}
    </>
  );
};

export default ChatWindow;

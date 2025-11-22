import { useContext, useEffect, useState } from "react";
import {
  CometChat,
  CometChatNotifications,
} from "@cometchat/chat-sdk-javascript";
import { MoreVertical, Search, Trash2 } from "lucide-react";
import { UserContext } from "../context/UserContext.jsx";
import { useNavigate } from "react-router-dom";
import { scrollToBottom } from "../utils/chatUtils.js";

const Chats = () => {
  const {
    setSelectedUser,
    setSelectedGroup,
    msg,
    setOpenDetails,
    setMsg,
    selectedGroup,
    selectedUser,
  } = useContext(UserContext);
  const [conversation, setConversation] = useState([]);
  const [search, setSearch] = useState("");
  const [dropdown, setDropDown] = useState(false);
  const [userPresence, setUserPresence] = useState({});
  const [typing, setTyping] = useState();
  const navigate = useNavigate();

  // Typing Listener
  useEffect(() => {
    CometChat.addMessageListener(
      "listenerId",
      new CometChat.MessageListener({
        onTypingStarted: async (typingIndicator) => {
          console.log("Typing started :", typingIndicator.sender.uid);
          setTyping(typingIndicator);
        },
        onTypingEnded: (typingIndicator) => {
          console.log("Typing ended :", typingIndicator);
          setTyping(false);
        },
      })
    );

    return () => {
      CometChat.removeMessageListener("listenerId");
    };
  }, []);

  // Group Action Listener
  useEffect(() => {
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

    return () => {
      CometChat.removeMessageListener("ACTION_MESSAGE_LISTENER");
    };
  }, []);

  // Added in Group Listener
  useEffect(() => {
    CometChat.addGroupListener(
      "ADDED_IN_GROUP_LISTENER",
      new CometChat.GroupListener({
        onMemberAddedToGroup: (
          message,
          userAdded,
          userAddedBy,
          userAddedIn
        ) => {
          console.log("User joined", {
            message,
            userAdded,
            userAddedBy,
            userAddedIn,
          });

          setMsg((prev) => [...prev, message]);
          scrollToBottom(chatContainerRef);
          fetchConversations();
        },
      })
    );

    return () => {
      CometChat.removeGroupListener("ADDED_IN_GROUP_LISTENER");
    };
  });

  // Kick, Ban from Group Listener
  useEffect(() => {
    CometChat.addGroupListener(
      "kick_ban",
      new CometChat.GroupListener({
        onGroupMemberKicked: (message, kickedUser, kickedBy, kickedFrom) => {
          console.log("User kicked", {
            message,
            kickedUser,
            kickedBy,
            kickedFrom,
          });

          setMsg((prev) => [...prev, message]);
          scrollToBottom(chatContainerRef);
          fetchConversations();
        },
        onGroupMemberBanned: (message, bannedUser, bannedBy, bannedFrom) => {
          console.log("User banned", {
            message,
            bannedUser,
            bannedBy,
            bannedFrom,
          });

          setMsg((prev) => [...prev, message]);
          scrollToBottom(chatContainerRef);
          fetchConversations();
        },
        onGroupMemberUnbanned: (
          message,
          unbannedUser,
          unbannedBy,
          unbannedFrom
        ) => {
          console.log("User unbanned", {
            message,
            unbannedUser,
            unbannedBy,
            unbannedFrom,
          });

          setMsg((prev) => [...prev, message]);
          scrollToBottom(chatContainerRef);
          fetchConversations();
        },
      })
    );

    return () => {
      CometChat.removeGroupListener("kick_ban");
    };
  }, []);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (msg.length === 0) return;

    const lastMessage = msg[msg.length - 1];
    // console.log(lastMessage);

    updateConversationWithMessage(lastMessage);
  }, [msg]);

  // User Status Listener
  useEffect(() => {
    const listenerID = "presence-listener";

    CometChat.addUserListener(
      listenerID,
      new CometChat.UserListener({
        onUserOnline: (onlineUser) => {
          setUserPresence((prev) => ({
            ...prev,
            [onlineUser.uid]: "online",
          }));
        },
        onUserOffline: (offlineUser) => {
          setUserPresence((prev) => ({
            ...prev,
            [offlineUser.uid]: "offline",
          }));
        },
      })
    );

    return () => {
      CometChat.removeUserListener(listenerID);
    };
  }, []);

  // Message Read Listener - to update unread count in real-time
  useEffect(() => {
    CometChat.addMessageListener(
      "CHATS_MESSAGE_LISTENER",
      new CometChat.MessageListener({
        onTextMessageReceived: (message) => {
          updateConversationWithMessage(message);

          // Also increment unread count if conversation is not open
          setConversation((prev) =>
            prev.map((c) => {
              const chatIsOpen =
                (selectedUser && selectedUser.uid === message.sender.uid) ||
                (selectedGroup &&
                  selectedGroup.guid === message.receiver?.guid);

              // If chat window is open → do NOT increment unread
              if (chatIsOpen) return c;

              const isMatch =
                c.conversationType === message.receiverType &&
                (message.receiverType === "user"
                  ? c.conversationWith?.uid === message.sender.uid
                  : c.conversationWith?.guid === message.receiver?.guid);

              if (
                isMatch &&
                message.category !== "action" &&
                !message.actionBy
              ) {
                return {
                  ...c,
                  unreadMessageCount: (c.unreadMessageCount || 0) + 1,
                };
              }

              return c;
            })
          );
        },
        onMediaMessageReceived: (message) => {
          console.log("Media message received in Chats:", message);
          updateConversationWithMessage(message);
        },
      })
    );

    return () => {
      CometChat.removeMessageListener("CHATS_MESSAGE_LISTENER");
    };
  }, [selectedUser, selectedGroup]);

  // Fetch Conversation
  const fetchConversations = async () => {
    try {
      const limit = 30;
      const conversationRequest = new CometChat.ConversationsRequestBuilder()
        .setLimit(limit)
        .build();

      const conversationList = await conversationRequest.fetchNext();
      setConversation(conversationList);
      // console.log(conversationList)

      // Initialize presence map
      const presenceMap = {};
      conversationList.forEach((convo) => {
        const user = convo.conversationWith;
        if (user?.uid) {
          presenceMap[user.uid] = user.status || "offline";
        }
      });
      setUserPresence(presenceMap);
    } catch (error) {
      console.log("Error fetching conversations:", error);
    }
  };

  // Get Latest Msg in realtime
  const updateConversationWithMessage = (msg) => {
    setConversation((preConversations) => {
      const updated = [...preConversations];

      let id = msg.receiverId;

      if (
        msg.receiverType === "user" &&
        msg.sender.uid !== CometChat.getLoggedInUser()?.uid
      ) {
        id = msg.sender.uid;
      }

      const index = updated.findIndex((c) => {
        if (c.conversationType !== msg.receiverType) return false;

        if (msg.receiverType === "user") {
          return c.conversationWith?.uid === id;
        }

        if (msg.receiverType === "group") {
          return c.conversationWith?.guid === id;
        }
      });

      if (index !== -1) {
        const convo = { ...updated[index], lastMessage: msg };

        updated.splice(index, 1);
        updated.unshift(convo);
      } else {
        fetchConversations();
      }

      return updated;
    });
  };

  // Delete Conversation
  const handleDelete = async (e, convoId, uid) => {
    e.stopPropagation();
    try {
      await CometChat.deleteConversation(uid, "user");
      setConversation((prev) =>
        prev.filter((c) => c.conversationId !== convoId)
      );
    } catch (error) {
      console.log("Error deleting conversation:", error);
    }
  };

  // Get filtered Conversation on search
  const filteredConversations = conversation.filter((convo) =>
    convo.conversationWith?.name
      ?.toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  // Logout Function
  const handleLogOut = () => {
    CometChat.logout().then(
      async () => {
        console.log("Logout completed successfully");
        await CometChatNotifications.unregisterPushToken();
        navigate("/");
      },
      (error) => {
        console.log("Logout failed with exception:", { error });
      }
    );
  };

  const handleClick = async (chatTarget, type, groupConvo, lastMessage) => {
    if (type === "user") {
      setSelectedUser(chatTarget);
      setSelectedGroup(null);
      setOpenDetails(null);

      // Mark conversation as read for user
      try {
        if (lastMessage?.id) {
          const loggedIn = await CometChat.getLoggedinUser();

          CometChat.markAsRead(
            lastMessage.id,
            chatTarget.uid,
            CometChat.RECEIVER_TYPE.USER,
            loggedIn.uid
          );

          // Update local state to reset unread count
          setConversation((prev) =>
            prev.map((c) =>
              c.conversationWith?.uid === chatTarget.uid
                ? { ...c, unreadMessageCount: 0 }
                : c
            )
          );
        }
      } catch (error) {
        console.log("Error marking messages as read:", error);
      }
    } else {
      setSelectedGroup(groupConvo);
      setSelectedUser(null);

      // Mark conversation as read for group
      try {
        if (lastMessage?.id && lastMessage.category !== "action") {
          await CometChat.markAsRead(
            lastMessage.id,
            groupConvo.guid,
            CometChat.RECEIVER_TYPE.GROUP,
            CometChat.getLoggedInUser()?.uid
          );
          // Update local state to reset unread count
          setConversation((prev) =>
            prev.map((c) =>
              c.conversationWith?.guid === groupConvo.guid
                ? { ...c, unreadMessageCount: 0 }
                : c
            )
          );
        }
      } catch (error) {
        console.log("Error marking messages as read:", error);
      }
    }
  };

  return (
    <div className="h-screen bg-white flex flex-col border-r border-gray-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-gray-900 font-bold pl-4 mb-4 mt-3 text-2xl">Chats</p>
        <div>
          <MoreVertical
            className="cursor-pointer relative"
            onClick={() => setDropDown(!dropdown)}
          />
          {dropdown && (
            <div className="bg-amber-50 w-20 h-20 rounded-md absolute top p-2 left-[180px] cursor-pointer">
              <ul>
                <li>Profile</li>
                <li onClick={handleLogOut}>Logout</li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center bg-gray-100 rounded-full px-4 py-2 mx-4 shadow-sm">
        <Search className="text-gray-400 w-5 h-5 mr-2" />
        <input
          type="text"
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent w-full focus:outline-none placeholder-gray-400 text-gray-700"
        />
      </div>

      <div className="w-full h-px bg-gray-200 mt-3"></div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {filteredConversations.length > 0 ? (
          filteredConversations.map((convo) => {
            const chatTarget = convo.conversationWith;
            const type = convo.conversationType;
            const groupConvo = convo.conversationWith;
            const msg = convo.lastMessage;
            const displayName = chatTarget?.name || "Unknown User";
            const avatar = chatTarget?.avatar;
            const icon = chatTarget?.icon;
            const uid = chatTarget?.uid;
            const unreadCount = convo.unreadMessageCount || 0;

            const lastMsg = (() => {
              if (!msg) return "No previous message";
              if (msg.deletedAt) return "This message was deleted";
              if (msg.text) return msg.text;
              if (msg.type === "image") return "📷 Image";
              if (msg.type === "video") return "🎥 Video";
              if (msg.type === "audio") return "🎵 Audio";
              if (msg.type === "file") return "📎 File";
              if (msg.category === "action") {
                const by = msg.actionBy?.name || "Someone";
                const on = msg.actionOn?.name || "a member";

                switch (msg.action) {
                  case "kicked":
                    return `${by} removed ${on}`;
                  case "banned":
                    return `${by} banned ${on}`;
                  case "unbanned":
                    return `${by} unbanned ${on}`;
                  case "added":
                    return `${by} added ${on}`;
                  case "joined":
                    return `${on} joined the group`;
                  case "left":
                    return `${on} left the group`;

                  // Hide deletion & edit system events
                  case "deleted":
                  case "edited":
                    return null;

                  default:
                    return `${by} performed an action`;
                }
              }
            })();

            const lastMsgTime = msg?.sentAt
              ? new Date(msg.sentAt * 1000).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                })
              : "";
            const isOnline = userPresence[uid] === "online";

            return (
              <div
                key={convo.conversationId}
                onClick={() => handleClick(chatTarget, type, groupConvo, msg)}
                className="flex items-center justify-between p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 transition-all duration-200"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="relative">
                    {type === "group" ? (
                      icon ? (
                        <img
                          src={icon}
                          alt={displayName}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
                          <span className="text-xl font-semibold text-white">
                            {displayName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )
                    ) : avatar ? (
                      <img
                        src={avatar}
                        alt={displayName}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
                        <span className="text-xl font-semibold text-white">
                          {displayName.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}

                    {type === "user" && (
                      <span
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                          isOnline ? "bg-green-500" : "bg-gray-400"
                        }`}
                      ></span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="font-semibold text-gray-900 truncate">
                      {displayName}
                    </div>

                    {typing && typing.sender.uid === uid ? (
                      <p className="text-sm text-gray-500">Typing...</p>
                    ) : (
                      <div className="text-sm text-gray-500 truncate">
                        {lastMsg}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Section - Time + Unread Count + Delete */}
                <div className="flex flex-col items-end space-y-1">
                  <div className="flex items-center space-x-3">
                    <span className="text-xs text-gray-400 whitespace-nowrap">
                      {lastMsgTime}
                    </span>
                    {type === "user" && (
                      <Trash2
                        onClick={(e) =>
                          handleDelete(e, convo.conversationId, chatTarget?.uid)
                        }
                        className="w-5 h-5 text-red-600 opacity-0 hover:opacity-100 transition-all"
                      />
                    )}
                  </div>

                  {/* Unread Count Badge */}
                  {unreadCount > 0 && (
                    <div className="bg-blue-500 text-white text-xs font-semibold rounded-full min-w-5 h-5 flex items-center justify-center px-2">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center text-gray-400 mt-10">
            No conversations found
          </div>
        )}
      </div>
    </div>
  );
};

export default Chats;

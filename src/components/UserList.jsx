import React, { useContext, useEffect, useState } from "react";
import { CometChat } from "@cometchat/chat-sdk-javascript";
import { Search } from "lucide-react";
import { UserContext } from "../context/UserContext.jsx";
import {
  attachStatusListener,
  removeStatuseListener,
} from "../listeners/UserListener/statusListener.js";

const UserList = () => {
  const { setSelectedUser, msg } = useContext(UserContext);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [conversation, setConversation] = useState([]);

  // Fetch User List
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

  // Fetch User by search
  useEffect(() => {
    const fetchUser = () => {
      let limit = 15;
      let usersRequest = new CometChat.UsersRequestBuilder()
        .setLimit(limit)
        .setSearchKeyword(search)
        .build();

      usersRequest.fetchNext().then(
        (userList) => {
          setUsers(userList);
        },
        (error) => {
          console.log("Error fetching users", error);
        }
      );
    };

    const debounce = setTimeout(fetchUser, 400);
    return () => clearTimeout(debounce);
  }, [search]);

  // User Status Listener
  useEffect(() => {
    attachStatusListener("USER_STATUS_LISTENER", setUsers);

    return () => {
      removeStatuseListener("USER_STATUS_LISTENER");
    };
  }, []);

  useEffect(() => {
    fetchConversation();
  }, []);

  useEffect(() => {
    updateConversationWithMessage(msg);
  }, [msg]);

  // Get Last Msg in real Time
  const updateConversationWithMessage = (msg) => {
    setConversation((preConversations) => {
      const updated = [...preConversations];

      let id = msg.receiverId;

      if (
        msg.receiverType === "user" &&
        msg.sender.uid !== CometChat.getLoggedInUser()?.uid
      ) {
        id = msg.sender.ui;
      }

      const index = updated.findIndex((c) => {
        if (c.conversationType !== msg.receiverType) return false;

        if (msg.receiverType === "user") {
          return c.conversationWith?.uid === id;
        }
      });

      if (index !== -1) {
        const convo = { ...updated[index], lastMessage: msg };

        updated.splice(index, 1);
        updated.unshift(convo);
      }

      fetchConversation();
      return updated;
    });
  };

  // Fetch User Conversation
  const fetchConversation = () => {
    let limit = 30;
    let conversationRequest = new CometChat.ConversationsRequestBuilder()
      .setLimit(limit)
      .build();

    conversationRequest.fetchNext().then(
      (conversationList) => {
        setConversation(conversationList);
      },
      (error) => {
        console.log("Error fetching conversations", error);
      }
    );
  };

  // Get Message Preview
  const getMessagePreview = (msg) => {
    if (!msg) return "No previous message";
    if (msg.deletedAt) return "This message was deleted";
    if (msg.text) return msg.text;
    if (msg.type === "image") return "📷 Image";
    if (msg.type === "video") return "🎥 Video";
    if (msg.type === "audio") return "🎵 Audio";
    if (msg.type === "file") return "📎 File";
  };

  // Get Last message Data
  const getLastMessageData = (uid) => {
    const convo = conversation.find((c) => c.conversationWith?.uid === uid);
    const msg = convo?.lastMessage;

    return {
      text: getMessagePreview(msg),
      time: msg?.sentAt
        ? new Date(msg.sentAt * 1000).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          })
        : "",
    };
  };

  const handleClick = (user) => {
    setSelectedUser(user);
  };

  return (
    <div className="h-screen bg-white flex flex-col border-r border-gray-200">
      <div className="px-4 py-3">
        <h2 className="text-xl font-semibold text-gray-800">User List</h2>
      </div>

      <div className="flex items-center bg-gray-100 mx-3 mt-3 rounded-full px-4 py-2 shadow-sm">
        <Search className="text-gray-400 w-5 h-5 mr-2" />
        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent w-full text-gray-700 placeholder-gray-400 focus:outline-none"
        />
      </div>

      <div className="w-full h-px bg-gray-200 mt-3"></div>

      {/* User List */}
      <div className="flex-1 overflow-y-auto mt-2">
        {users.map((user) => {
          const { text, time } = getLastMessageData(user.uid);

          return (
            <div
              key={user.uid}
              onClick={() => handleClick(user)}
              className="flex items-center px-4 py-3 cursor-pointer hover:bg-gray-100 transition-all duration-200"
            >
              {/* Avatar with Online Indicator */}
              <div className="relative mr-3">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-12 h-12 rounded-full object-cover border border-gray-300"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
                    <span className="text-lg font-semibold text-white">
                      {user.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}

                {/* Online/Offline Dot */}
                <span
                  className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                    user.status === "online" ? "bg-green-500" : "bg-gray-400"
                  }`}
                ></span>
              </div>

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <p className="text-gray-900 font-medium truncate">
                    {user.name}
                  </p>
                  {time && (
                    <p className="text-xs text-gray-400 ml-2 whitespace-nowrap">
                      {time}
                    </p>
                  )}
                </div>
                {text ? (
                  <p className="text-sm text-gray-500 truncate mt-0.5">
                    {text.length > 30 ? text.slice(0, 30) + "..." : text}
                  </p>
                ) : (
                  <p className="text-sm text-gray-500 truncate mt-0.5">
                    Start Conversation
                  </p>
                )}
              </div>
            </div>
          );
        })}

        {/* Empty State */}
        {users.length === 0 && (
          <div className="text-center text-gray-400 mt-10">No users found</div>
        )}
      </div>
    </div>
  );
};

export default UserList;

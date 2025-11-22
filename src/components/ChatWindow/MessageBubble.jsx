import { CometChat } from "@cometchat/chat-sdk-javascript";
import { FileText, MoreVertical, SmilePlus } from "lucide-react";
import { getTime } from "../../utils/chatUtils";
import { useContext, useEffect, useState } from "react";
import { UserContext } from "../../context/UserContext";
import {
  attachThreadedMsgListenerForMessage,
  removeThreadedMsgListener,
} from "../../listeners/MessageListener/threadedMsgListener";

const MessageBubble = ({ message }) => {
  const { selectedUser, setMsg, selectedGroup, setMsgId } =
    useContext(UserContext);
  const [openMenuIndex, setOpenMenuIndex] = useState(null);
  const [openEmoji, setOpenEmoji] = useState(null);
  const emoji = ["👍", "❤️", "😂", "😮", "😢", "🎉"];
  const [currentUser, setCurrentUser] = useState(null);
  const [threadMessages, setThreadMessages] = useState([]);
  const [showThreads, setShowThreads] = useState(false);
  const [openThreadMenu, setOpenThreadMenu] = useState(null);

  const receiver = selectedUser ? selectedUser.uid : selectedGroup.guid;
  const receiverType = selectedUser
    ? CometChat.RECEIVER_TYPE.USER
    : CometChat.RECEIVER_TYPE.GROUP;

  const isIncoming =
    (selectedUser && message.sender?.uid === selectedUser.uid) ||
    (selectedGroup && currentUser && message.sender?.uid !== currentUser.uid);

  const isGroup = selectedGroup != null;

  // Get reactions directly from message prop (no local state)
  const reactionsState = Array.isArray(message.reactions)
    ? message.reactions
    : [];

  //Get Logged In User
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const user = await CometChat.getLoggedinUser();
        setCurrentUser(user);
      } catch (error) {
        console.error("Error fetching logged-in user:", error);
      }
    };

    fetchCurrentUser();
  }, []);

  // Fetch thread messages when component mounts or reply count changes
  useEffect(() => {
    if (message.replyCount > 0 && showThreads) {
      fetchThreadMessages();
    }
  }, [message.replyCount, showThreads]);

  // Thread Message Listener
  useEffect(() => {
    if (showThreads) {
      const listenerID = `THREAD_LISTENER`;
      attachThreadedMsgListenerForMessage(
        listenerID,
        message.id,
        setThreadMessages,
        setMsg
      );

      return () => {
        removeThreadedMsgListener(listenerID);
      };
    }
  }, [showThreads, message.id]);

  // Fetch Thread Message Function
  const fetchThreadMessages = async () => {
    try {
      const limit = 30;
      const messagesRequest = new CometChat.MessagesRequestBuilder()
        .setParentMessageId(message.id)
        .setLimit(limit)
        .build();

      const messages = await messagesRequest.fetchPrevious();
      setThreadMessages(messages);
    } catch (error) {
      console.error("Error fetching thread messages:", error);
    }
  };

  // To handle Emoji Reaction
  const handleReaction = async (emoji, message) => {
    try {
      const currentUser = await CometChat.getLoggedinUser();

      // Get fresh reactions from the message object
      const currentReactions = Array.isArray(message.reactions)
        ? message.reactions
        : [];

      // Check if user already reacted with this emoji
      const hasReacted = currentReactions.some(
        (r) => r.reaction === emoji && r.reactedBy?.uid === currentUser.uid
      );

      console.log("Reacting:", emoji, "hasReacted:", hasReacted);

      if (hasReacted) {
        console.log("Removing reaction");
        await CometChat.removeReaction(message.id, emoji);
      } else {
        console.log("Adding reaction");
        await CometChat.addReaction(message.id, emoji);
      }

      setOpenEmoji(null);

      try {
        const reactionRequest = new CometChat.ReactionsRequestBuilder()
          .setMessageId(message.id)
          .setLimit(20)
          .build();

        const updatedReactions = await reactionRequest.fetchPrevious();

        // Update the message in parent state
        setMsg((prev) =>
          prev.map((m) =>
            m.id === message.id ? { ...m, reactions: updatedReactions } : m
          )
        );
      } catch (fetchError) {
        console.log("Could not fetch updated reactions:", fetchError);
      }
    } catch (err) {
      console.error("Reaction error:", err);
    }
  };

  // Delete Message Function
  const handleDeleteMsg = (messageId) => {
    CometChat.deleteMessage(messageId).then(
      (deletedMessage) => {
        console.log("Message deleted", deletedMessage);
        setMsg((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? {
                  ...m,
                  deletedAt: Date.now(),
                  text: "This message was deleted",
                }
              : m
          )
        );

        setOpenMenuIndex(null);
      },
      (error) => {
        console.log("Message delete failed with error:", error);
      }
    );
  };

  // Edit Message Function
  const handleEditMsg = (message) => {
    const newText = prompt("Edit your message:", message.text);
    if (newText && newText.trim() && newText !== message.text) {
      const receiverType = isGroup
        ? CometChat.RECEIVER_TYPE.GROUP
        : CometChat.RECEIVER_TYPE.USER;

      const textMessage = new CometChat.TextMessage(
        isGroup ? selectedGroup.guid : selectedUser.uid,
        newText,
        receiverType
      );
      textMessage.setId(message.id);

      CometChat.editMessage(textMessage).then(
        (editedMessage) => {
          console.log("Message edited", editedMessage);
          setMsg((prev) =>
            prev.map((m) => (m.id === message.id ? editedMessage : m))
          );
          setOpenMenuIndex(null);
        },
        (error) => {
          console.log("Message edit failed with error:", error);
        }
      );
    }
  };

  // Edit Thread msg
  const editThreadMsg = (threadMsg) => {
    const newText = prompt("Edit your message:", threadMsg.text);
    if (newText && newText.trim() && newText !== threadMsg.text) {
      const receiverType = isGroup
        ? CometChat.RECEIVER_TYPE.GROUP
        : CometChat.RECEIVER_TYPE.USER;

      const textMessage = new CometChat.TextMessage(
        isGroup ? selectedGroup.guid : selectedUser.uid,
        newText,
        receiverType
      );
      textMessage.setId(threadMsg.id);

      CometChat.editMessage(textMessage).then(
        (editedMessage) => {
          console.log("Message edited", editedMessage);
          setThreadMessages((prev) =>
            prev.map((m) => (m.id === threadMsg.id ? editedMessage : m))
          );
          setOpenThreadMenu(false);
        },
        (error) => {
          console.log("Message edit failed with error:", error);
        }
      );
    }
  };

  // Delete Thread Msg
  const deleteThreadMsg = (threadMsg) => {
    let messageId = threadMsg.id;

    CometChat.deleteMessage(messageId).then(
      (message) => {
        setThreadMessages((prev) =>
          prev.map((m) =>
            m.id === threadMsg.id
              ? {
                  ...m,
                  deletedAt: Date.now(),
                  text: "This message was deleted",
                }
              : m
          )
        );
        setOpenThreadMenu(null);
        console.log("Thread message deleted", message);
      },
      (error) => {
        console.log("Thread message delete failed with error:", error);
      }
    );
  };

  // Show Message Info Function
  const handleInfoMsg = (message) => {
    alert(
      `Message Info:\nSent at: ${new Date(
        message.sentAt * 1000
      ).toLocaleString()}\nMessage ID: ${message.id}\nSender: ${
        message.sender?.name || "Unknown"
      }`
    );
    setOpenMenuIndex(null);
  };

  // Reply a Message Function
  const replyMessage = (message) => {
    setMsgId(message.id);
    const reply = prompt("Reply to this message:");

    if (reply && reply.trim()) {
      let textMessage = new CometChat.TextMessage(
        receiver,
        reply,
        receiverType
      );
      textMessage.setParentMessageId(message.id);

      CometChat.sendMessage(textMessage).then(
        (sentMessage) => {
          console.log("Reply sent successfully", sentMessage);
          setThreadMessages((prev) => [...prev, sentMessage]);

          // Update parent message reply count
          setMsg((prev) =>
            prev.map((m) =>
              m.id === message.id
                ? { ...m, replyCount: (m.replyCount || 0) + 1 }
                : m
            )
          );
          setShowThreads(true);
        },
        (err) => {
          console.log("Reply error:", err);
        }
      );
    }
    setOpenMenuIndex(null);
  };

  // Calculate grouped reactions with proper reactedByMe flag
  const groupedReactions = reactionsState.reduce((acc, reaction) => {
    const existing = acc.find((r) => r.reaction === reaction.reaction);

    const mine = currentUser && reaction.reactedBy?.uid === currentUser.uid;

    if (existing) {
      existing.count++;
      if (mine) existing.reactedByMe = true;
    } else {
      acc.push({
        reaction: reaction.reaction,
        count: 1,
        reactedByMe: mine,
      });
    }
    return acc;
  }, []);

  // Render a single thread message
  const renderThreadMessage = (threadMsg) => {
    const isThreadIncoming = threadMsg.sender?.uid !== currentUser?.uid;

    return (
      <div key={threadMsg.id} className="flex">
        <div
          className={`flex ${
            isThreadIncoming ? "justify-start" : "justify-end"
          } mb-2`}
        >
          <div
            className={`px-3 py-2 rounded-lg text-sm max-w-[85%] ${
              isThreadIncoming
                ? "bg-gray-100 text-gray-800"
                : "bg-blue-400 text-white"
            }`}
          >
            {isThreadIncoming && isGroup && (
              <p className="text-xs font-semibold mb-1 text-gray-600">
                {threadMsg.sender?.name}
              </p>
            )}

            <span
              className={`text-[15px] mt-1 block ${
                isThreadIncoming ? "text-gray-500" : "text-white/70"
              }`}
            >
              {threadMsg.deletedAt ? (
                <span className="text-sm italic text-gray-500">
                  This message was deleted
                </span>
              ) : threadMsg.type === "text" ? (
                threadMsg.text
              ) : threadMsg.type === "image" ? (
                <div className="flex flex-col gap-2">
                  <img
                    src={threadMsg.data.url}
                    alt="Sent image"
                    className="w-80 h-50 rounded cursor-pointer"
                    onClick={() => window.open(threadMsg.data.url, "_blank")}
                  />
                  {threadMsg.data.caption && (
                    <p className="text-sm">{threadMsg.data.caption}</p>
                  )}
                </div>
              ) : threadMsg.type === "video" ? (
                <div className="flex flex-col gap-2">
                  <video
                    controls
                    className="max-w-full rounded"
                    src={threadMsg.data.url}
                  >
                    Your browser does not support the video tag.
                  </video>
                  {threadMsg.data.caption && (
                    <p className="text-sm">{threadMsg.data.caption}</p>
                  )}
                </div>
              ) : threadMsg.type === "audio" ? (
                <div className="flex flex-col gap-2">
                  <audio controls className="max-w-full">
                    <source src={threadMsg.data.url} />
                    Your browser does not support the audio tag.
                  </audio>
                  {threadMsg.data.caption && (
                    <p className="text-sm">{threadMsg.data.caption}</p>
                  )}
                </div>
              ) : threadMsg.type === "file" ? (
                <div className="flex items-center gap-2">
                  <FileText className="w-6 h-6" />
                  <a
                    href={threadMsg.data.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:opacity-80"
                  >
                    {threadMsg.data.attachments?.[0]?.name || "Download File"}
                  </a>
                </div>
              ) : null}
            </span>

            <div
              className={`text-[10px] mt-1 text-right flex items-center justify-end gap-1 ${
                isIncoming ? "text-gray-500" : "text-white/80"
              }`}
            >
              {threadMsg.deletedAt ? (
                <>{getTime(threadMsg.deletedAt)}</>
              ) : threadMsg.updatedAt &&
                threadMsg.updatedAt > threadMsg.sentAt &&
                threadMsg.updatedAt !== threadMsg.readAt ? (
                <>
                  <span className="italic text-[10px] opacity-75 ml-1 mr-2">
                    (Edited)
                  </span>
                  {getTime(threadMsg.updatedAt)}
                </>
              ) : (
                <>{getTime(threadMsg.sentAt)}</>
              )}
            </div>
          </div>
        </div>

        {!threadMsg.deletedAt && (
          <div className="flex gap-2">
            <MoreVertical
              className="w-4 h-4 text-gray-500 cursor-pointer hover:text-gray-700"
              onClick={() =>
                setOpenThreadMenu(
                  openThreadMenu === threadMsg.id ? null : threadMsg.id
                )
              }
            />
          </div>
        )}

        {openThreadMenu === threadMsg.id && (
          <div className="absolute right-0 top-6 bg-white shadow-lg rounded-lg py-2 z-10 w-32">
            <button
              onClick={() => editThreadMsg(threadMsg)}
              className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
            >
              Edit
            </button>
            <button
              onClick={() => deleteThreadMsg(threadMsg)}
              className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-red-600"
            >
              Delete
            </button>
            <button
              onClick={() => handleInfoMsg(message)}
              className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
            >
              Info
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <div
        className={`mb-4 flex items-start ${
          isIncoming ? "justify-start" : "justify-end"
        }`}
      >
        <div className="relative flex flex-col gap-1 max-w-[80%]">
          <div className="flex items-start gap-2">
            {isIncoming ? (
              <div className="relative pt-1">
                {!message.deletedAt && (
                  <div className="flex gap-2">
                    <MoreVertical
                      className="w-4 h-4 text-gray-500 cursor-pointer hover:text-gray-700"
                      onClick={() =>
                        setOpenMenuIndex(
                          openMenuIndex === message.id ? null : message.id
                        )
                      }
                    />
                    <SmilePlus
                      onClick={() =>
                        setOpenEmoji(
                          openEmoji === message.id ? null : message.id
                        )
                      }
                      className="w-4 h-4 text-gray-500 cursor-pointer hover:text-gray-700"
                    />
                  </div>
                )}
                {openMenuIndex === message.id && (
                  <div className="absolute right-0 top-6 bg-white shadow-lg rounded-lg py-2 z-10 w-32">
                    <button
                      onClick={() => replyMessage(message)}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                    >
                      Reply
                    </button>
                    <button
                      onClick={() => handleDeleteMsg(message.id)}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-red-600"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => handleInfoMsg(message)}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                    >
                      Info
                    </button>
                  </div>
                )}
                {openEmoji === message.id && (
                  <div className="absolute bottom-6 right-2 bg-white shadow-lg rounded-lg grid grid-cols-3 gap-2 p-2 z-10 w-32">
                    {emoji.map((emojiItem, emojiIdx) => (
                      <div
                        key={emojiIdx}
                        className="flex justify-center items-center text-xl cursor-pointer hover:bg-gray-200 rounded p-2"
                        onClick={() => handleReaction(emojiItem, message)}
                      >
                        {emojiItem}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="relative pt-1">
                {!message.deletedAt && (
                  <div className="flex gap-2 justify-end">
                    <SmilePlus
                      onClick={() =>
                        setOpenEmoji(
                          openEmoji === message.id ? null : message.id
                        )
                      }
                      className="w-4 h-4 text-gray-500 cursor-pointer hover:text-gray-700"
                    />
                    <MoreVertical
                      className="w-4 h-4 text-gray-500 cursor-pointer hover:text-gray-700"
                      onClick={() =>
                        setOpenMenuIndex(
                          openMenuIndex === message.id ? null : message.id
                        )
                      }
                    />
                  </div>
                )}
                {openMenuIndex === message.id && (
                  <div className="absolute left-0 top-6 bg-white shadow-lg rounded-lg py-2 z-10 w-32">
                    {message.type === "text" && (
                      <button
                        onClick={() => handleEditMsg(message)}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                      >
                        Edit
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteMsg(message.id)}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-red-600"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => handleInfoMsg(message)}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                    >
                      Info
                    </button>
                    <button
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                      onClick={() => replyMessage(message)}
                    >
                      Reply
                    </button>
                  </div>
                )}
                {openEmoji === message.id && (
                  <div className="absolute bottom-6 left-2 bg-white shadow-lg rounded-lg grid grid-cols-3 gap-2 p-2 z-10 w-32">
                    {emoji.map((emojiItem, emojiIdx) => (
                      <div
                        key={emojiIdx}
                        className="flex justify-center items-center text-xl cursor-pointer hover:bg-gray-200 rounded p-2"
                        onClick={() => handleReaction(emojiItem, message)}
                      >
                        {emojiItem}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Message bubble */}
            <div className="flex flex-col w-full">
              <div className="flex items-center gap-2 mb-2">
                {isIncoming && isGroup && (
                  <>
                    <div>
                      {message.sender.avatar ? (
                        <img
                          src={message.sender.avatar}
                          alt={message.sender.name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
                          <span className="text-xl font-semibold text-white">
                            {message.sender.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>
                    <p className="font-semibold text-gray-900 truncate">
                      {message.sender.name}
                    </p>
                  </>
                )}
              </div>
              <div
                className={`px-3 py-2 rounded-2xl shadow-sm ${
                  isIncoming ? "bg-white text-black" : "bg-blue-500 text-white"
                } ${message.deletedAt ? "italic opacity-70" : ""}`}
              >
                {message.deletedAt ? (
                  <span className="text-sm italic text-gray-500">
                    This message was deleted
                  </span>
                ) : message.type === "text" ? (
                  message.text
                ) : message.type === "image" ? (
                  <div className="flex flex-col gap-2">
                    <img
                      src={message.data.url}
                      alt="Sent image"
                      className="w-80 h-50 rounded cursor-pointer"
                      onClick={() => window.open(message.data.url, "_blank")}
                    />
                    {message.data.caption && (
                      <p className="text-sm">{message.data.caption}</p>
                    )}
                  </div>
                ) : message.type === "video" && message.category !== "call" ? (
                  <div className="flex flex-col gap-2">
                    <video
                      controls
                      className="max-w-full rounded"
                      src={message.data.url}
                    >
                      Your browser does not support the video tag.
                    </video>
                    {message.data.caption && (
                      <p className="text-sm">{message.data.caption}</p>
                    )}
                  </div>
                ) : message.type === "audio" && message.category !== "call" ? (
                  <div className="flex flex-col gap-2">
                    <audio controls className="max-w-full">
                      <source src={message.data.url} />
                      Your browser does not support the audio tag.
                    </audio>
                    {message.data.caption && (
                      <p className="text-sm">{message.data.caption}</p>
                    )}
                  </div>
                ) : message.type === "file" ? (
                  <div className="flex items-center gap-2">
                    <FileText className="w-6 h-6" />
                    <a
                      href={message.data.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:opacity-80"
                    >
                      {message.data.attachments?.[0]?.name || "Download File"}
                    </a>
                  </div>
                ) : null}

                {/* Time & ticks */}
                <div
                  className={`text-[10px] mt-1 text-right flex items-center justify-end gap-1 ${
                    isIncoming ? "text-gray-500" : "text-white/80"
                  }`}
                >
                  {message.deletedAt ? (
                    <>{getTime(message.deletedAt)}</>
                  ) : message.updatedAt &&
                    message.updatedAt > message.sentAt &&
                    message.updatedAt !== message.readAt ? (
                    <>
                      <span className="italic text-[10px] opacity-75 ml-1 mr-2">
                        (Edited)
                      </span>
                      {getTime(message.updatedAt)}
                    </>
                  ) : (
                    <>
                      {getTime(message.sentAt)}

                      {!isIncoming && !isGroup && (
                        <span className="ml-1">
                          {message.readAt ? (
                            <span className="text-red-300">✓✓</span>
                          ) : message.deliveredAt ? (
                            <span>✓✓</span>
                          ) : (
                            <span>✓</span>
                          )}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Reply count */}
              {message.replyCount > 0 && !message.deletedAt && (
                <button
                  onClick={() => {
                    setShowThreads(!showThreads);
                    if (!showThreads) fetchThreadMessages();
                  }}
                  className={`mt-2 text-xs flex items-center gap-1 ${
                    isIncoming ? "text-blue-600" : "text-blue-600"
                  } hover:underline cursor-pointer`}
                >
                  <svg
                    className="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                    />
                  </svg>
                  {message.replyCount}{" "}
                  {message.replyCount === 1 ? "reply" : "replies"}
                </button>
              )}

              {/* Thread messages display */}
              {showThreads && threadMessages.length > 0 && (
                <div className="mt-3 ml-4 pl-3 border-l-2 border-gray-300 space-y-1">
                  {threadMessages.map((threadMsg) =>
                    renderThreadMessage(threadMsg)
                  )}
                </div>
              )}
            </div>
          </div>

          {/* reactions */}
          {groupedReactions.length > 0 && (
            <div
              className={`absolute -bottom-3 ${
                isIncoming ? "left-6" : "right-6"
              } flex items-center gap-1 bg-transparent`}
            >
              <div className="flex items-center gap-1 bg-white/90 border border-gray-200 shadow-sm rounded-full px-1 py-0.5">
                {groupedReactions.map((r, i) => (
                  <button
                    key={i}
                    className={`flex items-center gap-0.5 px-1.5 py-px rounded-full text-[11px] leading-none cursor-pointer transition
                      ${
                        r.reactedByMe
                          ? "bg-blue-100 text-blue-800"
                          : "bg-transparent text-gray-800"
                      }`}
                    onClick={() => handleReaction(r.reaction, message)}
                  >
                    <span>{r.reaction}</span>
                    <span className="text-[10px]">{r.count}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default MessageBubble;

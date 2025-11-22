import { useContext, useState, useEffect, useRef } from "react";
import { CometChat } from "@cometchat/chat-sdk-javascript";
import { Send, Paperclip, Image, Video, Mic, FileText } from "lucide-react";
import { scrollToBottom } from "../../utils/chatUtils";
import { UserContext } from "../../context/UserContext";

const ChatInput = ({ chatContainerRef }) => {
  const { selectedUser, setMsg, selectedGroup } = useContext(UserContext);
  const [msgText, setMsgText] = useState("");
  const [openMediaMenu, setOpenMediaMenu] = useState(false);
  const fileInputRef = useRef(null);
  let typingTimeout;
  const receiver = selectedUser ? selectedUser.uid : selectedGroup.guid;
  const receiverType = selectedUser
    ? CometChat.RECEIVER_TYPE.USER
    : CometChat.RECEIVER_TYPE.GROUP;

  const sendMsg = () => {
    if (!msgText.trim()) return;

    const msg = new CometChat.TextMessage(receiver, msgText, receiverType);
    CometChat.sendMessage(msg).then((message) => {
      setMsg((prev) => [...prev, message]);
      console.log("Message sent", message);
      setMsgText("");
    });
  };

  const sendMedia = (file, type) => {
    const msg = new CometChat.MediaMessage(receiver, file, type, receiverType);
    CometChat.sendMediaMessage(msg).then((message) => {
      setMsg((prev) => [...prev, message]);
    });
  };

  const triggerFile = (type) => {
    fileInputRef.current.setAttribute("data-type", type);
    fileInputRef.current.click();
  };

  const onFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const type = e.target.getAttribute("data-type");
    sendMedia(file, type);
    e.target.value = null;
    setOpenMediaMenu(false);
  };

  const handleTyping = () => {
    if (!selectedUser) return;

    const typingIndicator = new CometChat.TypingIndicator(
      receiver,
      receiverType
    );

    CometChat.startTyping(typingIndicator);

    clearTimeout(typingTimeout);

    typingTimeout = setTimeout(() => {
      CometChat.endTyping(typingIndicator);
    }, 1000);
  };

  const handleKey = (e) => {
    if (e.key === "Enter") {
      sendMsg();
    }
  };

  useEffect(() => {
    // Scroll to bottom after new message is added
    scrollToBottom(chatContainerRef);
  }, [msgText, setMsg]);

  const unBanUser = (selectedUser) => {
    var usersList = [selectedUser.uid];

    CometChat.unblockUsers(usersList).then(
      (list) => {
        console.log("users list unblocked", { list });
      },
      (error) => {
        console.log("unblocking user fails with error", error);
      }
    );
  };

  return selectedUser && selectedUser.blockedByMe ? (
    <>
      <div
        className="bg-white flex justify-center h-10"
        onClick={() => unBanUser(selectedUser)}
      >
        Unblock
      </div>
    </>
  ) : (
    <div className="flex items-center bg-white px-4 py-2 relative">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={onFileSelect}
      />
      <input
        type="text"
        value={msgText}
        onChange={(e) => {
          setMsgText(e.target.value);
          handleTyping();
        }}
        onKeyDown={handleKey}
        placeholder="Type a message"
        className="flex-1 border-none outline-none bg-transparent text-gray-700"
      />
      <Paperclip
        className="mx-3 cursor-pointer"
        onClick={() => setOpenMediaMenu(!openMediaMenu)}
      />
      <button
        className="bg-blue-500 text-white p-2 rounded-full"
        onClick={sendMsg}
      >
        <Send className="w-5 h-5" />
      </button>

      {openMediaMenu && (
        <div className="absolute bottom-16 right-4 bg-white rounded-lg shadow p-2">
          <button
            onClick={() => triggerFile(CometChat.MESSAGE_TYPE.IMAGE)}
            className="flex gap-2 p-2 hover:bg-gray-100"
          >
            <Image className="text-blue-500" /> Photo
          </button>
          <button
            onClick={() => triggerFile(CometChat.MESSAGE_TYPE.VIDEO)}
            className="flex gap-2 p-2 hover:bg-gray-100"
          >
            <Video className="text-green-500" /> Video
          </button>
          <button
            onClick={() => triggerFile(CometChat.MESSAGE_TYPE.AUDIO)}
            className="flex gap-2 p-2 hover:bg-gray-100"
          >
            <Mic className="text-red-500" /> Audio
          </button>
          <button
            onClick={() => triggerFile(CometChat.MESSAGE_TYPE.FILE)}
            className="flex gap-2 p-2 hover:bg-gray-100"
          >
            <FileText className="text-purple-500" /> File
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatInput;

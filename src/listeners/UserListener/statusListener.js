import { CometChat } from "@cometchat/chat-sdk-javascript";

export const attachStatusListener = (listenerID, setUsers) => {
  CometChat.addUserListener(
    listenerID,
    new CometChat.UserListener({
      onUserOnline: (onlineUser) => {
        setUsers((prevUsers) =>
          prevUsers.map((u) =>
            u.uid === onlineUser.uid ? { ...u, status: "online" } : u
          )
        );
      },
      onUserOffline: (offlineUser) => {
        setUsers((prevUsers) =>
          prevUsers.map((u) =>
            u.uid === offlineUser.uid ? { ...u, status: "offline" } : u
          )
        );
      },
    })
  );
};

export const removeStatuseListener = (listenerID) => {
  CometChat.removeUserListener(listenerID);
};

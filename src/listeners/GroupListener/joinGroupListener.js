import { CometChat } from "@cometchat/chat-sdk-javascript";

export const attachJoinGroupListener = (listenerID) => {
  CometChat.addGroupListener(
    listenerID,
    new CometChat.GroupListener({
      onGroupMemberJoined: (message, joinedUser, joinedGroup) => {
        console.log("User joined", { message, joinedUser, joinedGroup });
      },
    })
  );
};

export const removeJoinGroupListener = (listenerID) => {
  CometChat.removeGroupListener(listenerID);
};

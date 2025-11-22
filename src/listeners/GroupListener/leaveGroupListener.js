import { CometChat } from "@cometchat/chat-sdk-javascript";

export const attachLeaveGroupListener = (listenerID) => {
  listenerID,
    new CometChat.GroupListener({
      onGroupMemberLeft: (message, leavingUser, group) => {
        console.log("User left", { message, leavingUser, group });
      },
    });
};


export const removeLeaveGroupListener = (listenerID) => {
    CometChat.removeGroupListener(listenerID)
}
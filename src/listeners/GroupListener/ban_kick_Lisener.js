import { CometChat } from "@cometchat/chat-sdk-javascript";

export const attachBanKickListener = (listenerID) => {
  CometChat.addGroupListener(
    listenerID,
    new CometChat.GroupListener({
      onGroupMemberKicked: (message, kickedUser, kickedBy, kickedFrom) => {
        console.log("User kicked", {
          message,
          kickedUser,
          kickedBy,
          kickedFrom,
        });
      },
      onGroupMemberBanned: (message, bannedUser, bannedBy, bannedFrom) => {
        console.log("User banned", {
          message,
          bannedUser,
          bannedBy,
          bannedFrom,
        });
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
      },
    })
  );
};


export const removeBanKickListener = (listenerID) => {
    CometChat.removeGroupListener(listenerID)
}
import { CometChat } from "@cometchat/chat-sdk-javascript";

export const attachAddMemberListener = (listenerID) => {
  CometChat.addGroupListener(
    listenerID,
    new CometChat.GroupListener({
      onMemberAddedToGroup: (message, userAdded, userAddedBy, userAddedIn) => {
        console.log("User joined", {
          message,
          userAdded,
          userAddedBy,
          userAddedIn,
        });
      },
    })
  );
};

export const removeAddMemberListener = (listenerID) => {
    CometChat.removeGroupListener(listenerID)
}

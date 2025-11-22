import { useState } from "react";
import { UserContext } from "./UserContext.jsx";
import { CometChat } from "@cometchat/chat-sdk-javascript";

export const UserProvider = ({ children }) => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [openDetails, setOpenDetails] = useState(false);
  const [details, setDetails] = useState(null);
  const [member, setMember] = useState([]);
  const [msg, setMsg] = useState([]);
  const [group, setGroup] = useState([]);
  const [msgId, setMsgId] = useState(null);
  const [bannedMembers, setBannedMembers] = useState([]);
  const [openUDetails, setOpenUDetails] = useState(false);
  const [incomingCall, setIncomingCall] = useState(null);
  const [outgoingCall, setOutgoingCall] = useState(null);
  const [activeCall, setActiveCall] = useState(null);

  const fetchGroup = () => {
    let limit = 30;
    let groupsRequest = new CometChat.GroupsRequestBuilder()
      .setLimit(limit)
      .build();

    groupsRequest.fetchNext().then(
      (groupList) => {
        setGroup(groupList);
        console.log(groupList);
      },
      (error) => {
        console.log("Groups list fetching failed with error", error);
      }
    );
  };

  const fetchGroupDetails = async (details) => {
    if (!details) return;
    const GUID = details.guid;

    try {
      const limit = 30;
      const groupDetails = await CometChat.getGroup(GUID);
      // console.log(groupDetails)
      setDetails(groupDetails);

      const m = new CometChat.GroupMembersRequestBuilder(GUID)
        .setLimit(limit)
        .build();

      m.fetchNext().then((members) => {
        // console.log("membrs in a grup are", members);
        setMember(members);
      });
    } catch (err) {
      console.error("Fetched details failed:", err);
    }
  };

  const fetchBannedMember = () => {
    let GUID = selectedGroup.guid;
    let limit = 30;
    let bannedGroupMembersRequest = new CometChat.BannedMembersRequestBuilder(
      GUID
    )
      .setLimit(limit)
      .build();

    bannedGroupMembersRequest.fetchNext().then(
      (bannedMembersList) => {
        setBannedMembers(bannedMembersList);
        // console.log(bannedMembersList);
      },
      (error) => {
        console.log("Error fetching banned members", error);
      }
    );
  };

  return (
    <UserContext.Provider
      value={{
        selectedUser,
        setSelectedUser,
        selectedGroup,
        setSelectedGroup,
        msg,
        setMsg,
        openDetails,
        setOpenDetails,
        details,
        setDetails,
        member,
        setMember,
        group,
        setGroup,
        fetchGroupDetails,
        fetchGroup,
        msgId,
        setMsgId,
        fetchBannedMember,
        bannedMembers,
        setBannedMembers,
        openUDetails,
        setOpenUDetails,
        incomingCall,
        setIncomingCall,
        outgoingCall,
        setOutgoingCall,
        activeCall,
        setActiveCall,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

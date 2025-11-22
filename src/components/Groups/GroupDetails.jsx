import { CometChat } from "@cometchat/chat-sdk-javascript";
import { useContext, useEffect, useState } from "react";
import { UserContext } from "../../context/UserContext";
import { Ellipsis, LogOut, MoreVertical, Trash2, User } from "lucide-react";

const GroupDetails = () => {
  const {
    details,
    setMsg,
    member,
    selectedGroup,
    group,
    setGroup,
    setSelectedGroup,
    fetchGroupDetails,
    fetchBannedMember,
    bannedMembers,
    setBannedMembers,
  } = useContext(UserContext);
  const [currentUser, setCurrentUser] = useState(null);
  const [addMem, setAddMem] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectUser, setSelectUser] = useState([]);
  const [selectedTab, setSelectedTab] = useState("members");
  const [openTab, setOpenTab] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedScope, setSelectedScope] = useState("");
  const [showTab, setShowTab] = useState(null);

  const isAdmin =
    currentUser &&
    member.some((m) => m.uid === currentUser.uid && m.scope === "admin");

  const isOwner =
    currentUser &&
    member.some((m) => m.id === currentUser.uid && m.scope === "owner");

  const isModerator =
    currentUser &&
    member.some((m) => m.id === currentUser.uid && m.scope === "moderator");

  // Get Logged In User
  useEffect(() => {
    CometChat.getLoggedInUser().then(
      (user) => {
        setCurrentUser(user);
      },
      (error) => {
        console.log("Error while fetching currentuser", error);
      }
    );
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

          fetchConversations();
        },
      })
    );

    return () => {
      CometChat.removeGroupListener("ADDED_IN_GROUP_LISTENER");
    };
  }, []);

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
          fetchConversations();
        },
        onGroupMemberBanned: (message, bannedUser, bannedBy, bannedFrom) => {
          console.log("User banned", {
            message,
            bannedUser,
            bannedBy,
            bannedFrom,
          });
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
          fetchConversations();
        },
      })
    );

    return () => {
      CometChat.removeGroupListener("kick_ban");
    };
  }, []);

  //Get Banned Members
  useEffect(() => {
    if (selectedGroup) {
      fetchBannedMember();
    }
  }, []);

  // Fetch Group Details
  useEffect(() => {
    fetchGroupDetails(selectedGroup);
  }, []);

  // Leave Group Function
  const leaveGroup = () => {
    const GUID = selectedGroup.guid;

    CometChat.leaveGroup(GUID).then(
      (hasLeft) => {
        console.log("Group left successfully:", hasLeft);
        setSelectedGroup(null);
      },
      (error) => {
        console.log("Group leaving failed with exception:", error);
      }
    );
  };

  // Delete Group Function
  const deleteGroup = () => {
    const GUID = selectedGroup.guid;

    CometChat.deleteGroup(GUID).then(
      (response) => {
        console.log("Groups deleted successfully:", response);
        setGroup(group.filter((g) => g.guid !== selectedGroup.guid));
        setSelectedGroup(null);
      },
      (error) => {
        console.log("Group delete failed with exception:", error);
      }
    );
  };

  // List of Member to add in Group
  const listAddingMember = () => {
    setAddMem(!addMem);

    let limit = 20;
    let usersRequest = new CometChat.UsersRequestBuilder()
      .setLimit(limit)
      .build();

    usersRequest.fetchNext().then(
      (userList) => {
        const notJoinedUser = userList.filter((u) => {
          const isBanned = bannedMembers.some((banned) => banned.uid === u.uid);
          return !member.some((m) => m.uid === u.uid) && !isBanned;
        });
        setUsers(notJoinedUser);
      },
      (error) => {
        console.log("Error fetching users", error);
      }
    );
  };

  // Add member function
  const addMember = () => {
    if (!selectedGroup || selectUser.length === 0) return;

    let GUID = selectedGroup.guid;
    let memberList = selectUser.map(
      (uid) =>
        new CometChat.GroupMember(uid, CometChat.GROUP_MEMBER_SCOPE.PARTICIPANT)
    );

    CometChat.addMembersToGroup(GUID, memberList, []).then(
      (response) => {
        console.log("response", response);
        fetchGroupDetails(selectedGroup);
      },
      (error) => {
        console.log("Something went wrong", error);
      }
    );

    setAddMem(false);
    setSelectUser([]);
  };

  // User Selection Function
  const toggleUserSelection = (user) => {
    setSelectUser((prev) => {
      const alreadySelected = prev.includes(user.uid);

      if (alreadySelected) {
        return prev.filter((id) => id !== user.uid);
      }

      return [...prev, user.uid];
    });
  };

  // Listing Ban Member Function
  const listBanMember = () => {
    setSelectedTab("banned");
    setAddMem(false);
  };

  // Kick Member Function
  const kickMember = (uid) => {
    let GUID = selectedGroup.guid;
    let UID = uid;

    CometChat.kickGroupMember(GUID, UID).then(
      (response) => {
        console.log("Group member kicked successfully", response);
        fetchGroupDetails(selectedGroup);
      },
      (error) => {
        console.log("Group member kicking failed with error", error);
      }
    );

    setOpenTab(null);
  };

  // Ban Member Function
  const banMember = (m) => {
    let GUID = selectedGroup.guid;
    let UID = m.uid;

    CometChat.banGroupMember(GUID, UID).then(
      (response) => {
        console.log("Group member banned successfully", response);
        setBannedMembers((prev) => [...prev, m]);
        fetchGroupDetails(selectedGroup);
      },
      (error) => {
        console.log("Group member banning failed with error", error);
      }
    );

    setOpenTab(null);
  };

  // Change Scope of User Function
  const handleScopeChange = () => {
    if (!selectedMember || !selectedScope) return;

    let GUID = selectedGroup.guid;
    let UID = selectedMember.uid;
    let scope = selectedScope;

    CometChat.updateGroupMemberScope(GUID, UID, scope).then(
      (response) => {
        console.log("Group member scope updated successfully", response);
        setShowModal(false);
        setSelectedMember(null);
        setSelectedScope("");
        fetchGroupDetails(selectedGroup);
      },
      (error) => {
        console.log("Group member scope update failed", error);
      }
    );
  };

  // Unban Member Function
  const unBanMember = (m) => {
    var GUID = selectedGroup.guid;
    var UID = m;

    CometChat.unbanGroupMember(GUID, UID).then(
      (response) => {
        console.log("Group member unbanned successfully", response);
      },
      (error) => {
        console.log("Group member unbanning failed with error", error);
      }
    );

    fetchBannedMember();
    setShowTab(null);
  };

  const changeScope = (m) => {
    setSelectedMember(m);
    setSelectedScope(m.scope);
    setShowModal(true);
    setOpenTab(null);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedMember(null);
    setSelectedScope("");
  };

  return (
    <div className="flex flex-col w-[35%] overflow-y-auto">
      <div className="flex justify-between">
        <h1>Group Info</h1>
        <h1>X</h1>
      </div>

      <div className="w-full h-px bg-gray-200 mt-3"></div>

      <div className="flex flex-col justify-between items-center">
        {details.icon ? (
          <img
            src={details.icon}
            alt={details.name}
            className="w-12 h-12 rounded-full object-cover"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
            <span className="text-xl font-semibold text-white">
              {details.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        <p>{details.name}</p>
        <p>{details.membersCount}</p>
      </div>

      <div className="w-full h-px bg-gray-200 mt-3"></div>

      <div className="flex flex-col gap-3 items-start text-red-500">
        <div className="flex gap-4" onClick={leaveGroup}>
          <LogOut />
          <p>Leave</p>
        </div>
        {isAdmin && (
          <>
            <div className="flex gap-4" onClick={deleteGroup}>
              <Trash2 />
              <p>Delete and Leave</p>
            </div>

            <div className="flex gap-4" onClick={listAddingMember}>
              <User />
              <p>Add member</p>
            </div>
          </>
        )}
      </div>

      <div className="w-full h-px bg-gray-200 mt-3"></div>

      <div className="flex justify-around">
        <p
          className={`${selectedTab === "members" ? "font-bold" : ""}`}
          onClick={() => setSelectedTab("members")}
        >
          Members
        </p>
        <p
          className={`${selectedTab === "banned" ? "font-bold" : ""}`}
          onClick={listBanMember}
        >
          Banned Members
        </p>
      </div>

      <div className="w-full h-px bg-gray-200 mt-3"></div>

      <div>
        {selectedTab === "members" &&
          member !== null &&
          member.map((m) => {
            return (
              <div
                key={m.uid}
                className="flex justify-between mt-3 group relative"
              >
                <div className="flex gap-4">
                  {m.avatar ? (
                    <img
                      src={m.avatar}
                      alt={m.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    m.name && (
                      <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
                        <span className="text-xl font-semibold text-white">
                          {m.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )
                  )}

                  <p className="flex items-center">{m.name}</p>
                </div>

                <div className="relative flex items-center gap-2">
                  {m.scope === "admin" ? (
                    <div className="w-20 h-10 px-4 py-2 rounded-2xl bg-blue-500 text-white flex items-center justify-center text-sm">
                      Admin
                    </div>
                  ) : (
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                      <Ellipsis
                        onClick={() =>
                          setOpenTab(openTab === m.uid ? null : m.uid)
                        }
                      />
                    </div>
                  )}

                  {openTab === m.uid && (
                    <div className="absolute right-0 top-12 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-10">
                      <button
                        className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors"
                        onClick={() => kickMember(m.uid)}
                      >
                        Kick
                      </button>
                      <button
                        className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors"
                        onClick={() => banMember(m)}
                      >
                        Ban
                      </button>
                      <button
                        className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors"
                        onClick={() => changeScope(m)}
                      >
                        Change Scope
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

        {selectedTab === "banned" &&
          (bannedMembers && bannedMembers.length > 0 ? (
            bannedMembers.map((m) => {
              return (
                <>
                  <div key={m.uid} className="flex justify-between mt-3">
                    <div className="flex">
                      <div className="flex gap-4">
                        {m.avatar ? (
                          <img
                            src={m.avatar}
                            alt={m.name}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
                            <span className="text-xl font-semibold text-white">
                              {m.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}

                        <p>{m.name}</p>
                      </div>
                      <MoreVertical
                        onClick={() =>
                          setShowTab(showTab === m.uid ? null : m.uid)
                        }
                      />
                    </div>
                  </div>
                  {showTab === m.uid && (
                    <div
                      className="bg-amber-100 w-20 h-20"
                      onClick={() => unBanMember(m.uid)}
                    >
                      Unban
                    </div>
                  )}
                </>
              );
            })
          ) : (
            <div className="text-center text-black mt-10">
              No banned members yet.
            </div>
          ))}
      </div>

      {addMem && selectedTab === "members" && (
        <>
          <div className="relative">
            <div className="flex-1 overflow-y-auto mt-2">
              {users.map((user) => {
                const checked = selectUser.includes(user.uid);
                return (
                  <div className="flex justify-between pr-5" key={user.uid}>
                    <div
                      className="flex items-center px-4 py-3 cursor-pointer hover:bg-gray-100 transition-all duration-200"
                      onClick={() => toggleUserSelection(user)}
                    >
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

                        <span
                          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                            user.status === "online"
                              ? "bg-green-500"
                              : "bg-gray-400"
                          }`}
                        ></span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <p className="text-gray-900 font-medium truncate">
                            {user.name}
                          </p>
                        </div>
                      </div>
                    </div>

                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleUserSelection(user)}
                    />
                  </div>
                );
              })}

              {users.length === 0 && (
                <div className="text-center text-gray-400 mt-10">
                  No users found
                </div>
              )}
            </div>

            <button
              className={`sticky bottom-4 w-[85%] m-auto h-10 rounded-2xl bg-blue-400 text-black px-20 py-2 ${
                selectUser.length === 0
                  ? "cursor-not-allowed"
                  : "cursor-pointer"
              }`}
              onClick={selectUser.length === 0 ? null : addMember}
            >
              Add Members
            </button>
          </div>
        </>
      )}

      {/* Change Scope Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-96 p-6 shadow-2xl">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-purple-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
              </div>
            </div>

            <h2 className="text-2xl font-semibold text-center text-gray-900 mb-2">
              Change Scope
            </h2>

            <p className="text-center text-gray-600 text-sm mb-6">
              You can change scope for the group member to manage group
              permissions and responsibilities.
            </p>

            <div className="space-y-3 mb-6">
              <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <span className="text-gray-900 font-medium">Moderator</span>
                <input
                  type="radio"
                  name="scope"
                  value="moderator"
                  checked={selectedScope === "moderator"}
                  onChange={(e) => setSelectedScope(e.target.value)}
                  className="w-5 h-5 text-purple-600 focus:ring-purple-500"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <span className="text-gray-900 font-medium">Participant</span>
                <input
                  type="radio"
                  name="scope"
                  value="participant"
                  checked={selectedScope === "participant"}
                  onChange={(e) => setSelectedScope(e.target.value)}
                  className="w-5 h-5 text-purple-600 focus:ring-purple-500"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <span className="text-gray-900 font-medium">Admin</span>
                <input
                  type="radio"
                  name="scope"
                  value="admin"
                  checked={selectedScope === "admin"}
                  onChange={(e) => setSelectedScope(e.target.value)}
                  className="w-5 h-5 text-purple-600 focus:ring-purple-500"
                />
              </label>
            </div>

            <div className="flex gap-3">
              <button
                onClick={closeModal}
                className="flex-1 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleScopeChange}
                disabled={!selectedScope}
                className={`flex-1 px-6 py-3 rounded-lg font-medium transition-colors ${
                  selectedScope
                    ? "bg-gray-300 text-gray-800 hover:bg-gray-400"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupDetails;

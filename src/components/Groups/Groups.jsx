import { CometChat } from "@cometchat/chat-sdk-javascript";
import { Search, Users, X } from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { UserContext } from "../../context/UserContext";

const Groups = () => {
  const { setSelectedGroup, setSelectedUser } = useContext(UserContext);
  const [search, setSearch] = useState("");
  const [openMenu, setOpenMenu] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [group, setGroup] = useState([]);

  // Search Group by name
  useEffect(() => {
    let limit = 30;
    let groupsRequest = new CometChat.GroupsRequestBuilder()
      .setLimit(limit)
      .setSearchKeyword(search)
      .build();

    groupsRequest.fetchNext().then(
      (groupList) => {
        setGroup(groupList);
      },
      (error) => {
        console.log("Groups list fetching failed with error", error);
      }
    );
  }, [search]);

  useEffect(() => {
    fetchGroup();
  }, []);

  // Fetch Group List
  const fetchGroup = () => {
    let limit = 30;
    let groupsRequest = new CometChat.GroupsRequestBuilder()
      .setLimit(limit)
      .build();

    groupsRequest.fetchNext().then(
      (groupList) => {
        setGroup(groupList);
      },
      (error) => {
        console.log("Groups list fetching failed with error", error);
      }
    );
  };

  // Create Group
  const handleCreateGroup = () => {
    if (!groupName.trim()) return;

    const GUID = `group_${Date.now()}`;
    const groupType = CometChat.GROUP_TYPE.PUBLIC;

    const newGroup = new CometChat.Group(GUID, groupName, groupType);

    CometChat.createGroup(newGroup).then(
      (createdGroup) => {
        console.log("Group created successfully:", createdGroup);
        setGroup([createdGroup, ...group]);
        setOpenMenu(false);
        setGroupName("");
        setSelectedGroup(null);
        setSelectedUser(null);
      },
      (error) => {
        console.log("Group creation failed with error:", error);
      }
    );
  };

  // Select Group
  const handleClick = (group) => {
    setSelectedGroup(group);
    setSelectedUser(null);
  };

  const getUserName = (msg) => {
    // Prefer actionOn
    if (msg.actionOn?.name) return msg.actionOn.name;
    if (msg.actionOn?.user?.name) return msg.actionOn.user.name;

    // Next try actionBy
    if (msg.actionBy?.name) return msg.actionBy.name;
    if (msg.actionBy?.user?.name) return msg.actionBy.user.name;

    // For self actions (join / leave)
    if (msg.sender?.name) return msg.sender.name;

    return "a member";
  };

  return (
    <div className="h-screen bg-white flex flex-col border-r border-gray-300">
      <div className="px-4 py-3 flex justify-between">
        <h2 className="text-xl font-semibold text-gray-800">Groups</h2>
        <Users
          onClick={() => setOpenMenu(!openMenu)}
          className="cursor-pointer"
        />
      </div>

      {/* Modal */}
      {openMenu && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-96 p-6 relative">
            <button
              onClick={() => setOpenMenu(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>

            <h2 className="text-2xl font-bold text-center mb-6">New Group</h2>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Type
              </label>
              <div className="flex gap-3">
                <button className="flex-1 py-2 px-4 rounded-lg bg-indigo-50 text-indigo-600 font-medium border-2 border-indigo-600">
                  Public
                </button>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name
              </label>
              <input
                type="text"
                placeholder="Enter the group name"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <button
              onClick={handleCreateGroup}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition-colors duration-200"
            >
              Create Group
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center bg-gray-100 mx-3 mt-3 rounded-full px-4 py-2 shadow-sm">
        <Search className="text-gray-400 w-5 h-5 mr-2" />
        <input
          type="text"
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent w-full text-gray-700 placeholder-gray-400 focus:outline-none"
        />
      </div>

      <div className="w-full h-px bg-gray-200 mt-3"></div>

      <div className="flex-1 overflow-y-auto">
        {group.map((group) => {
          const groupName = group.name;
          const avatar = group.icon;
          const memberCount = group.membersCount;
          return (
            <div
              key={group.guid}
              onClick={() => handleClick(group)}
              className="flex items-center justify-between p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 transition-all duration-200"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div>
                  {avatar ? (
                    <img
                      src={avatar}
                      alt={groupName}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
                      <span className="text-xl font-semibold text-white">
                        {groupName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="font-semibold text-gray-900 truncate">
                    {groupName}
                  </div>
                  <div className="text-sm text-gray-500 truncate">
                    {memberCount} Members
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Groups;

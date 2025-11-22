import React, { useContext } from "react";
import { UserContext } from "../../context/UserContext";
import { CometChat } from "@cometchat/chat-sdk-javascript";

const JoinGroupPopup = ({ onClose }) => {
  const {selectedGroup, fetchGroup} = useContext(UserContext)

  const joinGroup = () => {
    if (!selectedGroup) return

    var GUID = selectedGroup.guid;
    var password = "";
    var groupType = CometChat.GROUP_TYPE.PUBLIC;

    CometChat.joinGroup(GUID, groupType, password).then(
      (group) => {
        console.log("Group joined successfully:", group);
        fetchGroup()
      },
      (error) => {
        console.log("Group joining failed with exception:", error);
      }
    );
  };

  return (
    <div className="fixed inset-0 flex justify-center items-center bg-[url('src/assets/background.png')] bg-opacity-50 backdrop-blur-md z-50">
      <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4 transform transition-all">
        <div className="flex flex-col items-center text-center">
          <div className="bg-blue-100 rounded-full p-4 mb-4">
            <svg
              className="w-12 h-12 text-blue-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"
              />
            </svg>
          </div>

          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            You need to join the group!
          </h2>

          <p className="text-gray-600 mb-6">
            To chat in this group, please join it first.
          </p>

          <div className="flex flex-col w-full gap-3">
            <button
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg transition-colors duration-200"
              onClick={() => {
                joinGroup();
                onClose();
              }}
            >
              Join Group
            </button>
            <button
              className="w-full text-gray-500 hover:text-gray-700 font-medium py-2 transition-colors duration-200"
              onClick={() => onClose()}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default JoinGroupPopup;

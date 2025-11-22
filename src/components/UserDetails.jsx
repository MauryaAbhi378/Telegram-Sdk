import { Ban, Trash2 } from "lucide-react";
import { CometChat } from "@cometchat/chat-sdk-javascript";

const UserDetails = ({ selectedUser }) => {
  const banUser = (userId) => {
    var usersList = [userId];

    CometChat.blockUsers(usersList).then(
      (list) => {
        console.log("users list blocked", { list });
      },
      (error) => {
        console.log("Blocking user fails with error", error);
      }
    );
  };

  return (
    <div className="flex flex-col w-[35%] overflow-y-auto">
      <div className="flex justify-between">
        <h1>User Details</h1>
        <h1>X</h1>
      </div>

      <div className="w-full h-px bg-gray-200 mt-3"></div>

      <div className="flex flex-col justify-between items-center">
        {selectedUser.avatar ? (
          <img
            src={selectedUser.avatar}
            alt={selectedUser.name}
            className="w-12 h-12 rounded-full object-cover"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
            <span className="text-xl font-semibold text-white">
              {selectedUser.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        <p>{selectedUser.name}</p>
      </div>

      <div className="w-full h-px bg-gray-200 mt-3"></div>

      <div className="flex flex-col gap-3 items-start text-red-500">
        <>
          <div className="flex gap-4" onClick={() => banUser(selectedUser.uid)}>
            <Ban />
            <p>Block</p>
          </div>

          <div className="flex gap-4">
            <Trash2 />
            <p>Delete Chat</p>
          </div>
        </>
      </div>
    </div>
  );
};

export default UserDetails;

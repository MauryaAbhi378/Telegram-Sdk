import { MessageCircle, Phone, Users, User } from "lucide-react";
import Chats from "./Chats";
import Calls from "./Calls";
import Groups from "./Groups/Groups";
import UserList from "./UserList";

const Sidebar = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: "chats", icon: MessageCircle, label: "Chats" },
    { id: "calls", icon: Phone, label: "Calls" },
    { id: "users", icon: User, label: "Users" },
    { id: "groups", icon: Users, label: "Groups" },
  ];

  const renderTab = () => {
    switch (activeTab) {
      case "chats":
        return <Chats />;
      case "calls":
        return <Calls />;
      case "users":
        return <UserList />;
      case "groups":
        return <Groups />;
      default:
        return <Chats />;
    }
  };

  return (
    <>
      <div className="h-screen w-[35%]">
        <div>{renderTab()}</div>
        <div className="border-t flex justify-around py-3 bg-white sticky bottom-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center text-sm ${
                activeTab === tab.id ? "text-indigo-600" : "text-gray-500"
              } cursor-pointer`}
            >
              <tab.icon className="w-5 h-5 mb-1" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
};

export default Sidebar;

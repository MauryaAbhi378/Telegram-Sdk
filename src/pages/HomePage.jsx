import { useState } from "react";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow/ChatWindow";
import CallWindow from "../components/CallWindow";
import CallOverlay from "../components/Call/CallOverlay";

const HomePage = () => {
  const [activeTab, setActiveTab] = useState("chats");

  return (
    <>
      <div className="flex ">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {activeTab === "calls" ? <CallWindow /> : <ChatWindow />}

        <CallOverlay/>
      </div>
    </>
  );
};

export default HomePage;

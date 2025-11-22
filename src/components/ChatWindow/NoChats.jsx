import { MessageSquareMore } from "lucide-react";
import React from "react";

const NoChats = () => {
  return (
    <div className="h-screen w-full bg-[url('/src/assets/background.png')] bg-cover bg-center">
      <div className="flex justify-center items-center w-full h-full">
        <div className="flex flex-col items-center justify-center bg-lime-200 text-gray-600 rounded-lg p-6 shadow-md w-80">
          <MessageSquareMore size={100} className="text-gray-500 mb-4" />
          <h2 className="text-lg font-semibold mb-2">
            Welcome to your Conversations
          </h2>
          <p className="text-center max-w-xs leading-relaxed text-gray-500">
            Select a chat from the list to start exploring your messages or
            begin a new conversation
          </p>
        </div>
      </div>
    </div>
  );
};

export default NoChats;

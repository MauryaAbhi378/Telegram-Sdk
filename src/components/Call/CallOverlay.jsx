import { useContext } from "react";
import { UserContext } from "../../context/UserContext";
import IncomingCall from "./IncomingCall";
import OutgoingCall from "./OutgoingCall";
import ActiveCall from "./ActiveCall";

const CallOverlay = () => {
  const { incomingCall, outgoingCall, activeCall } = useContext(UserContext);

  return (
    <>
      {incomingCall && <IncomingCall call={incomingCall} />}
      {outgoingCall && <OutgoingCall call={outgoingCall} />}
      {activeCall && <ActiveCall call={activeCall} />}
    </>
  );
};

export default CallOverlay;

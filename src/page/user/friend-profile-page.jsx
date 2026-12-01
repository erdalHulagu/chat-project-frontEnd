
import React from "react";
import { useParams } from "react-router-dom";
import FriendProfile from "../../component/user/friends/friend-profile";

const FriendProfilePage = () => {
  const { friendId } = useParams();

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-1 overflow-hidden">
      <FriendProfile friendId={friendId} />
    </div>
  );
};

export default FriendProfilePage;

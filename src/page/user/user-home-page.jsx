
import React from "react";
import UserHome from "../../component/user/user-home/user-home";

const UserHomePage = () => {
    return (
        <div className="relative flex h-full min-h-0 w-full min-w-0 flex-1 overflow-hidden">
            <div className="absolute inset-0 flex min-h-0 min-w-0 w-full overflow-hidden">
                <UserHome />
            </div>
        </div>
    );
};

export default UserHomePage;

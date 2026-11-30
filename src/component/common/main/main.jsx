
import React from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { BiSolidUser } from "react-icons/bi";
import { IoIosHome } from "react-icons/io";
import {
    FiLogOut,
    FiMessageCircle,
    FiUsers,
    FiCompass,
    FiActivity,
    FiSettings,
} from "react-icons/fi";

import { useAppDispatch } from "../../../redux/store/hooks";
import { logout } from "../../../redux/store/slices/user/auth/auth-slice";
import { encryptedLocalStorage } from "../../../helper/auth-token/encrypt-storage";
import { question } from "../../../helper/swal";

const Main = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useAppDispatch();

    const handleHome = () => navigate("/userHome");
    const handleProfile = () => navigate("/profile");

    const handleSignOut = async () => {
        try {
            const confirmed = await question();

            if (!confirmed) return;

            encryptedLocalStorage.removeItem("token");
            dispatch(logout());
            navigate("/login", { replace: true });
        } catch (err) {
            console.error("Logout failed:", err);
        }
    };

    const navigationItems = [
        {
            label: "Home",
            icon: IoIosHome,
            path: "/userHome",
        },
        {
            label: "Messages",
            icon: FiMessageCircle,
            path: "/userHome",
        },
        {
            label: "Discover",
            icon: FiCompass,
            path: "/discover-users",
        },
        {
            label: "Groups",
            icon: FiUsers,
            path: "/group",
        },
        {
            label: "Status",
            icon: FiActivity,
            path: "/status",
        },
        {
            label: "Profile",
            icon: BiSolidUser,
            path: "/profile",
        },
    ];

    const isActive = (path) => {
        if (path === "/userHome") {
            return location.pathname === "/userHome";
        }

        return location.pathname === path;
    };

    return (
        <div className="flex h-dvh w-full min-w-0 flex-col overflow-hidden bg-background text-text">

            {/* MAIN APPLICATION LAYOUT */}
            <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">

                {/* LEFT SIDEBAR */}
                <aside className="z-30 flex w-[68px] shrink-0 flex-col items-center border-r border-border bg-surface py-4 sm:w-[76px]">

                    {/* BRAND */}
                    <button
                        type="button"
                        onClick={handleHome}
                        title="Furqan Worldwide"
                        aria-label="Furqan Worldwide home"
                        className="mb-8 flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary-soft transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        <img
                            src={require("../../../assets/img/logo.png")}
                            alt="Furqan logo"
                            className="h-full w-full object-cover"
                        />
                    </button>

                    {/* NAVIGATION */}
                    <nav
                        className="flex min-h-0 flex-1 flex-col items-center gap-3"
                        aria-label="Main navigation"
                    >
                        {navigationItems.map((item) => {
                            const Icon = item.icon;
                            const active = isActive(item.path);

                            return (
                                <button
                                    key={item.label}
                                    type="button"
                                    onClick={() => navigate(item.path)}
                                    title={item.label}
                                    aria-label={item.label}
                                    aria-current={active ? "page" : undefined}
                                    className={`group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                                        active
                                            ? "bg-primary text-white shadow-md shadow-primary/20"
                                            : "text-text-secondary hover:bg-primary-soft hover:text-primary"
                                    }`}
                                >
                                    <Icon size={20} />

                                    {active && (
                                        <span className="absolute -left-[13px] h-6 w-[3px] rounded-r-full bg-primary" />
                                    )}

                                    <span className="pointer-events-none absolute left-[58px] z-50 whitespace-nowrap rounded-lg bg-gray-900 px-3 py-2 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                                        {item.label}
                                    </span>
                                </button>
                            );
                        })}
                    </nav>

                    {/* BOTTOM ACTIONS */}
                    <div className="mt-4 flex shrink-0 flex-col items-center gap-3 border-t border-border pt-4">

                        <button
                            type="button"
                            title="Settings"
                            aria-label="Settings"
                            className="flex h-11 w-11 items-center justify-center rounded-xl text-text-secondary transition-colors hover:bg-primary-soft hover:text-primary"
                        >
                            <FiSettings size={20} />
                        </button>

                        <button
                            type="button"
                            onClick={handleSignOut}
                            title="Sign out"
                            aria-label="Sign out"
                            className="flex h-11 w-11 items-center justify-center rounded-xl text-danger transition-colors hover:bg-danger-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                        >
                            <FiLogOut size={20} />
                        </button>
                    </div>
                </aside>

                {/* PAGE CONTENT */}
                <main className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
                    <div className="flex h-full min-h-0 min-w-0 flex-1 overflow-hidden">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Main;

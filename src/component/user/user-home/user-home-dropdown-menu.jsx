import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
    FiUser,
    FiUsers,
    FiActivity,
    FiLogOut,
    FiSettings,
    FiChevronDown,
} from "react-icons/fi";

import { useAppDispatch } from "../../../redux/store/hooks";
import { logout } from "../../../redux/store/slices/user/auth/auth-slice";
import { encryptedLocalStorage } from "../../../helper/auth-token/encrypt-storage";
import { question } from "../../../helper/swal";

const UserHomeDropDownMenu = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useAppDispatch();

    const [isOpen, setIsOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    const handleNavigate = (path) => {
        setIsOpen(false);
        navigate(path);
    };

    const handleLogout = async () => {
        if (isLoggingOut) return;

        setIsOpen(false);

        try {
            const confirmed = await question();

            if (!confirmed) return;

            setIsLoggingOut(true);
            encryptedLocalStorage.removeItem("token");
            dispatch(logout());

            navigate("/login", { replace: true });
        } catch (err) {
            console.error("Logout failed:", err);
            setIsLoggingOut(false);
        }
    };

    const menuItems = [
        {
            label: "Profil",
            description: "Profilini görüntüle",
            icon: FiUser,
            path: "/profile",
        },
        {
            label: "Gruplar",
            description: "Topluluklarını görüntüle",
            icon: FiUsers,
            path: "/group",
        },
        {
            label: "Durum",
            description: "Durum paylaşımları",
            icon: FiActivity,
            path: "/status",
        },
    ];

    return (
        <div className="relative z-50">
            {/* MENU BUTTON */}
            <button
                type="button"
                onClick={() => setIsOpen((previous) => !previous)}
                aria-label="Hesap menüsünü aç"
                aria-expanded={isOpen}
                aria-haspopup="true"
                aria-controls="user-account-menu"
                className={`
                    flex h-10 items-center gap-2 rounded-xl border px-3
                    transition-all duration-200
                    focus-visible:outline-none focus-visible:ring-2
                    focus-visible:ring-primary/30
                    ${
                        isOpen
                            ? "border-primary/20 bg-primary-soft text-primary-dark"
                            : "border-border bg-surface text-text-secondary hover:border-primary/20 hover:bg-primary-soft hover:text-primary-dark"
                    }
                `}
            >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <FiUser size={17} />
                </span>

                <span className="hidden text-sm font-semibold sm:inline">
                    Hesap
                </span>

                <FiChevronDown
                    size={16}
                    className={`transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                    }`}
                />
            </button>

            {isOpen && (
                <>
                    {/* OUTSIDE CLICK */}
                    <button
                        type="button"
                        aria-label="Menüyü kapat"
                        onClick={() => setIsOpen(false)}
                        className="fixed inset-0 z-40 cursor-default"
                    />

                    {/* DROPDOWN MENU */}
                    <div
                        id="user-account-menu"
                        role="menu"
                        className="absolute right-0 top-[calc(100%+10px)] z-50 w-[min(290px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl shadow-slate-900/15"
                    >
                        {/* MENU HEADER */}
                        <div className="relative overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-primary-light px-5 py-5">
                            <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full border-[18px] border-white/5" />
                            <div className="absolute -bottom-12 right-16 h-24 w-24 rounded-full bg-white/5" />

                            <div className="relative flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white shadow-sm">
                                    <FiSettings size={23} />
                                </div>

                                <div>
                                    <p className="text-sm font-bold text-white">
                                        Hesap ayarları
                                    </p>
                                    <p className="mt-1 text-xs text-white/70">
                                        Hesabını yönet
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* MENU ITEMS */}
                        <div className="space-y-1 p-2.5">
                            <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-text-muted">
                                Kişisel
                            </p>

                            {menuItems.map((item) => {
                                const Icon = item.icon;

                                const isActive =
                                    location.pathname === item.path ||
                                    location.pathname.startsWith(`${item.path}/`);

                                return (
                                    <button
                                        key={item.path}
                                        type="button"
                                        role="menuitem"
                                        onClick={() => handleNavigate(item.path)}
                                        className={`
                                            group flex w-full items-center gap-3
                                            rounded-xl px-3 py-3 text-left
                                            transition-all duration-200
                                            ${
                                                isActive
                                                    ? "bg-primary-soft text-primary-dark"
                                                    : "text-text-secondary hover:bg-background hover:text-primary-dark"
                                            }
                                        `}
                                    >
                                        <span
                                            className={`
                                                flex h-10 w-10 shrink-0
                                                items-center justify-center
                                                rounded-xl transition-colors
                                                ${
                                                    isActive
                                                        ? "bg-primary text-white"
                                                        : "bg-background text-text-secondary group-hover:bg-primary group-hover:text-white"
                                                }
                                            `}
                                        >
                                            <Icon size={19} />
                                        </span>

                                        <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-semibold">
                                                {item.label}
                                            </span>

                                            <span className="mt-0.5 block text-xs text-text-muted">
                                                {item.description}
                                            </span>
                                        </span>

                                        {isActive && (
                                            <span className="h-2 w-2 rounded-full bg-primary" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {/* LOGOUT */}
                        <div className="border-t border-border bg-background/60 p-2.5">
                            <button
                                type="button"
                                role="menuitem"
                                onClick={handleLogout}
                                disabled={isLoggingOut}
                                className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-danger transition-colors hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-danger/10 transition-colors group-hover:bg-danger group-hover:text-white">
                                    <FiLogOut size={19} />
                                </span>

                                <span>
                                    <span className="block text-sm font-semibold">
                                        {isLoggingOut
                                            ? "Çıkış yapılıyor..."
                                            : "Çıkış yap"}
                                    </span>

                                    <span className="mt-0.5 block text-xs opacity-70">
                                        Hesabından güvenli şekilde çık
                                    </span>
                                </span>
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default UserHomeDropDownMenu;
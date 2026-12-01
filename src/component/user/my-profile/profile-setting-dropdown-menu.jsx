
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FiSettings,
  FiUser,
  FiHome,
  FiLogOut,
  FiChevronRight,
} from "react-icons/fi";

import { useAppDispatch } from "../../../redux/store/hooks";
import { logout } from "../../../redux/store/slices/user/auth/auth-slice";
import { encryptedLocalStorage } from "../../../helper/auth-token/encrypt-storage";

const ProfileSettingDropdownMenu = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleNavigate = (path) => {
    setIsOpen(false);
    navigate(path);
  };

  const handleLogout = () => {
    setIsOpen(false);
    encryptedLocalStorage.removeItem("token");
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  const menuItemClass =
    "flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs font-medium text-text-secondary transition-colors hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30";

  return (
    <div ref={menuRef} className="relative z-50 shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label="Profil ayarlarını aç"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        title="Profil ayarları"
        className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
          isOpen
            ? "border-primary/30 bg-primary text-white shadow-sm shadow-primary/20"
            : "border-border bg-background text-text-secondary hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
        }`}
      >
        <FiSettings
          size={16}
          className={`transition-transform duration-300 ${
            isOpen ? "rotate-90" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="Profil ayarları"
          className="absolute right-0 top-full mt-2 w-56 max-w-[calc(100vw-24px)] overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-xl shadow-slate-900/15"
        >
          <div className="px-2.5 pb-1.5 pt-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
              Hesap yönetimi
            </p>
          </div>

          <div className="space-y-0.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => handleNavigate("/updateProfile")}
              className={menuItemClass}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <FiUser size={15} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-text">
                  Profili düzenle
                </span>
                <span className="mt-0.5 block text-[11px] text-text-muted">
                  Kişisel bilgilerini güncelle
                </span>
              </span>

              <FiChevronRight size={14} className="shrink-0 text-text-muted" />
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => handleNavigate("/")}
              className={menuItemClass}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <FiHome size={15} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-text">
                  Ana sayfa
                </span>
                <span className="mt-0.5 block text-[11px] text-text-muted">
                  Ana sayfaya geri dön
                </span>
              </span>

              <FiChevronRight size={14} className="shrink-0 text-text-muted" />
            </button>
          </div>

          <div className="my-1.5 border-t border-border" />

          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs font-semibold text-danger transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/30"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-danger">
              <FiLogOut size={15} />
            </span>

            <span>Çıkış yap</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfileSettingDropdownMenu;

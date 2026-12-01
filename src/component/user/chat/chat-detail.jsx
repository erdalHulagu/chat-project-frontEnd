
import React, { useEffect, useState } from "react";

import { HiUserGroup } from "react-icons/hi";
import { HiPhone, HiUsers } from "react-icons/hi2";
import { HiOutlineUserCircle } from "react-icons/hi2";

import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import { setFriendProfile } from "../../../redux/store/slices/friend/friendsProfileSlices";
import { getImageById } from "../../../api/service/image-service";

const DEFAULT_IMAGE = require("../../../assets/img/user.webp");

const ChatDetail = ({
    selectedUser,
    selectedChat,
    currentUserId,
}) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [imageUrl, setImageUrl] = useState(DEFAULT_IMAGE);

    const users = Array.isArray(selectedChat?.users)
        ? selectedChat.users
        : [];

    const otherUsers = users.filter(
        (item) => String(item.id) !== String(currentUserId)
    );

    const isGroup = Boolean(selectedChat?.isGroup);

    const otherUser = isGroup
        ? otherUsers[0] || {}
        : selectedUser || otherUsers[0] || {};

    const displayName = isGroup
        ? selectedChat?.chatName || "Grup sohbeti"
        : `${otherUser.firstName || ""} ${otherUser.lastName || ""}`.trim()
            || "Kullanıcı";

    const phone = otherUser.phone || "Telefon numarası bulunamadı";

    const profileImage = isGroup
        ? selectedChat?.chatProfileImage
        : (
            otherUser.profileImage ||
            otherUser.imageUrl ||
            otherUser.profilePicture
        );

    const handleOpenProfile = () => {
        if (isGroup || !otherUser?.id) return;

        dispatch(
            setFriendProfile({
                id: otherUser.id,
                name: otherUser.firstName || "",
                lastname: otherUser.lastName || "",
                email: otherUser.email || "",
                phone: otherUser.phone || "",
                image: profileImage || null,
            })
        );

        navigate("/friendProfile");
    };

    useEffect(() => {
        let objectUrl;
        let cancelled = false;

        const loadProfileImage = async () => {
            if (!profileImage) {
                setImageUrl(DEFAULT_IMAGE);
                return;
            }

            if (
                typeof profileImage === "string" &&
                (
                    profileImage.startsWith("http://") ||
                    profileImage.startsWith("https://") ||
                    profileImage.startsWith("data:") ||
                    profileImage.startsWith("blob:")
                )
            ) {
                setImageUrl(profileImage);
                return;
            }

            try {
                const response = await getImageById(profileImage);

                if (cancelled) return;

                const blob = new Blob([response.data], {
                    type:
                        response.headers?.["content-type"] ||
                        "image/jpeg",
                });

                objectUrl = URL.createObjectURL(blob);
                setImageUrl(objectUrl);
            } catch (error) {
                if (cancelled) return;

                console.error(
                    "Profil fotoğrafı yüklenemedi:",
                    error
                );

                setImageUrl(DEFAULT_IMAGE);
            }
        };

        loadProfileImage();

        return () => {
            cancelled = true;

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [profileImage]);

    if (!selectedUser && !selectedChat) return null;

    return (
        <div className="flex w-full min-w-0 shrink-0 items-center justify-between gap-2 overflow-hidden rounded-xl border border-primary/10 bg-white px-2.5 py-2.5 shadow-sm sm:gap-3 sm:px-4 sm:py-3">

            {/* Profil fotoğrafı ve kullanıcı bilgileri */}
            <button
                type="button"
                onClick={handleOpenProfile}
                disabled={isGroup || !otherUser?.id}
                aria-label={`${displayName} profilini görüntüle`}
                className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-lg text-left sm:gap-3 ${
                    !isGroup && otherUser?.id
                        ? "cursor-pointer transition hover:bg-primary-soft/40"
                        : "cursor-default"
                }`}
            >
                <div className="relative shrink-0">
                    <img
                        src={imageUrl}
                        alt={`${displayName} profil fotoğrafı`}
                        className="h-11 w-11 rounded-full border-2 border-white object-cover shadow-md ring-2 ring-primary-soft sm:h-14 sm:w-14"
                        onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = DEFAULT_IMAGE;
                        }}
                    />

                    {isGroup ? (
                        <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-primary text-white shadow">
                            <HiUserGroup size={13} />
                        </span>
                    ) : (
                        <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-primary-soft text-primary">
                            <HiOutlineUserCircle size={13} />
                        </span>
                    )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p
                        title={displayName}
                        className="truncate text-sm font-bold text-text sm:text-base"
                    >
                        {displayName}
                    </p>

                    <div className="flex min-w-0 items-center gap-1.5 text-xs text-text-secondary">
                        {isGroup ? (
                            <>
                                <HiUsers className="shrink-0 text-primary" />
                                <span className="truncate">
                                    {users.length} katılımcı
                                </span>
                            </>
                        ) : (
                            <>
                                <HiPhone className="shrink-0 text-primary" />
                                <span className="truncate" title={phone}>
                                    {phone}
                                </span>
                            </>
                        )}
                    </div>
                </div>
            </button>

            {/* Sohbet türü */}
            <div className="hidden shrink-0 sm:block">
                <span className="flex items-center gap-1.5 rounded-full border border-primary/10 bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary-dark">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    {isGroup ? "Grup sohbeti" : "Bireysel sohbet"}
                </span>
            </div>
        </div>
    );
};

export default ChatDetail;

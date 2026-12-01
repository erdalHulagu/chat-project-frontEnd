
import React, { useEffect, useState } from "react";
import { HiUserGroup } from "react-icons/hi";
import { FiChevronRight } from "react-icons/fi";
import { getImageById } from "../../../api/service/image-service";

const DEFAULT_IMAGE = require("../../../assets/img/user.webp");

const ChatCard = ({
    item,
    onClick,
    active = false,
    currentUserId,
}) => {
    const users = Array.isArray(item?.users) ? item.users : [];

    const otherUsers = users.filter(
        (user) => String(user.id) !== String(currentUserId)
    );

    const isGroup = Boolean(item?.isGroup);
    const otherUser = otherUsers[0] || users[0] || {};

    const displayName = isGroup
        ? item?.chatName || "Grup sohbeti"
        : `${otherUser.firstName || ""} ${otherUser.lastName || ""}`.trim()
            || "Kullanıcı";

    const imageId = isGroup
        ? item?.chatProfileImage
        : (
            otherUser.profileImage ||
            otherUser.imageUrl ||
            otherUser.profilePicture
        );

    const [imageUrl, setImageUrl] = useState(DEFAULT_IMAGE);

    useEffect(() => {
        let objectUrl;
        let cancelled = false;

        const loadImage = async () => {
            setImageUrl(DEFAULT_IMAGE);

            if (!imageId) return;

            if (
                typeof imageId === "string" &&
                /^(https?:\/\/|data:|blob:)/.test(imageId)
            ) {
                setImageUrl(imageId);
                return;
            }

            try {
                const response = await getImageById(imageId);

                if (cancelled) return;

                const blob = new Blob([response.data], {
                    type:
                        response.headers?.["content-type"] ||
                        "image/jpeg",
                });

                objectUrl = URL.createObjectURL(blob);
                setImageUrl(objectUrl);
            } catch (error) {
                if (!cancelled) {
                    console.error(
                        "Sohbet fotoğrafı yüklenemedi:",
                        error
                    );
                    setImageUrl(DEFAULT_IMAGE);
                }
            }
        };

        loadImage();

        return () => {
            cancelled = true;

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [imageId]);

    const messages = Array.isArray(item?.messages)
        ? item.messages
        : [];

    const lastMessage = messages.length
        ? messages[messages.length - 1]
        : null;

    const preview = lastMessage?.content
        ? String(lastMessage.content)
        : "Henüz mesaj yok";

    if (!item) return null;

    return (
        <button
            type="button"
            onClick={() => onClick?.(item)}
            aria-pressed={active}
            className={`
                group relative flex w-full min-w-0 shrink-0
                items-center gap-3 overflow-hidden
                rounded-2xl border p-3 text-left
                transition-all duration-200 ease-out
                focus:outline-none focus-visible:ring-2
                focus-visible:ring-primary focus-visible:ring-offset-2
                ${
                    active
                        ? "border-primary/20 bg-primary-soft shadow-sm"
                        : "border-transparent bg-surface hover:border-border hover:bg-background hover:shadow-sm"
                }
            `}
        >
            {/* Aktif sohbet göstergesi */}
            {active && (
                <span className="absolute bottom-3 left-0 top-3 w-1 rounded-r-full bg-primary" />
            )}

            {/* Profil fotoğrafı */}
            <div className="relative shrink-0">
                <div className={`rounded-full p-[2px] ${
                    active
                        ? "bg-primary/30"
                        : "bg-border/70 group-hover:bg-primary/20"
                }`}>
                    <img
                        src={imageUrl}
                        alt={`${displayName} profil fotoğrafı`}
                        loading="lazy"
                        className="h-12 w-12 rounded-full border-2 border-surface bg-background object-cover sm:h-14 sm:w-14"
                        onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = DEFAULT_IMAGE;
                        }}
                    />
                </div>

                {isGroup && (
                    <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-[3px] border-surface bg-primary text-white shadow-sm">
                        <HiUserGroup size={12} />
                    </span>
                )}
            </div>

            {/* Sohbet bilgileri */}
            <div className="flex min-w-0 flex-1 flex-col gap-1 overflow-hidden">
                <div className="flex min-w-0 items-center justify-between gap-2">
                    <p
                        title={displayName}
                        className={`truncate text-sm font-bold tracking-tight ${
                            active ? "text-primary-dark" : "text-text"
                        }`}
                    >
                        {displayName}
                    </p>

                    {isGroup && (
                        <span className="flex shrink-0 items-center gap-1 rounded-full border border-primary/10 bg-primary-soft px-2 py-1 text-[10px] font-semibold text-primary">
                            <HiUserGroup size={11} />
                            Grup
                        </span>
                    )}
                </div>

                <p className="truncate text-[11px] font-medium text-text-muted">
                    {isGroup
                        ? `${users.length} katılımcı`
                        : otherUser.phone || "Bireysel sohbet"}
                </p>

                <p
                    title={preview}
                    className={`truncate text-xs leading-5 ${
                        active
                            ? "font-semibold text-primary"
                            : "text-text-secondary"
                    }`}
                >
                    {preview}
                </p>
            </div>

            {/* Sağ ok */}
            <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
                active
                    ? "bg-primary/10 text-primary"
                    : "text-text-muted group-hover:translate-x-0.5 group-hover:bg-primary/10 group-hover:text-primary"
            }`}>
                <FiChevronRight size={16} />
            </div>
        </button>
    );
};

export default ChatCard;

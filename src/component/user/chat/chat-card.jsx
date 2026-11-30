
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
        : `${otherUser.firstName || ""} ${otherUser.lastName || ""}`.trim() || "Kullanıcı";

    const imageId = isGroup
        ? item?.chatProfileImage
        : otherUser.profileImage;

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
                    type: response.headers?.["content-type"] || "image/jpeg",
                });

                objectUrl = URL.createObjectURL(blob);
                setImageUrl(objectUrl);
            } catch (error) {
                if (!cancelled) {
                    console.error("Sohbet fotoğrafı yüklenemedi:", error);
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

    const preview = lastMessage?.content || "Henüz mesaj yok";

    if (!item) return null;

    return (
        <button
            type="button"
            onClick={() => onClick?.(item)}
            className={`
                group relative flex w-full min-w-0 items-center gap-3
                rounded-xl border px-3 py-3 text-left
                transition-all duration-200
                ${
                    active
                        ? "border-primary/20 bg-primary-soft shadow-sm"
                        : "border-transparent bg-surface hover:border-border hover:bg-background"
                }
            `}
        >
            {active && (
                <span className="absolute bottom-3 left-0 top-3 w-1 rounded-r-full bg-primary" />
            )}

            <div className="relative shrink-0">
                <img
                    src={imageUrl}
                    alt={`${displayName} profil fotoğrafı`}
                    className="h-12 w-12 rounded-full border-2 border-surface bg-background object-cover ring-1 ring-border sm:h-14 sm:w-14"
                    onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = DEFAULT_IMAGE;
                    }}
                />

                {isGroup && (
                    <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-surface bg-primary text-white">
                        <HiUserGroup size={11} />
                    </span>
                )}
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center justify-between gap-2">
                    <p
                        className={`truncate text-sm font-semibold ${
                            active ? "text-primary-dark" : "text-text"
                        }`}
                    >
                        {displayName}
                    </p>

                    {isGroup && (
                        <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-semibold text-primary">
                            Grup
                        </span>
                    )}
                </div>

                <p className="mt-1 truncate text-xs text-text-muted">
                    {isGroup
                        ? `${users.length} katılımcı`
                        : otherUser.phone || "Bireysel sohbet"}
                </p>

                <p
                    className={`mt-1 truncate text-xs ${
                        active
                            ? "font-medium text-primary"
                            : "text-text-secondary"
                    }`}
                >
                    {preview}
                </p>
            </div>

            <FiChevronRight
                size={16}
                className={`shrink-0 transition ${
                    active
                        ? "text-primary"
                        : "text-text-muted opacity-0 group-hover:translate-x-0.5 group-hover:opacity-100"
                }`}
            />
        </button>
    );
};

export default ChatCard;


import React from "react";
import { FiUsers, FiCheck } from "react-icons/fi";

import defaultImage from "../../../../../assets/img/user.webp";

const ExistingGroupCard = ({
  group = {},
  selected = false,
  onSelect,
}) => {
  const groupName =
    group.chatName ||
    group.groupName ||
    group.name ||
    "İsimsiz grup";

  const memberCount =
    group.users?.length ??
    group.members?.length ??
    group.memberCount ??
    group.membersCount ??
    0;

  const groupImage =
    group.image ||
    group.imageUrl ||
    group.photo ||
    defaultImage;

  const handleSelect = () => {
    onSelect?.(group);
  };

  return (
    <button
      type="button"
      onClick={handleSelect}
      aria-pressed={selected}
      className={`flex w-full min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200
        ${
          selected
            ? "border-primary bg-primary-soft shadow-sm"
            : "border-border bg-background hover:border-primary/40 hover:bg-primary-soft/50"
        }`}
    >
      {/* Checkbox */}
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors
          ${
            selected
              ? "border-primary bg-primary text-white"
              : "border-border bg-background"
          }`}
      >
        {selected && <FiCheck size={14} />}
      </span>

      {/* Grup fotoğrafı */}
      <img
        src={groupImage}
        alt={groupName}
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = defaultImage;
        }}
        className="h-14 w-14 shrink-0 rounded-full border border-border bg-background object-cover"
      />

      {/* Grup bilgileri */}
      <span className="flex min-w-0 flex-1 flex-col justify-center gap-1">
        <span className="truncate text-sm font-semibold text-text">
          {groupName}
        </span>

        <span className="flex items-center gap-1 text-xs text-text-secondary">
          <FiUsers size={13} />
          {memberCount} üye
        </span>
      </span>

      {/* Seçim durumu */}
      {selected && (
        <span className="shrink-0 text-xs font-semibold text-primary">
          Seçildi
        </span>
      )}
    </button>
  );
};

export default ExistingGroupCard;

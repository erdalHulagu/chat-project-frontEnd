import React, {
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
} from "react";

import { useNavigate, useSearchParams } from "react-router-dom";

import CallRoom from "../call/call-room";
import MessageCard from "../chat/message-card";
import ChatCard from "../chat/chat-card";
import ChatDetail from "../chat/chat-detail";
import UserHomeDropDownMenu from "./user-home-dropdown-menu";

import { inviteGroupCall } from "../../../api/service/livekit-service";
import {
  connectWebSocket,
  disconnectWebSocket,
} from "../../../api/service/websocket-service";

import { ImSearch } from "react-icons/im";
import { PiUserListFill } from "react-icons/pi";
import { FaMicrophoneAlt } from "react-icons/fa";
import { RiEmojiStickerFill } from "react-icons/ri";
import { BsFillChatLeftDotsFill } from "react-icons/bs";
import { IoArrowBack, IoClose } from "react-icons/io5";

import {
  FiUserPlus,
  FiMessageCircle,
  FiUsers,
  FiSearch,
  FiSend,
  FiVideo,
} from "react-icons/fi";

import {
  useAppDispatch,
  useAppSelector,
} from "../../../redux/store/hooks";

import {
  getAllUsersChats,
} from "../../../redux/store/slices/chat/chat-thunks/get-all-users-chats";

import {
  singleUserChat,
} from "../../../redux/store/slices/chat/chat-thunks/single-user-chat";

import {
  searchUsers,
} from "../../../redux/store/slices/user/user/serachUser/user-search-action";

import {
  createSingleMessage,
  getAllMessage,
} from "../../../redux/store/slices/message/message-action";

import {
  clearMessages,
  createNewMessage,
} from "../../../redux/store/slices/message/message-slice";

import {
  clearSearchResults,
} from "../../../redux/store/slices/user/user/serachUser/user-search-slice";

const DEFAULT_IMAGE = require("../../../assets/img/user.webp");

const getLatestChatTime = (chat) => {
  const messages = Array.isArray(chat?.messages)
    ? chat.messages
    : [];

  const messageTimes = messages
    .map((message) => {
      const date =
        message?.createAt ||
        message?.createdAt ||
        message?.timestamp;

      return date ? new Date(date).getTime() : 0;
    })
    .filter((time) => Number.isFinite(time));

  if (messageTimes.length > 0) {
    return Math.max(...messageTimes);
  }

  const chatDate =
    chat?.lastMessageAt ||
    chat?.updatedAt ||
    chat?.createAt ||
    chat?.createdAt;

  return chatDate ? new Date(chatDate).getTime() || 0 : 0;
};

const UserHome = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const requestedChatId = searchParams.get("chatId");

  const autoOpenedChatIdRef = useRef(null);
  const activeChatIdRef = useRef(null);

  // Redux state
  const { isUserLogin, user } = useAppSelector(
    (state) => state.auth
  );

  const searchResults = useAppSelector(
    (state) => state.userSearch.searchResults
  );

  const searchLoading = useAppSelector(
    (state) => state.userSearch.loading
  );

  const searchError = useAppSelector(
    (state) => state.userSearch.error
  );

  const messages = useAppSelector(
    (state) => state.message.messages
  );

  const chatState = useAppSelector(
    (state) => state.usersSingleChat.singleChat
  );

  const allChatsState = useAppSelector(
    (state) => state.allUsersChat.allChats
  );

  const allChats = useMemo(() => {
    return Array.isArray(allChatsState?.data)
      ? allChatsState.data
      : [];
  }, [allChatsState?.data]);

  const sortedChats = useMemo(() => {
    return [...allChats].sort(
      (chatA, chatB) =>
        getLatestChatTime(chatB) - getLatestChatTime(chatA)
    );
  }, [allChats]);

  // Local state
  const [search, setSearch] = useState("");
  const [showUserList, setShowUserList] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedChat, setSelectedChat] = useState(null);

  const [activeChatId, setActiveChatId] = useState(null);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messageText, setMessageText] = useState("");

  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const [activeCall, setActiveCall] = useState(null);
  const [showCallRoom, setShowCallRoom] = useState(false);
  const [incomingCall, setIncomingCall] = useState(null);

  // Load conversations
  useEffect(() => {
    if (isUserLogin) {
      dispatch(getAllUsersChats());
    }
  }, [isUserLogin, dispatch]);

  // Keep active chat ID in ref for WebSocket callback
  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  // Search users
  useEffect(() => {
    if (!isUserLogin || !search.trim()) {
      dispatch(clearSearchResults());
      return;
    }

    const timer = setTimeout(() => {
      dispatch(
        searchUsers({
          firstName: search.trim(),
        })
      );
    }, 350);

    return () => clearTimeout(timer);
  }, [search, isUserLogin, dispatch]);

  // Load messages
  const loadChatMessages = useCallback(
    async (chatId) => {
      if (!chatId) return;

      try {
        setLoadingMessages(true);
        dispatch(clearMessages());

        await dispatch(getAllMessage(chatId)).unwrap();
      } catch (err) {
        console.error("Messages could not be loaded:", err);
      } finally {
        setLoadingMessages(false);
      }
    },
    [dispatch]
  );

  // WebSocket connection
  useEffect(() => {
    if (!isUserLogin) {
      disconnectWebSocket();
      return;
    }

    connectWebSocket((receivedMessage) => {
      const currentChatId = activeChatIdRef.current;

      if (receivedMessage?.type === "CALL_INVITATION") {
        setIncomingCall(receivedMessage);
        return;
      }

      if (
        currentChatId &&
        String(receivedMessage.chatId) === String(currentChatId)
      ) {
        dispatch(createNewMessage(receivedMessage));
      }

      dispatch(getAllUsersChats());
    });

    return () => {
      disconnectWebSocket();
    };
  }, [isUserLogin, dispatch]);

  // Create or open an individual conversation
  const handleCreateChat = async (selected) => {
    if (!selected?.id) return;

    if (String(selected.id) === String(user?.id)) return;

    try {
      setSelectedUser(selected);
      setSelectedChat(null);
      setActiveChatId(null);

      setIsChatOpen(true);
      setMessageText("");

      dispatch(clearMessages());

      const chat = await dispatch(
        singleUserChat(selected.id)
      ).unwrap();

      const currentChatId = chat?.id ?? chat?.chatId;

      if (!currentChatId) {
        console.error("Chat ID not found:", chat);
        return;
      }

      setSelectedChat(chat);
      setActiveChatId(currentChatId);

      await loadChatMessages(currentChatId);

      dispatch(getAllUsersChats());
    } catch (err) {
      console.error("Could not create/open chat:", err);
    }
  };

  // Open an existing individual or group conversation
  const handleOpenExistingChat = useCallback(
    async (chat) => {
      if (!chat?.id) return;

      const users = Array.isArray(chat.users)
        ? chat.users
        : [];

      const otherUsers = users.filter(
        (item) => String(item.id) !== String(user?.id)
      );

      setSelectedChat(chat);

      setSelectedUser(
        chat.isGroup ? null : otherUsers[0] || null
      );

      setActiveChatId(chat.id);
      setIsChatOpen(true);
      setMessageText("");

      await loadChatMessages(chat.id);
    },
    [user?.id, loadChatMessages]
  );

  // Automatically open a conversation from URL
  useEffect(() => {
    if (!requestedChatId) {
      autoOpenedChatIdRef.current = null;
      return;
    }

    if (allChatsState?.loading) return;

    if (autoOpenedChatIdRef.current === requestedChatId) return;

    const requestedChat = allChats.find(
      (chat) => String(chat.id) === String(requestedChatId)
    );

    if (!requestedChat) return;

    autoOpenedChatIdRef.current = requestedChatId;

    handleOpenExistingChat(requestedChat);
  }, [
    requestedChatId,
    allChats,
    allChatsState?.loading,
    handleOpenExistingChat,
  ]);

  // Start audio or video call
  const handleStartCall = async (callType) => {
    if (!activeChatId) {
      alert("Önce bir sohbet seçmelisin.");
      return;
    }

    if (selectedChat?.isGroup) {
      try {
        await inviteGroupCall(activeChatId, callType);

        setActiveCall({
          roomName: `chat-${activeChatId}`,
          chatId: activeChatId,
          callType,
        });

        setShowCallRoom(true);
      } catch (err) {
        console.error("Grup araması daveti gönderilemedi:", err);

        alert(
          err.response?.data?.message ||
          "Grup araması daveti gönderilemedi."
        );
      }

      return;
    }

    setActiveCall({
      roomName: `chat-${activeChatId}`,
      callType,
    });

    setShowCallRoom(true);
  };

  // Leave call
  const handleLeaveCall = () => {
    setShowCallRoom(false);
    setActiveCall(null);
  };

  // Send message
  const handleSendMessage = async (event) => {
    event.preventDefault();

    const content = messageText.trim();
    const currentChatId = activeChatId;

    if (!content || !currentChatId || sending) return;

    try {
      setSending(true);

      await dispatch(
        createSingleMessage({
          chatId: currentChatId,
          content,
        })
      ).unwrap();

      setMessageText("");
      dispatch(getAllUsersChats());
    } catch (err) {
      console.error("Message sending failed:", err);
    } finally {
      setSending(false);
    }
  };

  // Search handlers
  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setShowUserList(false);
  };

  const handleClearSearch = () => {
    setSearch("");
    dispatch(clearSearchResults());
  };

  const handleShowChatList = () => {
    setSearch("");
    dispatch(clearSearchResults());
    setShowUserList((previous) => !previous);
  };

  // Join incoming group call
  const handleJoinIncomingCall = async () => {
    if (!incomingCall?.chatId) return;

    const invitedChatId = incomingCall.chatId;

    const invitedChat = allChats.find(
      (chat) => String(chat.id) === String(invitedChatId)
    );

    setSelectedChat(
      invitedChat || {
        id: invitedChatId,
        isGroup: true,
      }
    );

    setSelectedUser(null);
    setActiveChatId(invitedChatId);
    setIsChatOpen(true);

    setActiveCall({
      roomName: incomingCall.roomName,
      callType: incomingCall.callType,
      chatId: invitedChatId,
    });

    setShowCallRoom(true);
    setIncomingCall(null);

    if (invitedChat) {
      loadChatMessages(invitedChatId);
    }
  };

  // Mobile navigation
  const handleBackToChats = () => {
    setIsChatOpen(false);
  };

  // Navigation
  const handleGroup = () => navigate("/group");
  const handleDiscoverUsers = () => navigate("/discover-users");

  // Derived data
  const displayedUsers = (
    Array.isArray(searchResults) ? searchResults : []
  ).filter(
    (item) => String(item.id) !== String(user?.id)
  );

  const isSearching = Boolean(search.trim());
  const hasActiveChat = Boolean(selectedChat || selectedUser);

  const safeMessages = Array.isArray(messages)
    ? messages
    : [];

  return (
    <>
      {/* Incoming call modal */}
      {incomingCall && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-surface shadow-2xl">
            <div className="bg-gradient-to-br from-primary-dark via-primary to-primary-light px-6 py-7 text-center text-white">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
                {incomingCall.callType === "video" ? (
                  <FiVideo size={30} />
                ) : (
                  <FaMicrophoneAlt size={28} />
                )}
              </div>

              <h2 className="text-xl font-bold">
                Grup Araması
              </h2>

              <p className="mt-2 text-sm text-white/75">
                {incomingCall.callType === "video"
                  ? "Görüntülü"
                  : "Sesli"}{" "}
                aramaya davet edildin.
              </p>
            </div>

            <div className="flex gap-3 p-5">
              <button
                type="button"
                onClick={() => setIncomingCall(null)}
                className="flex-1 rounded-xl border border-border bg-background px-4 py-3 text-sm font-semibold text-text-secondary transition hover:bg-gray-100"
              >
                Reddet
              </button>

              <button
                type="button"
                onClick={handleJoinIncomingCall}
                className="flex-1 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow-md shadow-primary/20 transition hover:bg-primary-dark"
              >
                Katıl
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="h-full min-h-0 w-full min-w-0 flex-1 overflow-hidden bg-background p-[10px]">
        <div className="flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-background shadow-sm">
          {/* PAGE HEADER */}
          <header className="flex min-h-[64px] shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <BsFillChatLeftDotsFill size={19} />
              </div>

              <div className="min-w-0">
                <h1 className="truncate text-base font-bold text-text sm:text-lg">
                  Messages
                </h1>
                <p className="hidden text-xs text-text-secondary sm:block">
                  Your conversations in one place
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleDiscoverUsers}
                title="Yeni arkadaşlar keşfet"
                aria-label="Yeni arkadaşlar keşfet"
                className="flex h-10 items-center gap-2 rounded-xl bg-primary-soft px-3 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
              >
                <FiUserPlus size={17} />
                <span className="hidden sm:inline">
                  Discover
                </span>
              </button>

              <button
                type="button"
                onClick={handleGroup}
                title="Gruplar"
                aria-label="Gruplar"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-border text-text-secondary transition hover:border-primary/30 hover:bg-primary-soft hover:text-primary"
              >
                <FiUsers size={18} />
              </button>

              <UserHomeDropDownMenu />
            </div>
          </header>

          {/* CHAT WORKSPACE */}
          <section className="flex min-h-0 min-w-0 flex-1 overflow-hidden bg-surface">
            {/* LEFT SIDEBAR */}
            <aside
              className={`
                            flex min-h-0 w-full shrink-0 flex-col overflow-hidden bg-surface
                            md:w-[270px] lg:w-[310px] xl:w-[340px]
                            ${isChatOpen ? "hidden md:flex" : "flex"}
                        `}
            >
              {/* SEARCH AREA */}
              <div className="shrink-0 border-b border-border px-4 pb-4 pt-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-text">
                      Sohbetler
                    </h2>
                    <p className="mt-1 text-xs text-text-secondary">
                      Bağlantılarını burada bul
                    </p>
                  </div>

                  <span className="rounded-lg bg-primary-soft px-2.5 py-1 text-xs font-bold text-primary">
                    {sortedChats.length}
                  </span>
                </div>

                <div className="relative">
                  <FiSearch
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"
                    size={17}
                  />

                  <input
                    type="search"
                    value={search}
                    onChange={handleSearchChange}
                    placeholder="Kişi ara..."
                    aria-label="Kişi ara"
                    className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-10 text-sm text-text outline-none transition placeholder:text-text-muted focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/10"
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      aria-label="Aramayı temizle"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted transition hover:text-primary"
                    >
                      <IoClose size={19} />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleShowChatList}
                  className={`
                                    mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition
                                    ${showUserList
                      ? "bg-primary text-white shadow-md shadow-primary/15"
                      : "bg-primary-soft text-primary hover:bg-primary hover:text-white"
                    }
                                `}
                >
                  <PiUserListFill size={18} />
                  <span>
                    {showUserList
                      ? "Sohbetlere dön"
                      : "Yeni kişi bul"}
                  </span>
                </button>
              </div>

              {/* CONVERSATION LIST */}
             <div className="custom-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-scroll overscroll-contain">
                <div className="px-3 py-4">
                  <div className="mb-3 flex items-center justify-between px-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-text-muted">
                      {isSearching || showUserList
                        ? "Kişiler"
                        : "Son konuşmalar"}
                    </p>

                    <span className="rounded-full bg-background px-2 py-1 text-[10px] font-bold text-text-secondary">
                      {isSearching || showUserList
                        ? displayedUsers.length
                        : sortedChats.length}
                    </span>
                  </div>

                  {isSearching || showUserList ? (
                    searchLoading ? (
                      <div className="px-5 py-12 text-center">
                        <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
                        <p className="text-sm font-medium text-primary">
                          Kişiler aranıyor...
                        </p>
                      </div>
                    ) : searchError ? (
                      <div className="px-5 py-12 text-center">
                        <p className="text-sm font-medium text-danger">
                          Kullanıcılar yüklenemedi.
                        </p>
                      </div>
                    ) : displayedUsers.length > 0 ? (
                      <div className="space-y-1">
                        {displayedUsers.map((item) => (
                          <ChatCard
                            key={item.id}
                            item={{
                              ...item,
                              users: [item],
                              messages: [],
                              isGroup: false,
                            }}
                            currentUserId={user?.id}
                            onClick={() =>
                              handleCreateChat(item)
                            }
                            active={
                              selectedUser?.id === item.id &&
                              !selectedChat
                            }
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="px-5 py-12 text-center">
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                          <ImSearch size={21} />
                        </div>

                        <p className="text-sm font-semibold text-text">
                          Kişi bulunamadı
                        </p>

                        <p className="mt-1 text-xs text-text-secondary">
                          Başka bir isim deneyebilirsin.
                        </p>
                      </div>
                    )
                  ) : allChatsState?.loading ? (
                    <div className="px-5 py-12 text-center">
                      <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
                      <p className="text-sm text-text-secondary">
                        Sohbetler yükleniyor...
                      </p>
                    </div>
                  ) : sortedChats.length > 0 ? (
                    <div className="space-y-1">
                      {sortedChats.map((chat) => (
                        <ChatCard
                          key={chat.id}
                          item={chat}
                          currentUserId={user?.id}
                          onClick={handleOpenExistingChat}
                          active={selectedChat?.id === chat.id}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="px-5 py-12 text-center">
                      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                        <BsFillChatLeftDotsFill size={23} />
                      </div>

                      <p className="text-sm font-semibold text-text">
                        Henüz sohbetin yok
                      </p>

                      <p className="mt-1 text-xs leading-5 text-text-secondary">
                        Birini arayarak ilk sohbetini başlatabilirsin.
                      </p>

                      <button
                        type="button"
                        onClick={handleDiscoverUsers}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-dark"
                      >
                        <FiUserPlus size={15} />
                        Arkadaş bul
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </aside>

            {/* RIGHT CHAT PANEL */}
            <main
              className={`
                            flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border-l border-border bg-background
                            ${isChatOpen ? "" : "hidden md:flex"}
                        `}
            >
              {hasActiveChat ? (
                <>
                  {/* CHAT HEADER */}
                  <div className="relative z-10 flex min-h-[66px] shrink-0 items-center gap-3 border-b border-border bg-surface px-3 sm:px-5">
                    <button
                      type="button"
                      onClick={handleBackToChats}
                      aria-label="Sohbet listesine dön"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-text-secondary transition hover:bg-primary-soft hover:text-primary md:hidden"
                    >
                      <IoArrowBack size={21} />
                    </button>

                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <div className="min-w-0 flex-1">
                        <ChatDetail
                          selectedUser={selectedUser}
                          selectedChat={selectedChat}
                          currentUserId={user?.id}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleStartCall("audio")}
                        title="Sesli görüşme"
                        aria-label="Sesli görüşme"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition hover:bg-primary hover:text-white"
                      >
                        <FaMicrophoneAlt size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartCall("video")}
                        title="Görüntülü görüşme"
                        aria-label="Görüntülü görüşme"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition hover:bg-primary hover:text-white"
                      >
                        <FiVideo size={19} />
                      </button>
                    </div>
                  </div>

                  {showCallRoom && activeCall ? (
                    <CallRoom
                      roomName={activeCall.roomName}
                      chatId={activeCall.chatId}
                      callType={activeCall.callType}
                      onLeave={handleLeaveCall}
                    />
                  ) : (
                    <>
                      {/* MESSAGE AREA */}
                      <div className="custom-scrollbar flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain px-3 py-5 sm:px-6">
                        <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4">
                          {selectedChat?.isGroup && (
                            <div className="mb-2 flex justify-start">
                              <button
                                type="button"
                                onClick={() => navigate("/group")}
                                className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary-soft px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/10"
                              >
                                <FiUsers size={16} />
                                Gruplara geri dön
                              </button>
                            </div>
                          )}

                          {loadingMessages || chatState?.loading ? (
                            <div className="py-12 text-center">
                              <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
                              <p className="text-sm font-medium text-primary">
                                Mesajlar yükleniyor...
                              </p>
                            </div>
                          ) : safeMessages.length > 0 ? (
                            safeMessages.map((message) => (
                              <MessageCard
                                key={message.id}
                                isRegUserMessage={
                                  String(message.userId) !== String(user?.id)
                                }
                                content={message.content}
                                createdAt={message.createAt}
                              />
                            ))
                          ) : (
                            <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
                              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary-soft text-primary">
                                <FiMessageCircle size={27} />
                              </div>

                              <p className="text-base font-bold text-text">
                                Sohbeti başlat
                              </p>

                              <p className="mt-2 text-sm text-text-secondary">
                                İlk mesajını gönder.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* MESSAGE COMPOSER */}
                      <form
                        onSubmit={handleSendMessage}
                        className="relative z-10 flex shrink-0 items-center gap-2 border-t border-border bg-surface px-3 py-3 sm:gap-3 sm:px-5"
                      >
                        <button
                          type="button"
                          aria-label="Emoji"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-text-secondary transition hover:bg-primary-soft hover:text-primary"
                        >
                          <RiEmojiStickerFill size={21} />
                        </button>

                        <input
                          type="text"
                          value={messageText}
                          onChange={(event) =>
                            setMessageText(event.target.value)
                          }
                          placeholder="Mesajını yaz..."
                          aria-label="Mesaj yaz"
                          maxLength={5000}
                          className="h-12 min-w-0 flex-1 rounded-xl border border-border bg-background px-4 text-sm text-text outline-none transition placeholder:text-text-muted focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/10"
                        />

                        <button
                          type="submit"
                          disabled={
                            !messageText.trim() ||
                            !activeChatId ||
                            sending
                          }
                          className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-md shadow-primary/15 transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
                        >
                          {sending ? (
                            <span className="text-xs sm:text-sm">
                              Gönderiliyor...
                            </span>
                          ) : (
                            <>
                              <FiSend size={16} />
                              <span className="hidden sm:inline">
                                Gönder
                              </span>
                            </>
                          )}
                        </button>
                      </form>
                    </>
                  )}
                </>
              ) : (
                /* EMPTY CHAT SCREEN */
                <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-primary-light px-5 py-8 text-center">
                  <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
                  <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full border border-white/10" />
                  <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/5" />

                  <div className="relative z-10 max-w-md">
                    <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-[2rem] border border-white/20 bg-white/10 text-white shadow-2xl backdrop-blur">
                      <BsFillChatLeftDotsFill size={38} />
                    </div>

                    <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.25em] text-emerald-100">
                      Furqan Worldwide Connection
                    </p>

                    <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                      Sohbetlerin,
                      <span className="mt-1 block text-emerald-200">
                        tek bir yerde.
                      </span>
                    </h2>

                    <p className="mx-auto mt-5 max-w-sm text-sm leading-7 text-emerald-50/80">
                      Sohbet listesinden birini seç veya yeni bir kişi ara.
                      Bağlantı kurmaya hemen başla.
                    </p>

                    <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={handleShowChatList}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-primary-dark shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-50 sm:w-auto"
                      >
                        <PiUserListFill size={19} />
                        Kişi bul
                      </button>

                      <button
                        type="button"
                        onClick={handleDiscoverUsers}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/20 sm:w-auto"
                      >
                        <FiUserPlus size={18} />
                        Arkadaş keşfet
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </main>
          </section>
        </div>
      </div>
    </>
  );
};

export default UserHome;
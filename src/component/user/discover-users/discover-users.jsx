
import React, { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
    FiArrowLeft,
    FiSearch,
    FiX,
    FiUserPlus,
    FiUser,
    FiCheck,
    FiLoader,
    FiUsers,
    FiUserCheck,
} from "react-icons/fi";

import {
    useAppDispatch,
    useAppSelector,
} from "../../../redux/store/hooks";

import {
    searchUsers,
} from "../../../redux/store/slices/user/user/serachUser/user-search-action";

import {
    clearSearchResults,
} from "../../../redux/store/slices/user/user/serachUser/user-search-slice";

import {
    getUser,
    addUserAsFriend,
} from "../../../api/service/user-service";

import {
    loginSuccess,
} from "../../../redux/store/slices/user/auth/auth-slice";

const DEFAULT_IMAGE = require("../../../assets/img/user.webp");

const DiscoverUsers = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const { user } = useAppSelector((state) => state.auth);

    const searchResults = useAppSelector(
        (state) => state.userSearch.searchResults
    );

    const loading = useAppSelector(
        (state) => state.userSearch.loading
    );

    const searchError = useAppSelector(
        (state) => state.userSearch.error
    );

    const [search, setSearch] = useState("");
    const [addingId, setAddingId] = useState(null);
    const [addedIds, setAddedIds] = useState([]);

    // ID değerlerini tek tip string olarak karşılaştır
    const getPersonId = (person) =>
        String(
            person?.id ||
            person?._id ||
            person?.userId ||
            ""
        );

    // Mevcut arkadaşların ID'leri
    const existingFriendIds = (user?.friends || []).map((friend) =>
        String(
            friend.id ||
            friend._id ||
            friend.userId ||
            friend.friendId ||
            ""
        )
    );

    // Kullanıcı arama
    useEffect(() => {
        const value = search.trim();

        if (!value) {
            dispatch(clearSearchResults());
            return;
        }

        const timer = setTimeout(() => {
            dispatch(searchUsers({ firstName: value }));
        }, 350);

        return () => clearTimeout(timer);
    }, [search, dispatch]);

    // Kendimizi arama sonuçlarından çıkar
    const displayedUsers = (
        Array.isArray(searchResults) ? searchResults : []
    ).filter((person) => {
        return getPersonId(person) !== getPersonId(user);
    });

    // Aramayı temizle
    const handleClearSearch = () => {
        setSearch("");
        dispatch(clearSearchResults());
    };

    // Profil görüntüleme
    const handleViewProfile = (person) => {
        const normalizedPerson = {
            ...person,
            id: person.id || person._id || person.userId,
            name:
                person.firstName ||
                person.name ||
                person.username ||
                "Kullanıcı",
            lastname:
                person.lastName ||
                person.lastname ||
                "",
            image:
                person.image ||
                person.profileImage ||
                person.profilePicture ||
                person.imageUrl ||
                DEFAULT_IMAGE,
        };

        navigate("/friendProfile", {
            state: {
                friend: normalizedPerson,
            },
        });
    };

    // Arkadaş ekleme
    const handleAddFriend = async (person) => {
        const personId = getPersonId(person);

        if (!personId || addingId) return;

        if (
            existingFriendIds.includes(personId) ||
            addedIds.includes(personId)
        ) {
            return;
        }

        try {
            setAddingId(personId);

            await addUserAsFriend(personId);

            const userResponse = await getUser();
            const updatedUser = userResponse.data;

            if (!updatedUser || typeof updatedUser !== "object") {
                throw new Error("Güncel kullanıcı bilgileri alınamadı.");
            }

            dispatch(loginSuccess(updatedUser));

            setAddedIds((previous) =>
                previous.includes(personId)
                    ? previous
                    : [...previous, personId]
            );
        } catch (error) {
            console.error(
                "Arkadaş eklenirken hata oluştu:",
                error.response?.data || error
            );
        } finally {
            setAddingId(null);
        }
    };

    // Arkadaşlık kontrolü
    const isFriend = (person) => {
        const personId = getPersonId(person);

        return (
            existingFriendIds.includes(personId) ||
            addedIds.includes(personId)
        );
    };

    return (
        <main className="flex h-full min-h-0 w-full min-w-0 items-center justify-center overflow-hidden bg-background p-2 sm:p-3">
            <section className="mx-auto flex h-full min-h-0 w-full max-w-5xl min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-lg shadow-slate-200/40 sm:rounded-3xl">

                {/* HEADER */}
                <header className="relative flex shrink-0 items-center gap-3 border-b border-border bg-white px-4 py-4 sm:px-6 sm:py-5">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-text-secondary transition hover:border-primary hover:bg-primary hover:text-white"
                        aria-label="Geri dön"
                    >
                        <FiArrowLeft size={19} />
                    </button>

                    <div className="min-w-0 flex-1">
                        <h1 className="text-lg font-bold tracking-tight text-text sm:text-xl">
                            Arkadaş Bul
                        </h1>

                        <p className="mt-1 truncate text-xs text-text-secondary sm:text-sm">
                            Yeni insanları keşfet ve arkadaşlarına ekle.
                        </p>
                    </div>

                    <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary sm:flex">
                        <FiUsers size={21} />
                    </div>
                </header>

                {/* SEARCH */}
                <div className="shrink-0 border-b border-border bg-white px-4 py-4 sm:px-6">
                    <div className="relative">
                        <FiSearch
                            size={19}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="İsim veya kullanıcı adı ara..."
                            aria-label="Kullanıcı ara"
                            className="h-12 w-full rounded-xl border border-border bg-background pl-12 pr-11 text-sm text-text outline-none transition placeholder:text-text-muted focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={handleClearSearch}
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-text-muted transition hover:bg-primary-soft hover:text-primary"
                                aria-label="Aramayı temizle"
                            >
                                <FiX size={18} />
                            </button>
                        )}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-text-secondary">
                            {search.trim()
                                ? "Arama sonuçları"
                                : "Kullanıcı aramaya başla"}
                        </p>

                        {search.trim() && !loading && (
                            <span className="rounded-full border border-primary/10 bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
                                {displayedUsers.length} kullanıcı
                            </span>
                        )}
                    </div>
                </div>

                {/* RESULTS */}
                <div className="custom-scrollbar min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-3 sm:p-5">

                    {!search.trim() ? (
                        <div className="flex min-h-[280px] flex-col items-center justify-center px-4 text-center">
                            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-primary/10 bg-primary-soft text-primary">
                                <FiSearch size={30} />
                            </div>

                            <h2 className="text-base font-bold text-text sm:text-lg">
                                Yeni arkadaşlar keşfet
                            </h2>

                            <p className="mt-2 max-w-sm text-sm leading-6 text-text-secondary">
                                Arkadaş olarak eklemek veya profillerini
                                incelemek istediğin kişiyi arama alanından
                                bulabilirsin.
                            </p>
                        </div>
                    ) : loading ? (
                        <div className="flex min-h-[250px] flex-col items-center justify-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft">
                                <FiLoader
                                    className="animate-spin text-primary"
                                    size={28}
                                />
                            </div>

                            <p className="mt-4 text-sm font-medium text-text-secondary">
                                Kullanıcılar aranıyor...
                            </p>
                        </div>
                    ) : searchError ? (
                        <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                                <FiX size={28} />
                            </div>

                            <p className="mt-4 font-semibold text-danger">
                                Kullanıcılar yüklenemedi.
                            </p>

                            <p className="mt-2 text-sm text-text-secondary">
                                Lütfen tekrar deneyin.
                            </p>
                        </div>
                    ) : displayedUsers.length === 0 ? (
                        <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                                <FiUser size={28} />
                            </div>

                            <p className="mt-4 font-semibold text-text">
                                Kullanıcı bulunamadı
                            </p>

                            <p className="mt-2 text-sm text-text-secondary">
                                Başka bir isimle arama yapmayı dene.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                            {displayedUsers.map((person) => {
                                const personId = getPersonId(person);
                                const friendAdded = isFriend(person);
                                const isAdding = addingId === personId;

                                const personName =
                                    person.firstName ||
                                    person.name ||
                                    person.username ||
                                    "Kullanıcı";

                                const personLastName =
                                    person.lastName ||
                                    person.lastname ||
                                    "";

                                const personImage =
                                    person.image ||
                                    person.profileImage ||
                                    person.profilePicture ||
                                    person.imageUrl ||
                                    DEFAULT_IMAGE;

                                return (
                                    <article
                                        key={personId}
                                        className="group flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 sm:flex-row sm:items-center"
                                    >
                                        {/* USER INFO */}
                                        <div className="flex min-w-0 flex-1 items-center gap-3">
                                            <div className="shrink-0 rounded-2xl bg-primary-soft p-0.5">
                                                <img
                                                    src={personImage}
                                                    alt={`${personName} profil fotoğrafı`}
                                                    onError={(event) => {
                                                        event.currentTarget.onerror = null;
                                                        event.currentTarget.src = DEFAULT_IMAGE;
                                                    }}
                                                    className="h-14 w-14 rounded-2xl border-2 border-white bg-background object-cover sm:h-16 sm:w-16"
                                                />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <h3 className="truncate text-sm font-bold text-text">
                                                    {personName} {personLastName}
                                                </h3>

                                                <p className="mt-1 truncate text-xs text-text-secondary">
                                                    {person.email ||
                                                        person.username ||
                                                        "Kullanıcı"}
                                                </p>

                                                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-primary/10 bg-primary-soft px-2.5 py-1 text-[10px] font-semibold text-primary">
                                                    <FiUser size={11} />
                                                    Kullanıcı
                                                </span>
                                            </div>
                                        </div>

                                        {/* ACTION BUTTONS */}
                                        <div className="flex shrink-0 gap-2 sm:flex-col">
                                            <button
                                                type="button"
                                                onClick={() => handleViewProfile(person)}
                                                className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-white px-3 py-2.5 text-xs font-semibold text-text-secondary transition hover:border-primary hover:bg-primary-soft hover:text-primary sm:flex-none"
                                            >
                                                <FiUser size={15} />
                                                <span>Profili Gör</span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleAddFriend(person)}
                                                disabled={
                                                    friendAdded ||
                                                    isAdding ||
                                                    Boolean(addingId)
                                                }
                                                className={`flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition sm:flex-none ${
                                                    friendAdded
                                                        ? "cursor-default border border-primary/10 bg-primary-soft text-primary"
                                                        : "bg-primary text-white shadow-sm shadow-primary/20 hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
                                                }`}
                                            >
                                                {isAdding ? (
                                                    <FiLoader
                                                        className="animate-spin"
                                                        size={15}
                                                    />
                                                ) : friendAdded ? (
                                                    <FiCheck size={15} />
                                                ) : (
                                                    <FiUserPlus size={15} />
                                                )}

                                                <span>
                                                    {isAdding
                                                        ? "Ekleniyor..."
                                                        : friendAdded
                                                        ? "Eklendi"
                                                        : "Arkadaş Ekle"}
                                                </span>
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
};

export default DiscoverUsers;


import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";

import { Room, RoomEvent, Track } from "livekit-client";

import {
  getLiveKitToken,
  getGroupLiveKitToken,
} from "../../../api/service/livekit-service";

import {
  FiMic,
  FiMicOff,
  FiVideo,
  FiVideoOff,
  FiPhoneOff,
  FiVolume2,
  FiUsers,
} from "react-icons/fi";

const TrackView = ({ track, onPlaybackBlocked }) => {
  const elementRef = useRef(null);

  useEffect(() => {
    const element = elementRef.current;

    if (!element || !track) return;

    track.attach(element);

    const playPromise = element.play();

    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((error) => {
        console.warn("Medya otomatik oynatılamadı:", error);

        if (track.kind === Track.Kind.Audio) {
          onPlaybackBlocked?.();
        }
      });
    }

    return () => {
      track.detach(element);
    };
  }, [track, onPlaybackBlocked]);

  if (track.kind === Track.Kind.Video) {
    return (
      <video
        ref={elementRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 h-full w-full rounded-2xl bg-slate-950 object-cover"
      />
    );
  }

  return (
    <audio
      ref={elementRef}
      autoPlay
      playsInline
    />
  );
};

const CallRoom = ({
  roomName,
  chatId,
  callType = "video",
  onLeave,
}) => {
  const roomRef = useRef(null);

  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(true);
  const [error, setError] = useState("");
  const [tracks, setTracks] = useState([]);

  const [micEnabled, setMicEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(
    callType === "video"
  );

  const [audioPlaybackBlocked, setAudioPlaybackBlocked] =
    useState(false);

  const addTrack = useCallback((track) => {
    setTracks((previous) => {
      if (previous.some((item) => item.sid === track.sid)) {
        return previous;
      }

      return [...previous, track];
    });
  }, []);

  const removeTrack = useCallback((track) => {
    setTracks((previous) =>
      previous.filter((item) => item.sid !== track.sid)
    );
  }, []);

  const handlePlaybackBlocked = useCallback(() => {
    setAudioPlaybackBlocked(true);
  }, []);

  useEffect(() => {
    let mounted = true;

    const room = new Room({
      adaptiveStream: true,
      dynacast: true,
      publishDefaults: {
        videoCodec: "h264",
      },
    });

    roomRef.current = room;

    room.on(RoomEvent.TrackSubscribed, (track) => {
      if (mounted) {
        addTrack(track);
      }
    });

    room.on(RoomEvent.TrackUnsubscribed, (track) => {
      if (mounted) {
        removeTrack(track);
      }
    });

    const connectRoom = async () => {
      try {
        const response = chatId
          ? await getGroupLiveKitToken(chatId)
          : await getLiveKitToken(roomName);

        const { token, url } = response.data;

        if (!token || !url) {
          throw new Error("LiveKit bağlantı bilgileri alınamadı.");
        }

        await room.connect(url, token);

        if (!mounted) return;

        setConnected(true);

        try {
          await room.localParticipant.setMicrophoneEnabled(true);

          if (mounted) {
            setMicEnabled(true);
          }
        } catch (micError) {
          console.error("Mikrofon açılamadı:", micError);

          if (mounted) {
            setMicEnabled(false);
            setError(
              "Mikrofon açılamadı. Tarayıcı mikrofon iznini kontrol et."
            );
          }
        }

        if (callType === "video") {
          try {
            await room.localParticipant.setCameraEnabled(true);

            if (mounted) {
              setCameraEnabled(true);
            }

            const localVideoTracks = Array.from(
              room.localParticipant.videoTrackPublications.values()
            )
              .map((publication) => publication.track)
              .filter(Boolean);

            localVideoTracks.forEach(addTrack);
          } catch (cameraError) {
            console.error("Kamera açılamadı:", cameraError);

            if (mounted) {
              setCameraEnabled(false);
              setError(
                "Kamera açılamadı. Tarayıcı kamera iznini kontrol et."
              );
            }
          }
        }
      } catch (err) {
        console.error("LiveKit connection error:", err);

        if (mounted) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Görüşmeye bağlanılamadı."
          );
        }
      } finally {
        if (mounted) {
          setConnecting(false);
        }
      }
    };

    connectRoom();

    return () => {
      mounted = false;
      room.removeAllListeners();
      room.disconnect();
      roomRef.current = null;
    };
  }, [roomName, chatId, callType, addTrack, removeTrack]);

  const toggleMicrophone = async () => {
    const room = roomRef.current;

    if (!room) return;

    const nextValue = !micEnabled;

    try {
      await room.localParticipant.setMicrophoneEnabled(nextValue);
      setMicEnabled(nextValue);
    } catch (err) {
      console.error("Microphone error:", err);
      setError("Mikrofon değiştirilemedi.");
    }
  };

  const toggleCamera = async () => {
    const room = roomRef.current;

    if (!room) return;

    const nextValue = !cameraEnabled;

    try {
      await room.localParticipant.setCameraEnabled(nextValue);
      setCameraEnabled(nextValue);

      if (nextValue) {
        const localVideoTracks = Array.from(
          room.localParticipant.videoTrackPublications.values()
        )
          .map((publication) => publication.track)
          .filter(Boolean);

        localVideoTracks.forEach(addTrack);
      }
    } catch (err) {
      console.error("Camera error:", err);
      setError("Kamera değiştirilemedi.");
    }
  };

  const enableAudioPlayback = async () => {
    const room = roomRef.current;

    if (!room) return;

    try {
      await room.startAudio();
      setAudioPlaybackBlocked(false);
    } catch (err) {
      console.error("Audio playback error:", err);
      setError(
        "Ses başlatılamadı. Tarayıcının ses oynatma iznini kontrol et."
      );
    }
  };

  const leaveCall = () => {
    roomRef.current?.disconnect();
    roomRef.current = null;
    onLeave?.();
  };

  if (connecting) {
    return (
      <div className="flex min-h-64 w-full items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-sky-100 border-t-sky-500" />
          <p className="text-sm font-medium text-slate-600">
            Görüşmeye bağlanılıyor...
          </p>
        </div>
      </div>
    );
  }

  if (error && !connected) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-6 text-center shadow-xl shadow-slate-200/50">
        <p className="font-medium text-red-600">{error}</p>

        <button
          onClick={leaveCall}
          className="mt-5 rounded-xl bg-red-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-200 transition hover:bg-red-600"
        >
          Kapat
        </button>
      </div>
    );
  }

  const videoTracks = tracks.filter(
    (track) => track.kind === Track.Kind.Video
  );

  const audioTracks = tracks.filter(
    (track) => track.kind === Track.Kind.Audio
  );

  const displayedTracks =
    callType === "video" ? videoTracks : audioTracks;

  return (
    <div className="flex max-h-full min-h-0 w-full flex-col gap-5 overflow-y-auto rounded-3xl border border-slate-200/80 bg-gradient-to-br from-white via-slate-50 to-sky-50 p-4 shadow-2xl shadow-slate-300/30 sm:p-6">

      {/* Header */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
            {callType === "video" ? (
              <FiVideo size={21} />
            ) : (
              <FiMic size={21} />
            )}
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-800 sm:text-lg">
              {callType === "video"
                ? "Görüntülü Görüşme"
                : "Sesli Görüşme"}
            </h2>
            <p className="text-xs text-slate-500">
              {connected ? "Görüşme devam ediyor" : "Bağlantı kuruluyor"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
          <span className="text-xs font-semibold text-emerald-700">
            {connected ? "Bağlandı" : "Bağlanıyor"}
          </span>
        </div>
      </div>

      {error && (
        <div className="shrink-0 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
          {error}
        </div>
      )}

      {/* Participant area */}
      <div className="min-h-0 flex-1">
        {callType === "video" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {videoTracks.map((track) => (
              <div
                key={track.sid}
                className="relative aspect-video min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-lg shadow-slate-900/10"
              >
                <TrackView
                  track={track}
                  onPlaybackBlocked={handlePlaybackBlocked}
                />

                <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-black/50 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                  Katılımcı
                </div>
              </div>
            ))}

            {videoTracks.length === 0 && (
              <div className="col-span-full flex aspect-video min-h-48 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-center shadow-inner">
                <div>
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
                    <FiUsers size={25} />
                  </div>
                  <p className="text-sm font-medium text-slate-600">
                    Diğer katılımcı bekleniyor...
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Kamera görüntüsü burada görünecek
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-50 to-white p-6 shadow-inner">
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-sky-100 text-sky-600 shadow-lg shadow-sky-100">
              <FiUsers size={34} />
            </div>

            <p className="font-semibold text-slate-800">
              Sesli görüşme
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {audioTracks.length > 0
                ? "Ses bağlantısı aktif"
                : "Diğer katılımcı bekleniyor..."}
            </p>

            {audioTracks.map((track) => (
              <TrackView
                key={track.sid}
                track={track}
                onPlaybackBlocked={handlePlaybackBlocked}
              />
            ))}
          </div>
        )}
      </div>

      {/* Audio permission */}
      {audioPlaybackBlocked && (
        <button
          onClick={enableAudioPlayback}
          className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
        >
          <FiVolume2 size={18} />
          Sesi Etkinleştir
        </button>
      )}

      {/* Controls */}
      <div className="flex shrink-0 flex-wrap items-center justify-center gap-3 border-t border-slate-200 pt-5">

        <button
          onClick={toggleMicrophone}
          aria-label={micEnabled ? "Mikrofonu kapat" : "Mikrofonu aç"}
          className={`flex min-w-28 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold shadow-md transition hover:-translate-y-0.5 ${
            micEnabled
              ? "bg-slate-100 text-slate-700 shadow-slate-200/70 hover:bg-slate-200"
              : "bg-amber-100 text-amber-700 shadow-amber-100 hover:bg-amber-200"
          }`}
        >
          {micEnabled ? <FiMic size={18} /> : <FiMicOff size={18} />}
          {micEnabled ? "Mikrofon Açık" : "Mikrofon Kapalı"}
        </button>

        {callType === "video" && (
          <button
            onClick={toggleCamera}
            aria-label={cameraEnabled ? "Kamerayı kapat" : "Kamerayı aç"}
            className={`flex min-w-28 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold shadow-md transition hover:-translate-y-0.5 ${
              cameraEnabled
                ? "bg-slate-100 text-slate-700 shadow-slate-200/70 hover:bg-slate-200"
                : "bg-amber-100 text-amber-700 shadow-amber-100 hover:bg-amber-200"
            }`}
          >
            {cameraEnabled ? <FiVideo size={18} /> : <FiVideoOff size={18} />}
            {cameraEnabled ? "Kamera Açık" : "Kamera Kapalı"}
          </button>
        )}

        <button
          onClick={leaveCall}
          className="flex min-w-28 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-200/70 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-300/60"
        >
          <FiPhoneOff size={18} />
          Görüşmeden Ayrıl
        </button>
      </div>
    </div>
  );
};

export default CallRoom;

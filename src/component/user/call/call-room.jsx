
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

const TrackView = ({ track, onPlaybackBlocked }) => {
  const elementRef = useRef(null);

  useEffect(() => {
    const element = elementRef.current;

    if (!element || !track) return;

    track.attach(element);

    // Tarayıcıda medya oynatmayı başlat.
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
        className="h-full w-full rounded-xl bg-black object-cover"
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

  // Track listesini güncelle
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

  // Ses oynatma engelini bildir
  const handlePlaybackBlocked = useCallback(() => {
    setAudioPlaybackBlocked(true);
  }, []);

  // LiveKit bağlantısı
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

        // Mikrofonu etkinleştir.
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

        // Görüntülü görüşmede kamerayı etkinleştir.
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

  // Mikrofonu aç/kapat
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

  // Kamerayı aç/kapat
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

  // Tarayıcıda ses oynatmayı etkinleştir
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

  // Görüşmeden ayrıl
  const leaveCall = () => {
    roomRef.current?.disconnect();
    roomRef.current = null;
    onLeave?.();
  };

  if (connecting) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <p>Görüşmeye bağlanılıyor...</p>
      </div>
    );
  }

  if (error && !connected) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-center text-red-700">
        <p>{error}</p>

        <button
          onClick={leaveCall}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-white"
        >
          Kapat
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-4 rounded-2xl bg-gray-950 p-4 text-white">

      {/* Görüşme başlığı */}
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">
          {callType === "video"
            ? "Görüntülü Görüşme"
            : "Sesli Görüşme"}
        </h2>

        <span className="text-sm text-green-400">
          {connected ? "Bağlandı" : "Bağlanıyor"}
        </span>
      </div>

      {error && (
        <p className="rounded-lg bg-red-900/40 p-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {/* Katılımcıların ses ve görüntüleri */}
      <div className="grid min-h-48 grid-cols-1 gap-3 sm:grid-cols-2">

        {tracks.map((track) => (
          <div
            key={track.sid}
            className="flex min-h-48 items-center justify-center overflow-hidden rounded-xl bg-gray-800"
          >
            <TrackView
              track={track}
              onPlaybackBlocked={handlePlaybackBlocked}
            />
          </div>
        ))}

        {tracks.length === 0 && (
          <div className="col-span-full flex min-h-48 items-center justify-center rounded-xl bg-gray-800 text-sm text-gray-400">
            Diğer katılımcı bekleniyor...
          </div>
        )}
      </div>

      {/* Ses oynatma izni */}
      {audioPlaybackBlocked && (
        <button
          onClick={enableAudioPlayback}
          className="w-full rounded-xl bg-yellow-500 px-5 py-3 font-semibold text-black hover:bg-yellow-400"
        >
          <span>🔊 Sesi Etkinleştir</span>
        </button>
      )}

      {/* Görüşme kontrolleri */}
      <div className="flex flex-wrap items-center justify-center gap-3">

        <button
          onClick={toggleMicrophone}
          className="rounded-xl bg-gray-700 px-5 py-3 hover:bg-gray-600"
        >
          {micEnabled ? "Mikrofonu Kapat" : "Mikrofonu Aç"}
        </button>

        {callType === "video" && (
          <button
            onClick={toggleCamera}
            className="rounded-xl bg-gray-700 px-5 py-3 hover:bg-gray-600"
          >
            {cameraEnabled ? "Kamerayı Kapat" : "Kamerayı Aç"}
          </button>
        )}

        <button
          onClick={leaveCall}
          className="rounded-xl bg-red-600 px-5 py-3 font-semibold hover:bg-red-700"
        >
          Görüşmeden Ayrıl
        </button>
      </div>
    </div>
  );
};

export default CallRoom;

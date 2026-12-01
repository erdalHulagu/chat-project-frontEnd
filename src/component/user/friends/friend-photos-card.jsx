
import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { FaExpandAlt } from "react-icons/fa";
import { getImageById } from "../../../api/service/image-service";

const DEFAULT_IMAGE = require("../../../assets/img/user.webp");

const FriendPhotos = ({ isEnlarged, handleToggleSize, image }) => {
  const [photo, setPhoto] = useState(DEFAULT_IMAGE);
  const [imageLoading, setImageLoading] = useState(false);

  useEffect(() => {
    let objectUrl = null;
    let cancelled = false;

    const loadPhoto = async () => {
      setImageLoading(true);

      if (!image) {
        setPhoto(DEFAULT_IMAGE);
        setImageLoading(false);
        return;
      }

      if (
        typeof image === "string" &&
        /^(https?:\/\/|data:image\/|blob:)/i.test(image)
      ) {
        setPhoto(image);
        setImageLoading(false);
        return;
      }

      try {
        const response = await getImageById(image);
        const result =
          response?.data?.data ??
          response?.data ??
          response;

        if (cancelled) return;

        if (result instanceof Blob) {
          objectUrl = URL.createObjectURL(result);
          setPhoto(objectUrl);
        } else if (typeof result === "string") {
          setPhoto(
            result.startsWith("data:")
              ? result
              : `data:image/jpeg;base64,${result}`
          );
        } else if (result?.image) {
          setPhoto(result.image);
        } else if (result?.base64) {
          setPhoto(`data:image/jpeg;base64,${result.base64}`);
        } else {
          setPhoto(DEFAULT_IMAGE);
        }
      } catch (error) {
        console.error("Fotoğraf yüklenemedi:", error);

        if (!cancelled) {
          setPhoto(DEFAULT_IMAGE);
        }
      } finally {
        if (!cancelled) {
          setImageLoading(false);
        }
      }
    };

    loadPhoto();

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [image]);

  return (
    <>
      <article className="group overflow-hidden rounded-2xl border border-border bg-surface shadow-lg shadow-slate-900/10 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-slate-900/15">
        <button
          type="button"
          onClick={handleToggleSize}
          className="relative block h-60 w-full overflow-hidden bg-primary-soft"
          aria-label="Fotoğrafı büyüt"
        >
          {imageLoading ? (
            <span className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
          ) : (
            <img
              src={photo}
              alt="Arkadaş fotoğrafı"
              onError={() => setPhoto(DEFAULT_IMAGE)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}

          <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100">
            <FaExpandAlt size={26} />
          </span>
        </button>

        <div className="flex items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <h3 className="font-semibold text-text">Fotoğraf</h3>
            <p className="mt-1 text-xs text-text-secondary">
              Görüntülemek için tıkla
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleSize}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition hover:bg-primary hover:text-white"
            aria-label="Fotoğrafı büyüt"
          >
            <FaExpandAlt size={17} />
          </button>
        </div>
      </article>

      {isEnlarged && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          onClick={handleToggleSize}
        >
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              handleToggleSize();
            }}
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-lg transition hover:bg-white/25"
            aria-label="Kapat"
          >
            <IoClose size={28} />
          </button>

          <img
            src={photo}
            alt="Büyütülmüş arkadaş fotoğrafı"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </>
  );
};

export default FriendPhotos;

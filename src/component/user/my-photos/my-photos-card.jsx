
import React, { useEffect, useState } from "react";

import {
  HiOutlinePhoto,
  HiOutlineTrash,
  HiOutlineXMark,
  HiOutlineArrowLeft,
} from "react-icons/hi2";

import { getImageById } from "../../../api/service/image-service";
import { deleteUsersImage } from "../../../api/service/user-service";

import {
  getImageId,
  revokeImageObjectUrl,
} from "../../../helper/profile-image-utils";

const MyPhotos = ({ myImages = [] }) => {
  const [imageUrls, setImageUrls] = useState([]);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingPhotoId, setDeletingPhotoId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    const createdUrls = [];

    const fetchImages = async () => {
      if (!Array.isArray(myImages) || myImages.length === 0) {
        setImageUrls([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setErrorMessage("");

      try {
        const results = await Promise.all(
          myImages.map(async (image, index) => {
            const imageId = getImageId(image);

            if (
              typeof image === "string" &&
              /^(https?:\/\/|blob:|data:)/i.test(image)
            ) {
              return {
                id: image,
                imageId: null,
                url: image,
                isObjectUrl: false,
              };
            }

            if (!imageId) return null;

            try {
              const response = await getImageById(imageId);
              const blob = new Blob([response.data], {
                type: response.headers?.["content-type"] || "image/jpeg",
              });

              const url = URL.createObjectURL(blob);
              createdUrls.push(url);

              return {
                id: imageId || index,
                imageId,
                url,
                isObjectUrl: true,
              };
            } catch (error) {
              console.error("Fotoğraf yüklenemedi:", imageId, error);
              return null;
            }
          })
        );

        if (!cancelled) {
          setImageUrls(results.filter(Boolean));
        }
      } catch (error) {
        console.error("Fotoğraflar yüklenemedi:", error);

        if (!cancelled) {
          setErrorMessage("Fotoğraflar yüklenirken bir hata oluştu.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchImages();

    return () => {
      cancelled = true;
      createdUrls.forEach(revokeImageObjectUrl);
    };
  }, [myImages]);

  const handleDeletePhoto = async (photo) => {
    if (!photo || deletingPhotoId !== null) return;

    if (!photo.imageId) {
      setErrorMessage(
        "Bu fotoğraf için geçerli bir görsel ID'si bulunamadı."
      );
      return;
    }

    const confirmed = window.confirm(
      "Bu fotoğrafı kalıcı olarak silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
    );

    if (!confirmed) return;

    setDeletingPhotoId(photo.id);
    setErrorMessage("");

    try {
      await deleteUsersImage(photo.imageId);

      setImageUrls((previous) =>
        previous.filter((item) => item.id !== photo.id)
      );

      setSelectedPhoto((previous) =>
        previous?.id === photo.id ? null : previous
      );

      if (photo.isObjectUrl) {
        revokeImageObjectUrl(photo.url);
      }
    } catch (error) {
      console.error("Fotoğraf silinemedi:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Fotoğraf silinirken bir hata oluştu. Lütfen tekrar deneyin."
      );
    } finally {
      setDeletingPhotoId(null);
    }
  };

  const closePhoto = () => {
    if (deletingPhotoId !== null) return;
    setSelectedPhoto(null);
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
      {/* Başlık */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
            <HiOutlinePhoto className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-text">
              Fotoğraf Galerim
            </h2>
            <p className="truncate text-xs text-text-muted">
              Fotoğraflarınızı görüntüleyin ve yönetin.
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-lg bg-primary-soft px-2.5 py-1.5 text-xs font-semibold text-primary">
          {imageUrls.length} fotoğraf
        </span>
      </div>

      {/* İçerik */}
      <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5">
        {errorMessage && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-xl bg-background">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-border border-t-primary" />
            <p className="mt-3 text-sm font-medium text-text-muted">
              Fotoğraflar yükleniyor...
            </p>
          </div>
        ) : imageUrls.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-background px-4 py-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft">
              <HiOutlinePhoto className="h-8 w-8 text-primary" />
            </div>

            <h3 className="mt-4 text-base font-bold text-text">
              Henüz fotoğrafınız yok
            </h3>

            <p className="mt-1.5 max-w-sm text-sm leading-6 text-text-muted">
              Eklediğiniz fotoğraflar burada görüntülenecek.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {imageUrls.map((photo) => (
              <div
                key={photo.id}
                className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-background shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(photo)}
                  aria-label="Fotoğrafı görüntüle"
                  className="absolute inset-0 z-0 h-full w-full cursor-pointer"
                >
                  <img
                    src={photo.url}
                    alt="Galeri fotoğrafı"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />

                  <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/25">
                    <HiOutlinePhoto className="h-7 w-7 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDeletePhoto(photo)}
                  disabled={deletingPhotoId !== null}
                  title="Fotoğrafı sil"
                  aria-label="Fotoğrafı sil"
                  className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-white/30 bg-red-600 text-white shadow-md transition hover:scale-105 hover:bg-red-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deletingPhotoId === photo.id ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  ) : (
                    <HiOutlineTrash className="h-4 w-4" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fotoğraf detay penceresi */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-5"
          onClick={closePhoto}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal başlığı */}
            <div className="flex shrink-0 items-center justify-between border-b border-border bg-background px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2">
                <HiOutlinePhoto className="h-5 w-5 text-primary" />
                <h3 className="text-sm font-bold text-text">
                  Fotoğraf Detayı
                </h3>
              </div>

              <button
                type="button"
                onClick={closePhoto}
                aria-label="Pencereyi kapat"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-text-secondary transition hover:bg-primary hover:text-white"
              >
                <HiOutlineXMark className="h-5 w-5" />
              </button>
            </div>

            {/* Büyük fotoğraf */}
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-background p-3 sm:p-5">
              <img
                src={selectedPhoto.url}
                alt="Seçilen fotoğraf"
                className="max-h-[60vh] max-w-full rounded-lg object-contain shadow-lg"
              />
            </div>

            {/* Alt butonlar */}
            <div className="flex shrink-0 flex-col gap-3 border-t border-border bg-surface p-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-xs text-text-muted">
                Bu fotoğrafı galerinizden kaldırabilirsiniz.
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={closePhoto}
                  disabled={deletingPhotoId !== null}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 py-2.5 text-xs font-semibold text-text-secondary transition hover:border-primary hover:text-primary disabled:opacity-60 sm:flex-none"
                >
                  <HiOutlineArrowLeft className="h-4 w-4" />
                  Geri dön
                </button>

                <button
                  type="button"
                  onClick={() => handleDeletePhoto(selectedPhoto)}
                  disabled={deletingPhotoId !== null}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                >
                  {deletingPhotoId === selectedPhoto.id ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Siliniyor...
                    </>
                  ) : (
                    <>
                      <HiOutlineTrash className="h-4 w-4" />
                      Fotoğrafı sil
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyPhotos;

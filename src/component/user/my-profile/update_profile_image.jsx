
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

import {
  useAppDispatch,
  useAppSelector,
} from "../../../redux/store/hooks";

import {
  loginSuccess,
  setImageURL,
} from "../../../redux/store/slices/user/auth/auth-slice";

import {
  uploadImage,
  getImageById,
} from "../../../api/service/image-service";

import {
  updateUserImage,
  getUser,
} from "../../../api/service/user-service";

import {
  DEFAULT_IMAGE,
  revokeImageObjectUrl,
} from "../../../helper/profile-image-utils";

import { error } from "../../../helper/swal";

import {
  FiCamera,
  FiUploadCloud,
  FiCheckCircle,
  FiImage,
  FiX,
} from "react-icons/fi";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const UpdateProfileImage = forwardRef(({ onFileChange }, ref) => {
  const dispatch = useAppDispatch();
  const fileInputRef = useRef(null);

  const { imageUrl } = useAppSelector((state) => state.auth);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) {
        revokeImageObjectUrl(preview);
      }
    };
  }, [preview]);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      error("Lütfen JPG, PNG veya WEBP formatında bir görsel seçin.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      error("Fotoğraf boyutu en fazla 5 MB olabilir.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    onFileChange?.(true);

    // Aynı dosyanın yeniden seçilebilmesine izin verir.
    event.target.value = "";
  };

  const handleRemoveSelection = () => {
    setFile(null);
    setPreview(null);
    onFileChange?.(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const uploadSelectedImage = async () => {
    if (!file) return;

    setLoading(true);
    let newUrl = null;

    try {
      const uploadResponse = await uploadImage(file);

      const imageId =
        uploadResponse.data?.imageId ||
        uploadResponse.data?.id;

      if (!imageId) {
        throw new Error("Yüklenen fotoğrafın ID bilgisi alınamadı.");
      }

      await updateUserImage(imageId);

      const userResponse = await getUser();
      const updatedUser = userResponse.data;

      if (!updatedUser) {
        throw new Error("Kullanıcı bilgileri alınamadı.");
      }

      const savedImageId =
        typeof updatedUser.profileImage === "string"
          ? updatedUser.profileImage
          : updatedUser.profileImage?.imageId ||
            updatedUser.profileImage?.id ||
            updatedUser.profileImage?._id;

      if (!savedImageId) {
        throw new Error("Kaydedilen profil fotoğrafı bulunamadı.");
      }

      const imageResponse = await getImageById(savedImageId);

      const blob = new Blob([imageResponse.data], {
        type:
          imageResponse.headers?.["content-type"] ||
          file.type ||
          "image/jpeg",
      });

      newUrl = URL.createObjectURL(blob);

      dispatch(loginSuccess(updatedUser));
      dispatch(setImageURL(newUrl));

      newUrl = null;

      if (imageUrl) {
        revokeImageObjectUrl(imageUrl);
      }

      setFile(null);
      setPreview(null);
      onFileChange?.(false);
    } catch (err) {
      if (newUrl) {
        revokeImageObjectUrl(newUrl);
      }

      throw err;
    } finally {
      setLoading(false);
    }
  };

  useImperativeHandle(
    ref,
    () => ({
      upload: uploadSelectedImage,
      hasFile: Boolean(file),
    }),
    [file, imageUrl]
  );

  return (
    <div className="flex w-full min-w-0 flex-col items-center">

      {/* Fotoğraf önizleme alanı */}
      <div className="relative flex flex-col items-center">
        <div className="relative rounded-[2rem] bg-gradient-to-br from-primary/20 via-primary/5 to-transparent p-1.5">
          <div className="h-36 w-36 overflow-hidden rounded-[1.7rem] border-4 border-surface bg-background shadow-md sm:h-40 sm:w-40">
            <img
              src={preview || imageUrl || DEFAULT_IMAGE}
              alt="Profil fotoğrafı önizlemesi"
              className="h-full w-full object-cover transition-transform duration-300"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = DEFAULT_IMAGE;
              }}
            />
          </div>
        </div>

        {/* Kamera simgesi */}
        <div className="absolute -bottom-2 -right-2 flex h-11 w-11 items-center justify-center rounded-2xl border-4 border-surface bg-primary text-white shadow-md">
          <FiCamera size={18} />
        </div>

        {/* Önizleme etiketi */}
        {preview && (
          <span className="absolute left-2 top-2 rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold tracking-wide text-white shadow">
            ÖNİZLEME
          </span>
        )}
      </div>

      {/* Açıklama */}
      <div className="mt-6 w-full text-center">
        <h3 className="text-base font-bold text-text">
          Profil fotoğrafınız
        </h3>

        <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-text-secondary">
          Hesabınızda kullanılacak fotoğrafı buradan değiştirebilirsiniz.
          Net ve aydınlık bir fotoğraf tercih edin.
        </p>
      </div>

      {/* Dosya bilgisi */}
      {file ? (
        <div className="mt-5 flex w-full min-w-0 items-center gap-3 rounded-xl border border-primary/20 bg-primary-soft p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-primary shadow-sm">
            <FiImage size={19} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-text">
              {file.name}
            </p>

            <p className="mt-1 text-[11px] text-text-secondary">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
              <span className="mx-1.5">•</span>
              Yeni fotoğraf
            </p>
          </div>

          <FiCheckCircle
            className="shrink-0 text-primary"
            size={19}
          />

          {!loading && (
            <button
              type="button"
              onClick={handleRemoveSelection}
              aria-label="Seçilen fotoğrafı kaldır"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-secondary transition hover:bg-red-50 hover:text-red-600"
            >
              <FiX size={17} />
            </button>
          )}
        </div>
      ) : (
        <div className="mt-5 flex w-full items-center gap-3 rounded-xl border border-dashed border-border bg-background/70 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-text-secondary">
            <FiImage size={18} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold text-text">
              Henüz fotoğraf seçilmedi
            </p>

            <p className="mt-1 text-[11px] text-text-secondary">
              Yeni bir profil fotoğrafı ekleyebilirsiniz.
            </p>
          </div>
        </div>
      )}

      {/* Dosya seçme butonu */}
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={loading}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary-soft px-4 py-3 text-sm font-semibold text-primary transition-all hover:border-primary hover:bg-primary hover:text-white disabled:pointer-events-none disabled:opacity-50"
      >
        <FiUploadCloud size={18} />

        {file ? "Başka fotoğraf seç" : "Fotoğraf seç"}
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
        disabled={loading}
      />

      {/* Alt bilgi */}
      <div className="mt-4 flex w-full items-start gap-2 rounded-lg bg-background/70 px-3 py-2.5">
        <FiCheckCircle
          size={14}
          className="mt-0.5 shrink-0 text-primary"
        />

        <p className="text-[11px] leading-5 text-text-secondary">
          JPG, PNG veya WEBP formatı desteklenir. Maksimum dosya boyutu 5 MB'dır.
        </p>
      </div>

      {loading && (
        <p className="mt-3 text-xs font-semibold text-primary">
          Fotoğraf yükleniyor...
        </p>
      )}

      {!loading && file && (
        <p className="mt-3 text-center text-xs text-text-secondary">
          Fotoğrafınız ana kaydet butonuna bastığınızda yüklenecek.
        </p>
      )}
    </div>
  );
});

UpdateProfileImage.displayName = "UpdateProfileImage";

export default UpdateProfileImage;

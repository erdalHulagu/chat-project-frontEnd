
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Form, Spinner } from "react-bootstrap";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiUser,
  FiSave,
  FiShield,
  FiCheckCircle,
} from "react-icons/fi";

import {
  useAppDispatch,
  useAppSelector,
} from "../../../redux/store/hooks";

import {
  getUser,
  updateUser,
} from "../../../api/service/user-service";

import {
  encryptedLocalStorage,
} from "../../../helper/auth-token/encrypt-storage";

import {
  error,
  toast,
} from "../../../helper/swal";

import {
  loginSuccess,
} from "../../../redux/store/slices/user/auth/auth-slice";

import UpdateProfileImage from "./update_profile_image";

const UpdateProfile = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const imageRef = useRef(null);

  const { user, isUserLogin } = useAppSelector(
    (state) => state.auth
  );

  const [loading, setLoading] = useState(false);
  const [hasNewImage, setHasNewImage] = useState(false);

  useEffect(() => {
    if (!isUserLogin) {
      navigate("/login", { replace: true });
    }
  }, [isUserLogin, navigate]);

  const initialValues = useMemo(
    () => ({
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      phone: user?.phone || "",
      address: user?.address || "",
      postCode: user?.postCode || "",
      email: user?.email || "",
    }),
    [user]
  );

  const validationSchema = Yup.object({
    firstName: Yup.string()
      .trim()
      .required("Ad alanı zorunludur.")
      .max(50, "Ad en fazla 50 karakter olabilir."),

    lastName: Yup.string()
      .trim()
      .required("Soyad alanı zorunludur.")
      .max(50, "Soyad en fazla 50 karakter olabilir."),

    phone: Yup.string()
      .trim()
      .required("Telefon alanı zorunludur.")
      .max(20, "Telefon numarası çok uzun."),

    address: Yup.string()
      .trim()
      .max(250, "Adres en fazla 250 karakter olabilir."),

    postCode: Yup.string()
      .trim()
      .max(20, "Posta kodu çok uzun."),

    email: Yup.string()
      .trim()
      .email("Geçerli bir e-posta adresi girin.")
      .required("E-posta alanı zorunludur."),
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues,
    validationSchema,

    onSubmit: async (values) => {
      if (!formik.dirty && !hasNewImage) return;

      setLoading(true);

      try {
        if (formik.dirty) {
          const request = {
            firstName: values.firstName.trim(),
            lastName: values.lastName.trim(),
            phone: values.phone.trim(),
            address: values.address.trim(),
            postCode: values.postCode.trim(),
            email: values.email.trim(),
          };

          const response = await updateUser(request);

          if (response.data?.token) {
            encryptedLocalStorage.setItem(
              "token",
              response.data.token
            );
          }
        }

        if (hasNewImage) {
          await imageRef.current?.upload();
        } else {
          const updatedUserResponse = await getUser();

          if (!updatedUserResponse.data) {
            throw new Error("Kullanıcı bilgileri alınamadı.");
          }

          dispatch(loginSuccess(updatedUserResponse.data));
        }

        toast("Profil bilgileriniz başarıyla güncellendi.");
        navigate(-1);
      } catch (err) {
        console.error("Profil güncelleme hatası:", err);

        error(
          err.response?.data?.message ||
            err.message ||
            "Profil bilgileri güncellenemedi."
        );
      } finally {
        setLoading(false);
      }
    },
  });

  const inputClass =
    "w-full min-w-0 rounded-xl border border-border bg-background px-4 py-3 text-sm text-text outline-none transition-all duration-200 placeholder:text-text-muted hover:border-primary/40 focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60";

  const labelClass =
    "mb-2 block text-sm font-semibold text-text";

  const getInputClass = (name) => {
    const hasError =
      formik.touched[name] && formik.errors[name];

    return `${inputClass} ${
      hasError
        ? "border-red-500 focus:border-red-500 focus:ring-red-100"
        : ""
    }`;
  };

  const renderField = (
    name,
    label,
    type = "text",
    autoComplete = "off"
  ) => {
    const hasError =
      formik.touched[name] && formik.errors[name];

    return (
      <div key={name} className="min-w-0">
        <label htmlFor={name} className={labelClass}>
          {label}
          {name !== "email" && (
            <span className="ml-1 text-primary">*</span>
          )}
        </label>

        <input
          id={name}
          name={name}
          type={type}
          autoComplete={autoComplete}
          className={getInputClass(name)}
          value={formik.values[name]}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          disabled={loading || name === "email"}
          placeholder={`${label} girin`}
          aria-invalid={Boolean(hasError)}
          aria-describedby={hasError ? `${name}-error` : undefined}
        />

        {hasError && (
          <p
            id={`${name}-error`}
            className="mt-1.5 text-xs font-medium text-red-600"
          >
            {formik.errors[name]}
          </p>
        )}
      </div>
    );
  };

  if (!isUserLogin) return null;

  const hasChanges = formik.dirty || hasNewImage;

  return (
    <main className="flex h-full min-h-0 w-full min-w-0 flex-1 overflow-hidden bg-background">
      <div className="mx-auto flex h-full min-h-0 w-full max-w-6xl min-w-0 flex-col overflow-hidden">

        {/* Sayfa başlığı */}
        <div className="mb-4 flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Geri dön"
            disabled={loading}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-text-secondary shadow-sm transition-all hover:border-primary/40 hover:bg-primary-soft hover:text-primary disabled:opacity-50"
          >
            <FiArrowLeft size={19} />
          </button>

          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
              Hesap ayarları
            </p>

            <h1 className="mt-1 truncate text-xl font-bold text-text sm:text-2xl">
              Profili düzenle
            </h1>
          </div>
        </div>

        {/* Profil düzenleme paneli */}
        <Form
          onSubmit={formik.handleSubmit}
          className="flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
        >
          {/* Panel başlığı */}
          <div className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-4 sm:px-7">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <FiUser size={21} />
            </div>

            <div className="min-w-0">
              <h2 className="font-bold text-text">
                Kişisel bilgiler
              </h2>

              <p className="mt-1 text-xs text-text-secondary">
                Profil fotoğrafınızı ve hesap bilgilerinizi yönetin.
              </p>
            </div>

            <div className="ml-auto hidden shrink-0 items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary sm:flex">
              <FiShield size={13} />
              Güvenli profil
            </div>
          </div>

          {/* Ana içerik */}
          <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 overflow-y-auto overflow-x-hidden lg:grid-cols-[minmax(230px,0.8fr)_minmax(0,1.7fr)] lg:overflow-hidden">

            {/* Sol bölüm: Profil fotoğrafı */}
            <aside className="min-h-0 min-w-0 border-b border-border bg-background/60 p-5 sm:p-7 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:overscroll-contain">
              <div className="mb-5">
                <h3 className="text-sm font-bold text-text">
                  Profil fotoğrafı
                </h3>

                <p className="mt-1 text-xs leading-5 text-text-secondary">
                  Hesabınızda görüntülenecek fotoğrafı seçin.
                </p>
              </div>

              <UpdateProfileImage
                ref={imageRef}
                onFileChange={setHasNewImage}
              />

              <div className="mt-6 rounded-xl border border-border bg-surface p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <FiCheckCircle size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-bold text-text">
                      Fotoğraf önerisi
                    </p>

                    <p className="mt-1 text-xs leading-5 text-text-secondary">
                      Daha iyi bir görünüm için yüzünüzün net göründüğü,
                      aydınlık bir fotoğraf kullanabilirsiniz.
                    </p>
                  </div>
                </div>
              </div>
            </aside>

            {/* Sağ bölüm: Form alanları */}
            <section className="min-h-0 min-w-0 p-5 sm:p-7 lg:overflow-y-auto lg:overscroll-contain">
              <div className="mb-6">
                <h3 className="text-sm font-bold text-text">
                  Hesap bilgileri
                </h3>

                <p className="mt-1 text-xs text-text-secondary">
                  Kişisel bilgilerinizi kontrol edin ve güncelleyin.
                </p>
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2">
                {renderField(
                  "firstName",
                  "Ad",
                  "text",
                  "given-name"
                )}

                {renderField(
                  "lastName",
                  "Soyad",
                  "text",
                  "family-name"
                )}

                {renderField(
                  "phone",
                  "Telefon",
                  "tel",
                  "tel"
                )}

                {renderField(
                  "email",
                  "E-posta",
                  "email",
                  "email"
                )}

                <div className="min-w-0 sm:col-span-2">
                  <label
                    htmlFor="address"
                    className={labelClass}
                  >
                    Adres
                  </label>

                  <textarea
                    id="address"
                    name="address"
                    rows={3}
                    className={`${getInputClass("address")} resize-y`}
                    value={formik.values.address}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    disabled={loading}
                    placeholder="Adresinizi girin"
                    aria-invalid={Boolean(
                      formik.touched.address && formik.errors.address
                    )}
                    aria-describedby={
                      formik.touched.address && formik.errors.address
                        ? "address-error"
                        : undefined
                    }
                  />

                  {formik.touched.address && formik.errors.address && (
                    <p
                      id="address-error"
                      className="mt-1.5 text-xs font-medium text-red-600"
                    >
                      {formik.errors.address}
                    </p>
                  )}
                </div>

                {renderField(
                  "postCode",
                  "Posta kodu",
                  "text",
                  "postal-code"
                )}
              </div>

              {/* Bilgilendirme */}
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-primary/15 bg-primary-soft/60 p-4">
                <FiShield
                  className="mt-0.5 shrink-0 text-primary"
                  size={18}
                />

                <div className="min-w-0">
                  <p className="text-xs font-bold text-text">
                    Bilgileriniz güvende
                  </p>

                  <p className="mt-1 text-xs leading-5 text-text-secondary">
                    Hesap bilgileriniz profilinizi güncellemek amacıyla
                    kullanılır. E-posta adresiniz bu ekrandan değiştirilemez.
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Alt işlem alanı */}
          <div className="flex shrink-0 flex-col gap-3 border-t border-border bg-background/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  hasChanges ? "bg-amber-500" : "bg-emerald-500"
                }`}
              />

              <p className="truncate text-xs text-text-secondary">
                {hasChanges
                  ? "Kaydedilmemiş değişiklikleriniz var."
                  : "Tüm bilgiler güncel."}
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate(-1)}
                disabled={loading}
                className="rounded-xl border border-border bg-surface px-5 py-3 text-sm font-semibold text-text-secondary transition hover:border-primary/30 hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
              >
                İptal
              </button>

              <button
                type="submit"
                disabled={loading || !hasChanges}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-dark hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
              >
                {loading ? (
                  <>
                    <Spinner animation="border" size="sm" />
                    Kaydediliyor...
                  </>
                ) : (
                  <>
                    <FiSave size={17} />
                    Değişiklikleri kaydet
                  </>
                )}
              </button>
            </div>
          </div>
        </Form>
      </div>
    </main>
  );
};

export default UpdateProfile;

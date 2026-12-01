
import React, { useState } from "react";
import { useFormik } from "formik";
import { Form, Spinner } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import * as Yup from "yup";

import {
  BsChatHeartFill,
  BsGlobe2,
  BsShieldLockFill,
} from "react-icons/bs";

import {
  FiUser,
  FiMail,
  FiLock,
  FiPhone,
  FiMapPin,
  FiHash,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";

import { toast } from "../../../helper/swal";
import { register } from "../../../api/service/user-service";

const Register = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const initialValues = {
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    postCode: "",
  };

  const validationSchema = Yup.object({
    firstName: Yup.string().trim().required("First name is required."),
    lastName: Yup.string().trim().required("Last name is required."),
    email: Yup.string()
      .trim()
      .email("Please enter a valid email address.")
      .required("Email is required."),
    password: Yup.string()
      .min(8, "Password must be at least 8 characters.")
      .required("Password is required."),
    phone: Yup.string().trim().required("Phone number is required."),
    address: Yup.string().trim().required("Address is required."),
    postCode: Yup.string().trim().required("Post code is required."),
  });

  const onSubmit = async (values) => {
    setLoading(true);

    try {
      const response = await register({
        ...values,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
        postCode: values.postCode.trim(),
      });

      console.log("Registered user:", response.data);

      toast("You're registered successfully.", "success");
      formik.resetForm();
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Registration error:", err);

      const errorMessage =
        err.response?.data?.message ||
        "An error occurred during registration.";

      toast(errorMessage, "error");

      const fieldErrors = err.response?.data?.errors;

      if (fieldErrors && typeof fieldErrors === "object") {
        Object.entries(fieldErrors).forEach(([field, message]) => {
          if (field in initialValues) {
            formik.setFieldError(
              field,
              typeof message === "string" ? message : "Invalid value."
            );
          }
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit,
  });

  const inputClass =
    "!h-11 !rounded-xl !border-slate-200 !bg-slate-50 !pl-10 !text-sm !text-slate-800 !shadow-sm !shadow-slate-200/40 transition focus:!border-sky-400 focus:!bg-white focus:!ring-4 focus:!ring-sky-100";

  const renderInput = ({
    name,
    label,
    placeholder,
    icon: Icon,
    type = "text",
    autoComplete,
  }) => (
    <Form.Group className="mb-4 min-w-0" controlId={`register-${name}`}>
      <Form.Label className="mb-2 text-sm font-semibold text-slate-700">
        {label}
      </Form.Label>

      <div className="relative">
        <Icon
          className="absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-sky-500"
          size={17}
        />

        <Form.Control
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          {...formik.getFieldProps(name)}
          isInvalid={formik.touched[name] && !!formik.errors[name]}
          className={inputClass}
        />
      </div>

      <Form.Control.Feedback type="invalid">
        {formik.errors[name]}
      </Form.Control.Feedback>
    </Form.Group>
  );

  return (
    <div className="relative flex min-h-dvh w-full items-center justify-center overflow-x-hidden overflow-y-auto bg-gradient-to-br from-sky-50 via-white to-cyan-50 p-3 sm:p-5 lg:p-8">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-sky-200/40 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[450px] w-[450px] rounded-full bg-cyan-200/40 blur-[110px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-100/30 blur-[120px]" />

      {/* Main card */}
      <div className="relative z-10 grid min-h-0 w-full max-w-5xl shrink-0 grid-cols-1 overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-2xl shadow-slate-400/25 ring-1 ring-slate-200/60 backdrop-blur-xl md:grid-cols-2">

        {/* LEFT SIDE */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-sky-500 via-blue-500 to-cyan-500 p-8 text-white lg:flex lg:p-10">

          <div className="pointer-events-none absolute -right-20 top-10 h-64 w-64 rounded-full border border-white/15" />
          <div className="pointer-events-none absolute -right-10 top-20 h-44 w-44 rounded-full border border-white/15" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/30 bg-white/20 shadow-lg shadow-blue-900/10">
                <BsChatHeartFill size={24} />
              </div>

              <div>
                <h2 className="text-xl font-bold tracking-wide">
                  Furqan
                </h2>
                <p className="text-[10px] tracking-[0.18em] text-white/75">
                  WORLDWIDE CONNECTION
                </p>
              </div>
            </div>

            <div className="mt-16 max-w-sm">
              <h1 className="text-4xl font-bold leading-tight xl:text-5xl">
                Join our
                <span className="mt-2 block text-cyan-100">
                  connected world.
                </span>
              </h1>

              <p className="mt-5 text-sm leading-7 text-white/85">
                Create your account and connect with friends.
              </p>
            </div>
          </div>

          <div className="relative z-10 space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                <BsGlobe2 size={19} />
              </div>
              <span className="text-sm font-medium">
                Connect around the world
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                <BsShieldLockFill size={18} />
              </div>
              <span className="text-sm font-medium">
                Private conversations
              </span>
            </div>

            <p className="pt-3 text-[11px] text-white/65">
              © {new Date().getFullYear()} Furqan
            </p>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="flex min-h-0 min-w-0 items-center justify-center bg-white px-5 py-8 sm:px-9 md:px-8 lg:px-10">

          <div className="mx-auto w-full max-w-md">

            {/* Mobile logo */}
            <div className="mb-6 flex items-center justify-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-200/70">
                <BsChatHeartFill size={22} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Furqan
                </h2>
                <p className="text-[9px] font-semibold tracking-widest text-sky-600">
                  WORLDWIDE CONNECTION
                </p>
              </div>
            </div>

            {/* Heading */}
            <div className="mb-6 text-center md:text-left">
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-sky-600">
                Get started
              </p>

              <h2 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
                Create your account
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Enter your details to get started.
              </p>
            </div>

            <Form noValidate onSubmit={formik.handleSubmit}>

              {/* FIRST AND LAST NAME */}
              <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                {renderInput({
                  name: "firstName",
                  label: "First Name",
                  placeholder: "First name",
                  icon: FiUser,
                  autoComplete: "given-name",
                })}

                {renderInput({
                  name: "lastName",
                  label: "Last Name",
                  placeholder: "Last name",
                  icon: FiUser,
                  autoComplete: "family-name",
                })}
              </div>

              {/* EMAIL */}
              {renderInput({
                name: "email",
                label: "Email Address",
                placeholder: "Enter your email",
                icon: FiMail,
                type: "email",
                autoComplete: "email",
              })}

              {/* PASSWORD */}
              <Form.Group className="mb-4" controlId="register-password">
                <Form.Label className="mb-2 text-sm font-semibold text-slate-700">
                  Password
                </Form.Label>

                <div className="relative">
                  <FiLock
                    className="absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-sky-500"
                    size={17}
                  />

                  <Form.Control
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    {...formik.getFieldProps("password")}
                    isInvalid={
                      formik.touched.password && !!formik.errors.password
                    }
                    className={`${inputClass} !pr-11`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-sky-600"
                  >
                    {showPassword ? (
                      <FiEyeOff size={18} />
                    ) : (
                      <FiEye size={18} />
                    )}
                  </button>
                </div>

                <Form.Control.Feedback type="invalid">
                  {formik.errors.password}
                </Form.Control.Feedback>

                <p className="mt-1.5 text-xs text-slate-400">
                  At least 8 characters.
                </p>
              </Form.Group>

              {/* PHONE */}
              {renderInput({
                name: "phone",
                label: "Phone Number",
                placeholder: "Enter phone number",
                icon: FiPhone,
                type: "tel",
                autoComplete: "tel",
              })}

              {/* ADDRESS */}
              {renderInput({
                name: "address",
                label: "Address",
                placeholder: "Enter your address",
                icon: FiMapPin,
                autoComplete: "street-address",
              })}

              {/* POST CODE */}
              {renderInput({
                name: "postCode",
                label: "Post Code",
                placeholder: "Enter post code",
                icon: FiHash,
                autoComplete: "postal-code",
              })}

              {/* REGISTER BUTTON */}
              <button
                type="submit"
                disabled={!formik.isValid || !formik.dirty || loading}
                className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 text-sm font-bold text-white shadow-lg shadow-sky-200/70 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-300/60 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <Spinner animation="border" size="sm" />
                    Creating account...
                  </>
                ) : (
                  "Create Account"
                )}
              </button>
            </Form>

            {/* Login link */}
            <div className="mt-7 border-t border-slate-100 pt-6">
              <p className="text-center text-sm text-slate-500">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-bold text-sky-600 transition hover:text-blue-700"
                >
                  Sign in
                </Link>
              </p>
            </div>

            <div className="mt-5 flex items-center justify-center gap-2 text-slate-400">
              <BsShieldLockFill size={12} />
              <span className="text-[11px]">
                Secure sign up
              </span>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

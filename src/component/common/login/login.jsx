
import React, { useState } from "react";
import { useFormik } from "formik";
import { Form, Spinner } from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
import * as Yup from "yup";

import {
  BsChatHeartFill,
  BsShieldLockFill,
  BsGlobe2,
} from "react-icons/bs";

import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";

import { useAppDispatch } from "../../../redux/store/hooks";
import { loginProfile } from "../../../redux/store/slices/user/auth/auth_action";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [showPassword, setShowPassword] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },

    validationSchema: Yup.object({
      email: Yup.string()
        .trim()
        .email("Please enter a valid email address.")
        .required("Email is required."),
      password: Yup.string().required("Password is required."),
    }),

    onSubmit: async (values, { setSubmitting }) => {
      try {
        const success = await dispatch(loginProfile(values));

        if (success) {
          navigate("/userHome", { replace: true });
        }
      } finally {
        setSubmitting(false);
      }
    },
  });

  const inputClass =
    "!h-11 !rounded-xl !border-border !bg-background !pl-11 !text-sm !text-text !shadow-sm transition focus:!border-primary focus:!bg-surface focus:!ring-4 focus:!ring-primary-soft";

  return (
    <div className="relative flex h-full min-h-0 w-full min-w-0 flex-1 items-start justify-center overflow-x-hidden overflow-y-auto bg-background px-3 py-4 sm:px-5 sm:py-5 lg:px-7 lg:py-6">
      {/* Background decoration */}
      <div className="pointer-events-none fixed -left-32 -top-32 h-96 w-96 rounded-full bg-primary-soft/40 blur-[100px]" />

      <div className="pointer-events-none fixed -bottom-40 -right-32 h-[450px] w-[450px] rounded-full bg-primary-light/40 blur-[110px]" />

      <div className="pointer-events-none fixed left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]" />

      {/* Login card */}
      <div className="relative z-10 my-auto grid w-full max-w-4xl shrink-0 grid-cols-1 overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl shadow-slate-900/15 md:grid-cols-2">
        {/* Left panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-primary-light p-7 text-white lg:flex lg:p-8">
          {/* Decorative circles */}
          <div className="pointer-events-none absolute -right-20 top-10 h-64 w-64 rounded-full border border-white/15" />

          <div className="pointer-events-none absolute -right-10 top-20 h-44 w-44 rounded-full border border-white/15" />

          <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />

          {/* Brand and introduction */}
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/30 bg-white/20 shadow-lg">
                <BsChatHeartFill size={22} />
              </div>

              <div>
                <h2 className="text-lg font-bold tracking-wide">
                  Furqan
                </h2>

                <p className="text-[9px] tracking-[0.18em] text-white/75">
                  WORLDWIDE CONNECTION
                </p>
              </div>
            </div>

            <div className="mt-12 max-w-sm">
              <h1 className="text-3xl font-bold leading-tight xl:text-4xl">
                Stay connected.
                <span className="mt-2 block text-white/75">
                  Share your world.
                </span>
              </h1>

              <p className="mt-4 text-sm leading-6 text-white/85">
                Connect with friends and share your moments.
              </p>
            </div>
          </div>

          {/* Features */}
          <div className="relative z-10 space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                <BsGlobe2 size={18} />
              </div>

              <span className="text-sm font-medium">
                Connect around the world
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                <BsShieldLockFill size={17} />
              </div>

              <span className="text-sm font-medium">
                Private conversations
              </span>
            </div>

            <p className="pt-2 text-[10px] text-white/65">
              © {new Date().getFullYear()} Furqan
            </p>
          </div>
        </div>

        {/* Right panel */}
        <div className="flex min-w-0 items-center justify-center bg-surface px-5 py-7 sm:px-8 sm:py-8 lg:px-8">
          <div className="mx-auto w-full max-w-sm">
            {/* Mobile logo */}
            <div className="mb-5 flex items-center justify-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-dark text-white shadow-lg shadow-slate-900/10">
                <BsChatHeartFill size={20} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-text">
                  Furqan
                </h2>

                <p className="text-[9px] font-semibold tracking-widest text-primary">
                  WORLDWIDE CONNECTION
                </p>
              </div>
            </div>

            {/* Heading */}
            <div className="mb-5 text-center md:text-left">
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-primary">
                Welcome back
              </p>

              <h2 className="text-xl font-bold tracking-tight text-text sm:text-2xl">
                Sign in
              </h2>

              <p className="mt-1.5 text-xs text-text-secondary sm:text-sm">
                Enter your account details.
              </p>
            </div>

            {/* Login form */}
            <Form
              noValidate
              onSubmit={formik.handleSubmit}
              className="space-y-4"
            >
              {/* Email */}
              <Form.Group controlId="loginEmail">
                <Form.Label className="mb-1.5 text-xs font-semibold text-text sm:text-sm">
                  Email address
                </Form.Label>

                <div className="relative">
                  <FiMail
                    className="absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-primary"
                    size={17}
                  />

                  <Form.Control
                    type="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    {...formik.getFieldProps("email")}
                    isInvalid={
                      formik.touched.email && !!formik.errors.email
                    }
                    className={inputClass}
                  />
                </div>

                <Form.Control.Feedback type="invalid">
                  {formik.errors.email}
                </Form.Control.Feedback>
              </Form.Group>

              {/* Password */}
              <Form.Group controlId="loginPassword">
                <Form.Label className="mb-1.5 text-xs font-semibold text-text sm:text-sm">
                  Password
                </Form.Label>

                <div className="relative">
                  <FiLock
                    className="absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-primary"
                    size={17}
                  />

                  <Form.Control
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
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
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted transition hover:text-primary"
                  >
                    {showPassword ? (
                      <FiEyeOff size={17} />
                    ) : (
                      <FiEye size={17} />
                    )}
                  </button>
                </div>

                <Form.Control.Feedback type="invalid">
                  {formik.errors.password}
                </Form.Control.Feedback>
              </Form.Group>

              {/* Login button */}
              <button
                type="submit"
                disabled={
                  !formik.isValid ||
                  !formik.dirty ||
                  formik.isSubmitting
                }
                className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {formik.isSubmitting ? (
                  <>
                    <Spinner animation="border" size="sm" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </button>
            </Form>

            {/* Register link */}
            <div className="mt-5 border-t border-border pt-4">
              <p className="text-center text-xs text-text-secondary sm:text-sm">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="font-bold text-primary transition hover:text-primary-dark"
                >
                  Create account
                </Link>
              </p>
            </div>

            {/* Security information */}
            <div className="mt-3 flex items-center justify-center gap-2 text-text-muted">
              <BsShieldLockFill size={11} />

              <span className="text-[10px]">
                Secure sign in
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;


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

  return (
   <div className="relative flex min-h-dvh w-full items-center justify-center overflow-x-hidden overflow-y-auto bg-gradient-to-br from-sky-50 via-white to-cyan-50 p-3 sm:p-5 lg:p-8">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-sky-200/40 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[450px] w-[450px] rounded-full bg-cyan-200/40 blur-[110px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-100/30 blur-[120px]" />

      {/* Login card */}
     <div className="relative z-10 grid min-h-0 w-full max-w-5xl shrink-0 grid-cols-1 overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-2xl shadow-slate-400/25 ring-1 ring-slate-200/60 backdrop-blur-xl md:grid-cols-2">

        {/* Left panel */}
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
                <h2 className="text-xl font-bold">Furqan</h2>
                <p className="text-[10px] tracking-[0.18em] text-white/75">
                  WORLDWIDE CONNECTION
                </p>
              </div>
            </div>

            <div className="mt-16 max-w-sm">
              <h1 className="text-4xl font-bold leading-tight xl:text-5xl">
                Stay connected.
                <span className="mt-2 block text-cyan-100">
                  Share your world.
                </span>
              </h1>

              <p className="mt-5 text-sm leading-7 text-white/85">
                Connect with friends and share your moments.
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

        {/* Right panel */}
       <div className="flex min-h-0 min-w-0 items-center justify-center bg-white px-5 py-8 sm:px-10 md:px-8 lg:px-12">

          <div className="w-full max-w-sm">

            {/* Logo */}
            <div className="mb-5 flex items-center justify-center gap-3 lg:hidden">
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
                Welcome back
              </p>

              <h2 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
                Sign in
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Enter your account details.
              </p>
            </div>

            <Form
              noValidate
              onSubmit={formik.handleSubmit}
              className="space-y-5"
            >
              {/* Email */}
              <Form.Group controlId="loginEmail">
                <Form.Label className="mb-2 text-sm font-semibold text-slate-700">
                  Email address
                </Form.Label>

                <div className="relative">
                  <FiMail
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-sky-500"
                    size={18}
                  />

                  <Form.Control
                    type="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    {...formik.getFieldProps("email")}
                    isInvalid={
                      formik.touched.email && !!formik.errors.email
                    }
                    className="!h-12 !rounded-xl !border-slate-200 !bg-slate-50 !pl-11 !text-sm !text-slate-800 !shadow-sm !shadow-slate-200/40 transition focus:!border-sky-400 focus:!bg-white focus:!ring-4 focus:!ring-sky-100"
                  />
                </div>

                <Form.Control.Feedback type="invalid">
                  {formik.errors.email}
                </Form.Control.Feedback>
              </Form.Group>

              {/* Password */}
              <Form.Group controlId="loginPassword">
                <Form.Label className="mb-2 text-sm font-semibold text-slate-700">
                  Password
                </Form.Label>

                <div className="relative">
                  <FiLock
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-sky-500"
                    size={18}
                  />

                  <Form.Control
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    {...formik.getFieldProps("password")}
                    isInvalid={
                      formik.touched.password && !!formik.errors.password
                    }
                    className="!h-12 !rounded-xl !border-slate-200 !bg-slate-50 !pl-11 !pr-11 !text-sm !text-slate-800 !shadow-sm !shadow-slate-200/40 transition focus:!border-sky-400 focus:!bg-white focus:!ring-4 focus:!ring-sky-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-sky-600"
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
              </Form.Group>

              {/* Login button */}
              <button
                type="submit"
                disabled={
                  !formik.isValid ||
                  !formik.dirty ||
                  formik.isSubmitting
                }
                className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 text-sm font-bold text-white shadow-lg shadow-sky-200/70 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-300/60 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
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
            <div className="mt-7 border-t border-slate-100 pt-6">
              <p className="text-center text-sm text-slate-500">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="font-bold text-sky-600 transition hover:text-blue-700"
                >
                  Create account
                </Link>
              </p>
            </div>

            <div className="mt-5 flex items-center justify-center gap-2 text-slate-400">
              <BsShieldLockFill size={12} />
              <span className="text-[11px]">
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

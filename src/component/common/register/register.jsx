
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
    firstName: Yup.string()
      .trim()
      .required("First name is required."),
    lastName: Yup.string()
      .trim()
      .required("Last name is required."),
    email: Yup.string()
      .trim()
      .email("Please enter a valid email address.")
      .required("Email is required."),
    password: Yup.string()
      .min(8, "Password must be at least 8 characters.")
      .required("Password is required."),
    phone: Yup.string()
      .trim()
      .required("Phone number is required."),
    address: Yup.string()
      .trim()
      .required("Address is required."),
    postCode: Yup.string()
      .trim()
      .required("Post code is required."),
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
    "!h-10 !rounded-xl !border-border !bg-background !pl-10 !text-sm !text-text !shadow-sm transition focus:!border-primary focus:!bg-surface focus:!ring-4 focus:!ring-primary-soft";

  const renderInput = ({
    name,
    label,
    placeholder,
    icon: Icon,
    type = "text",
    autoComplete,
  }) => (
    <Form.Group
      className="mb-3 min-w-0"
      controlId={`register-${name}`}
    >
      <Form.Label className="mb-1.5 text-xs font-semibold text-text sm:text-sm">
        {label}
      </Form.Label>

      <div className="relative">
        <Icon
          className="absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-primary"
          size={16}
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
    <div className="relative flex h-full min-h-0 w-full min-w-0 flex-1 items-start justify-center overflow-x-hidden overflow-y-auto bg-background px-3 py-4 sm:px-5 sm:py-5 lg:px-7 lg:py-6">
      {/* Background decoration */}
      <div className="pointer-events-none fixed -left-32 -top-32 h-96 w-96 rounded-full bg-primary-soft/40 blur-[100px]" />

      <div className="pointer-events-none fixed -bottom-40 -right-32 h-[450px] w-[450px] rounded-full bg-primary-light/40 blur-[110px]" />

      <div className="pointer-events-none fixed left-1/2 top-1/2 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]" />

      {/* Main card */}
      <div className="relative z-10 my-auto grid w-full max-w-4xl shrink-0 grid-cols-1 overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl shadow-slate-900/15 md:grid-cols-2">
        {/* Left side */}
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
                Join our
                <span className="mt-2 block text-white/75">
                  connected world.
                </span>
              </h1>

              <p className="mt-4 text-sm leading-6 text-white/85">
                Create your account and connect with friends.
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

        {/* Right side */}
        <div className="flex min-w-0 items-center justify-center bg-surface px-5 py-6 sm:px-8 sm:py-7 lg:px-8">
          <div className="mx-auto w-full max-w-sm">
            {/* Mobile logo */}
            <div className="mb-5 flex items-center justify-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-dark text-white shadow-lg">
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
                Get started
              </p>

              <h2 className="text-xl font-bold tracking-tight text-text sm:text-2xl">
                Create your account
              </h2>

              <p className="mt-1.5 text-xs text-text-secondary sm:text-sm">
                Enter your details to get started.
              </p>
            </div>

            {/* Registration form */}
            <Form noValidate onSubmit={formik.handleSubmit}>
              {/* First and last name */}
              <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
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

              {/* Email */}
              {renderInput({
                name: "email",
                label: "Email Address",
                placeholder: "Enter your email",
                icon: FiMail,
                type: "email",
                autoComplete: "email",
              })}

              {/* Password */}
              <Form.Group
                className="mb-3"
                controlId="register-password"
              >
                <Form.Label className="mb-1.5 text-xs font-semibold text-text sm:text-sm">
                  Password
                </Form.Label>

                <div className="relative">
                  <FiLock
                    className="absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-primary"
                    size={16}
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

                <p className="mt-1 text-[10px] text-text-muted">
                  At least 8 characters.
                </p>
              </Form.Group>

              {/* Phone */}
              {renderInput({
                name: "phone",
                label: "Phone Number",
                placeholder: "Enter phone number",
                icon: FiPhone,
                type: "tel",
                autoComplete: "tel",
              })}

              {/* Address */}
              {renderInput({
                name: "address",
                label: "Address",
                placeholder: "Enter your address",
                icon: FiMapPin,
                autoComplete: "street-address",
              })}

              {/* Post code */}
              {renderInput({
                name: "postCode",
                label: "Post Code",
                placeholder: "Enter post code",
                icon: FiHash,
                autoComplete: "postal-code",
              })}

              {/* Register button */}
              <button
                type="submit"
                disabled={!formik.isValid || !formik.dirty || loading}
                className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-sm font-bold text-white shadow-lg shadow-primary/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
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
            <div className="mt-5 border-t border-border pt-4">
              <p className="text-center text-xs text-text-secondary sm:text-sm">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-bold text-primary transition hover:text-primary-dark"
                >
                  Sign in
                </Link>
              </p>
            </div>

            {/* Security information */}
            <div className="mt-3 flex items-center justify-center gap-2 text-text-muted">
              <BsShieldLockFill size={11} />

              <span className="text-[10px]">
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

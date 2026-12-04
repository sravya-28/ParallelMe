import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import Logo from '../components/Logo';
import Button from '../components/Button';
import AuthSidePanel from '../components/AuthSidePanel';
import {
  registerUser,
  validateEmail,
  validatePassword,
} from '../services/authService';

export function RegisterPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const errors = {};
    if (!fullName || fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }
    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;

    const passErr = validatePassword(password);
    if (passErr) errors.password = passErr;

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (!acceptedTerms) {
      errors.acceptedTerms = 'You must accept the Terms and Conditions to continue.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      const result = await registerUser({
        fullName,
        email,
        password,
        confirmPassword,
        acceptedTerms,
      });

      const redirectMessage = result.requiresEmailVerification
        ? 'Account created. Please check your inbox to verify your email before signing in.'
        : 'Registration successful! Please sign in with your new credentials.';

      setSuccessMsg(redirectMessage);
      setTimeout(() => {
        navigate('/login', {
          replace: true,
          state: { message: redirectMessage },
        });
      }, 650);
    } catch (err) {
      setFormError(err.message || 'Unable to complete registration.');
    } finally {
      setLoading(false);
    }
  };

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EFE5] text-[#292C27] flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#77796F] hover:text-[#292C27] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <AuthSidePanel mode="register" />

          <div className="bg-white border border-[#DDD7C9] rounded-2xl p-6 sm:p-10 shadow-sm flex flex-col justify-center">
            <div className="lg:hidden mb-6">
              <Link to="/">
                <Logo variant="dark" />
              </Link>
            </div>

            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#292C27]">
                Create your account
              </h1>
              <p className="mt-1.5 text-sm text-[#77796F]">
                Register to build decisions, compare scenarios, and track your real progress.
              </p>
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="mt-5 p-3.5 rounded-xl bg-[#687653]/12 border border-[#A8B395] text-[#292C27] text-sm flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-[#687653] shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="reg-fullname"
                  className="block text-sm font-medium text-[#292C27] mb-1.5"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#77796F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-fullname"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearFieldError('fullName');
                    }}
                    placeholder="Enter your full name"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F3EFE5]/50 border text-sm text-[#292C27] placeholder:text-[#77796F]/70 focus:outline-none focus:ring-2 focus:ring-[#687653]/30 focus:border-[#687653] transition-colors ${
                      fieldErrors.fullName ? 'border-red-400' : 'border-[#DDD7C9]'
                    }`}
                  />
                </div>
                {fieldErrors.fullName && (
                  <p className="mt-1.5 text-xs text-red-700">{fieldErrors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-sm font-medium text-[#292C27] mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#77796F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError('email');
                    }}
                    placeholder="Enter your email address"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F3EFE5]/50 border text-sm text-[#292C27] placeholder:text-[#77796F]/70 focus:outline-none focus:ring-2 focus:ring-[#687653]/30 focus:border-[#687653] transition-colors ${
                      fieldErrors.email ? 'border-red-400' : 'border-[#DDD7C9]'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1.5 text-xs text-red-700">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-sm font-medium text-[#292C27] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#77796F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearFieldError('password');
                    }}
                    placeholder="At least 8 characters"
                    className={`w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#F3EFE5]/50 border text-sm text-[#292C27] placeholder:text-[#77796F]/70 focus:outline-none focus:ring-2 focus:ring-[#687653]/30 focus:border-[#687653] transition-colors ${
                      fieldErrors.password ? 'border-red-400' : 'border-[#DDD7C9]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#77796F] hover:text-[#292C27] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password ? (
                  <p className="mt-1.5 text-xs text-red-700">{fieldErrors.password}</p>
                ) : (
                  <p className="mt-1 text-[11px] text-[#77796F]">
                    Minimum 8 characters required.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-confirm-password"
                  className="block text-sm font-medium text-[#292C27] mb-1.5"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#77796F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearFieldError('confirmPassword');
                    }}
                    placeholder="Re-enter your password"
                    className={`w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#F3EFE5]/50 border text-sm text-[#292C27] placeholder:text-[#77796F]/70 focus:outline-none focus:ring-2 focus:ring-[#687653]/30 focus:border-[#687653] transition-colors ${
                      fieldErrors.confirmPassword ? 'border-red-400' : 'border-[#DDD7C9]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#77796F] hover:text-[#292C27] cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1.5 text-xs text-red-700">{fieldErrors.confirmPassword}</p>
                )}
              </div>

              <div>
                <label className="inline-flex items-start gap-2.5 text-sm text-[#292C27] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => {
                      setAcceptedTerms(e.target.checked);
                      clearFieldError('acceptedTerms');
                    }}
                    className="w-4 h-4 mt-0.5 rounded border-[#DDD7C9] accent-[#687653] cursor-pointer"
                  />
                  <span className="text-xs sm:text-sm text-[#77796F] leading-snug">
                    I agree to the{' '}
                    <span className="text-[#292C27] font-medium">Terms and Conditions</span> and
                    Privacy Policy.
                  </span>
                </label>
                {fieldErrors.acceptedTerms && (
                  <p className="mt-1.5 text-xs text-red-700">{fieldErrors.acceptedTerms}</p>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="w-full mt-2"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-[#77796F]">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#687653] hover:text-[#566445] transition-colors"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Info,
} from 'lucide-react';
import Logo from '../components/Logo';
import Button from '../components/Button';
import AuthSidePanel from '../components/AuthSidePanel';
import { loginUser, validateEmail } from '../services/authService';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const registrationMessage = location.state?.message || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const errors = {};
    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;
    if (!password) {
      errors.password = 'Password is required.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setInfoNotice('');
    setSuccessMsg('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      await loginUser({ email, password, rememberMe });
      setSuccessMsg('Authentication successful. Redirecting to dashboard...');
      setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 350);
    } catch (err) {
      setFormError(err.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleOAuthNotice = () => {
    setFormError('');
    setSuccessMsg('');
    setInfoNotice(
      'Google OAuth requires Supabase credentials (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) to be configured.'
    );
  };

  const handleForgotPassword = () => {
    setFormError('');
    setSuccessMsg('');
    setInfoNotice(
      'Password reset emails are handled through Supabase Auth once connected.'
    );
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
          <AuthSidePanel mode="login" />

          <div className="bg-white border border-[#DDD7C9] rounded-2xl p-6 sm:p-10 shadow-sm flex flex-col justify-center">
            <div className="lg:hidden mb-6">
              <Link to="/">
                <Logo variant="dark" />
              </Link>
            </div>

            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#292C27]">
                Sign in to ParallelMe
              </h1>
              <p className="mt-1.5 text-sm text-[#77796F]">
                Enter your registered email and password to access your workspace.
              </p>
            </div>

            {registrationMessage && !formError && !successMsg && (
              <div
                role="status"
                className="mt-5 p-3.5 rounded-xl bg-[#687653]/12 border border-[#A8B395] text-[#292C27] text-sm flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-[#687653] shrink-0 mt-0.5" />
                <span>{registrationMessage}</span>
              </div>
            )}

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

            {infoNotice && (
              <div
                role="status"
                className="mt-5 p-3.5 rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] text-[#292C27] text-xs sm:text-sm flex items-start gap-2.5 leading-relaxed"
              >
                <Info className="w-4 h-4 text-[#687653] shrink-0 mt-0.5" />
                <span>{infoNotice}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-[#292C27] mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#77796F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({ ...prev, email: '' }));
                      }
                    }}
                    placeholder="Enter your email"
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
                  htmlFor="login-password"
                  className="block text-sm font-medium text-[#292C27] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#77796F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: '' }));
                      }
                    }}
                    placeholder="Enter your password"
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
                {fieldErrors.password && (
                  <p className="mt-1.5 text-xs text-red-700">{fieldErrors.password}</p>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-[#292C27] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-[#DDD7C9] accent-[#687653] cursor-pointer"
                  />
                  <span>Remember Me</span>
                </label>

                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-sm font-medium text-[#687653] hover:text-[#566445] transition-colors cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="w-full mt-2"
              >
                {loading ? 'Signing in...' : 'Login'}
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#DDD7C9]" />
              <span className="text-xs font-medium text-[#77796F]">OR</span>
              <div className="h-px flex-1 bg-[#DDD7C9]" />
            </div>

            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleGoogleOAuthNotice}
              className="w-full py-2.5"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              Continue with Google
            </Button>

            <p className="mt-6 text-center text-sm text-[#77796F]">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#687653] hover:text-[#566445] transition-colors"
              >
                Create an Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;

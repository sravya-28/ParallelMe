import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

/**
 * ParallelMe Authentication Service
 *
 * Strict authentication flow:
 * - Users must register before signing in.
 * - Registration validates input, creates the user record, and redirects to /login.
 * - Login verifies registered credentials before creating an authenticated session.
 * - Unauthenticated users cannot access protected routes.
 * - Ready to swap local storage handlers for Supabase Auth once env vars are provided.
 */

const SESSION_KEY = 'parallelme_auth_session';
const USERS_KEY = 'parallelme_registered_users';

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

const safeReadJson = (storage, key, fallback = null) => {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export function validateEmail(email) {
  if (!email || !email.trim()) {
    return 'Email address is required.';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return 'Please enter a valid email address.';
  }
  return '';
}

export function validatePassword(password) {
  if (!password) {
    return 'Password is required.';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  return '';
}

function getRegisteredUsers() {
  return safeReadJson(window.localStorage, USERS_KEY, []);
}

function saveRegisteredUsers(users) {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSession() {
  const localSession = safeReadJson(window.localStorage, SESSION_KEY);
  if (localSession?.user?.id) return localSession;

  const tempSession = safeReadJson(window.sessionStorage, SESSION_KEY);
  if (tempSession?.user?.id) return tempSession;

  return null;
}

export function isAuthenticated() {
  return Boolean(getSession()?.user?.id);
}

export function getCurrentUser() {
  return getSession()?.user || null;
}

function persistSession(session, rememberMe = false) {
  window.localStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
  const storage = rememberMe ? window.localStorage : window.sessionStorage;
  storage.setItem(SESSION_KEY, JSON.stringify(session));
}

/**
 * Registers a new user account.
 * Does NOT sign the user in automatically; caller redirects to /login
 * (or email verification flow when Supabase Auth is active).
 */
export async function registerUser({
  fullName,
  email,
  password,
  confirmPassword,
  acceptedTerms,
}) {
  await delay(450);

  if (!fullName || fullName.trim().length < 2) {
    throw new Error('Full name must be at least 2 characters.');
  }

  const emailError = validateEmail(email);
  if (emailError) {
    throw new Error(emailError);
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    throw new Error(passwordError);
  }

  if (password !== confirmPassword) {
    throw new Error('Passwords do not match.');
  }

  if (!acceptedTerms) {
    throw new Error('You must accept the Terms and Conditions to register.');
  }

  if (supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    });
    if (error) {
      throw new Error(error.message);
    }
    return {
      requiresEmailVerification: !data?.session,
      email: email.trim().toLowerCase(),
    };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const users = getRegisteredUsers();
  const existing = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (existing) {
    throw new Error('An account with this email already exists. Please sign in.');
  }

  const newUser = {
    id: crypto.randomUUID ? crypto.randomUUID() : `usr_${Date.now()}`,
    fullName: fullName.trim(),
    email: normalizedEmail,
    password, // Stored locally only in browser preview mode; Supabase handles secure hashing in production
    bio: '',
    focusArea: '',
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveRegisteredUsers(users);

  return {
    requiresEmailVerification: false,
    email: normalizedEmail,
  };
}

/**
 * Authenticates a previously registered user.
 */
export async function loginUser({ email, password, rememberMe = false }) {
  await delay(450);

  const emailError = validateEmail(email);
  if (emailError) {
    throw new Error(emailError);
  }

  if (!password) {
    throw new Error('Password is required.');
  }

  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) {
      throw new Error(error.message);
    }

    const sbUser = data.user;
    const publicUser = {
      id: sbUser.id,
      fullName: sbUser.user_metadata?.full_name || sbUser.email,
      email: sbUser.email,
      bio: '',
      focusArea: '',
      createdAt: sbUser.created_at || new Date().toISOString(),
    };

    const session = {
      user: publicUser,
      rememberMe,
      signedInAt: new Date().toISOString(),
    };

    persistSession(session, rememberMe);
    return session;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const users = getRegisteredUsers();
  const matched = users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!matched) {
    throw new Error('No account found for this email. Please register first.');
  }

  if (matched.password !== password) {
    throw new Error('Incorrect email or password.');
  }

  const publicUser = {
    id: matched.id,
    fullName: matched.fullName,
    email: matched.email,
    bio: matched.bio || '',
    focusArea: matched.focusArea || '',
    createdAt: matched.createdAt,
  };

  const session = {
    user: publicUser,
    rememberMe,
    signedInAt: new Date().toISOString(),
  };

  persistSession(session, rememberMe);
  return session;
}

export async function updateUserProfile(updates) {
  await delay(250);
  const session = getSession();
  if (!session?.user?.id) {
    throw new Error('Authentication required.');
  }

  const users = getRegisteredUsers();
  const idx = users.findIndex((u) => u.id === session.user.id);
  if (idx === -1) {
    throw new Error('User record not found.');
  }

  const updatedRecord = {
    ...users[idx],
    fullName: updates.fullName?.trim() || users[idx].fullName,
    bio: typeof updates.bio === 'string' ? updates.bio.trim() : users[idx].bio,
    focusArea:
      typeof updates.focusArea === 'string'
        ? updates.focusArea.trim()
        : users[idx].focusArea,
  };

  users[idx] = updatedRecord;
  saveRegisteredUsers(users);

  const updatedPublicUser = {
    id: updatedRecord.id,
    fullName: updatedRecord.fullName,
    email: updatedRecord.email,
    bio: updatedRecord.bio || '',
    focusArea: updatedRecord.focusArea || '',
    createdAt: updatedRecord.createdAt,
  };

  persistSession(
    {
      ...session,
      user: updatedPublicUser,
    },
    Boolean(session.rememberMe)
  );

  return updatedPublicUser;
}

export async function logout() {
  await delay(120);
  if (supabase) {
    await supabase.auth.signOut();
  }
  window.localStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
}

export function getAuthStatus() {
  return {
    supabaseConfigured: isSupabaseConfigured(),
    providerLabel: isSupabaseConfigured()
      ? 'Supabase Auth'
      : 'Local Browser Auth (Supabase Ready)',
  };
}

const STORAGE_KEY = 'taskboard_auth';
const MOCK_USERS_KEY = 'taskboard_mock_users';

// Frontend-first preview mode. Once the Node/Express backend is built in Phase 2,
// set VITE_USE_MOCK_AUTH=false to hit /api/auth/* endpoints directly.
const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_AUTH !== 'false';

export const DEMO_USERS = [
  {
    id: 1,
    name: 'Alex Rivera',
    email: 'alex@taskboard.dev',
    password: 'Password123!',
    role: 'Board Owner',
  },
  {
    id: 2,
    name: 'Maya Chen',
    email: 'maya@taskboard.dev',
    password: 'Password123!',
    role: 'Board Member',
  },
];

export function getStoredUsers() {
  try {
    const raw = localStorage.getItem(MOCK_USERS_KEY);
    if (!raw) {
      localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(DEMO_USERS));
      return [...DEMO_USERS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...DEMO_USERS];
  } catch {
    return [...DEMO_USERS];
  }
}

function saveStoredUsers(users) {
  localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
}

export function getStoredSession() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearStoredSession() {
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
}

function persistSession(session, rememberMe) {
  clearStoredSession();
  const target = rememberMe ? localStorage : sessionStorage;
  target.setItem(STORAGE_KEY, JSON.stringify(session));
}

function buildMockSession(user, rememberMe = true) {
  const session = {
    token: `mock-jwt.${btoa(JSON.stringify({ sub: user.id, email: user.email }))}`,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  };
  persistSession(session, rememberMe);
  return session;
}

export async function loginUser({ email, password, rememberMe = true }) {
  const normalizedEmail = email.trim().toLowerCase();

  if (!USE_MOCK_AUTH) {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalizedEmail, password }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || 'Invalid email or password.');
    }

    const session = { token: data.token, user: data.user };
    persistSession(session, rememberMe);
    return session;
  }

  await new Promise((resolve) => setTimeout(resolve, 450));

  const users = getStoredUsers();
  const matched = users.find(
    (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
  );

  if (!matched) {
    throw new Error('Invalid email or password. Try the demo credentials below.');
  }

  return buildMockSession(matched, rememberMe);
}

export async function registerUser({ name, email, password }) {
  const trimmedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (!USE_MOCK_AUTH) {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: trimmedName, email: normalizedEmail, password }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || 'Unable to create account.');
    }

    const session = { token: data.token, user: data.user };
    persistSession(session, true);
    return session;
  }

  await new Promise((resolve) => setTimeout(resolve, 500));

  const users = getStoredUsers();
  const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
  if (exists) {
    throw new Error('An account with this email already exists.');
  }

  const nextId = users.reduce((max, u) => Math.max(max, u.id), 0) + 1;
  const newUser = {
    id: nextId,
    name: trimmedName,
    email: normalizedEmail,
    password,
    role: 'Member',
  };

  saveStoredUsers([...users, newUser]);
  return buildMockSession(newUser, true);
}

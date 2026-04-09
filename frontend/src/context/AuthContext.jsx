import { createContext, useContext, useState, useEffect } from 'react';
import { auth, onAuthStateChanged, signOut, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, googleProvider, isFirebaseConfigured } from '../services/firebase';
import { syncCurrentUserProfile } from '../services/api';

const AuthContext = createContext(null);
const LOCAL_SESSION_KEY = 'mos_local_auth_session';
const LOCAL_USERS_KEY = 'mos_local_auth_users';
const ADMIN_EMAIL = 'admin@sikkim.com';
const ADMIN_PASSWORD = 'Admin@123';

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function getReadableAuthError(error) {
  const code = error?.code;

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Wrong email or password.';
    case 'auth/user-not-found':
      return 'No account exists for this email. Create an account first.';
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in was cancelled.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled in Firebase Authentication.';
    case 'auth/configuration-not-found':
      return 'Firebase Authentication is not fully configured for this project yet. Open Firebase Console, click Authentication, then Get started and enable Email/Password.';
    case 'auth/unauthorized-domain':
      return 'This app domain is not authorized in your Firebase Authentication settings.';
    case 'auth/too-many-requests':
      return 'Too many login attempts. Please wait a bit and try again.';
    default:
      return error?.message?.replace('Firebase: ', '') || 'Authentication failed.';
  }
}

function readUsers() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
    const users = Array.isArray(parsed) ? parsed : [];
    if (!users.some((user) => user.email === ADMIN_EMAIL)) {
      users.unshift({
        id: 'admin-local',
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        displayName: 'Administrator',
        photoURL: '',
        metadata: { creationTime: new Date().toISOString() },
      });
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
    }
    return users;
  } catch {
    const seeded = [{
      id: 'admin-local',
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      displayName: 'Administrator',
      photoURL: '',
      metadata: { creationTime: new Date().toISOString() },
    }];
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

function saveSession(user) {
  localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(user));
}

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    if (!isFirebaseConfigured) {
      readUsers();
      return readSession();
    }
    return null;
  });
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) return () => {};

    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);

      if (u) {
        syncCurrentUserProfile().catch(() => {});
      }
    });
    return unsub;
  }, []);

  const loginWithGoogle = async () => {
    if (isFirebaseConfigured) {
      try {
        return await signInWithPopup(auth, googleProvider);
      } catch (error) {
        throw new Error(getReadableAuthError(error));
      }
    }

    const localUser = {
      id: 'google-local',
      email: 'traveler@local.demo',
      displayName: 'Heritage Explorer',
      photoURL: '',
      provider: 'google',
      metadata: { creationTime: new Date().toISOString() },
    };
    saveSession(localUser);
    setUser(localUser);
    return localUser;
  };

  const loginWithEmail = async (email, password) => {
    const normalizedEmail = normalizeEmail(email);

    if (isFirebaseConfigured) {
      try {
        return await signInWithEmailAndPassword(auth, normalizedEmail, password);
      } catch (error) {
        throw new Error(getReadableAuthError(error));
      }
    }

    const existing = readUsers().find(
      (entry) => entry.email.toLowerCase() === normalizedEmail && entry.password === password,
    );
    if (!existing) {
      throw new Error('Invalid email or password');
    }

    const sessionUser = {
      id: existing.id,
      email: existing.email,
      displayName: existing.displayName,
      photoURL: existing.photoURL || '',
      metadata: existing.metadata || { creationTime: new Date().toISOString() },
    };
    saveSession(sessionUser);
    setUser(sessionUser);
    return sessionUser;
  };

  const registerWithEmail = async (email, password) => {
    const normalizedEmail = normalizeEmail(email);

    if (isFirebaseConfigured) {
      try {
        return await createUserWithEmailAndPassword(auth, normalizedEmail, password);
      } catch (error) {
        throw new Error(getReadableAuthError(error));
      }
    }

    const users = readUsers();
    if (users.some((entry) => entry.email.toLowerCase() === normalizedEmail)) {
      throw new Error('Account already exists');
    }

    const newUser = {
      id: `local-${Date.now()}`,
      email: normalizedEmail,
      password,
      displayName: normalizedEmail.split('@')[0],
      photoURL: '',
      metadata: { creationTime: new Date().toISOString() },
    };
    const nextUsers = [...users, newUser];
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(nextUsers));

    const sessionUser = {
      id: newUser.id,
      email: newUser.email,
      displayName: newUser.displayName,
      photoURL: newUser.photoURL,
      metadata: newUser.metadata,
    };
    saveSession(sessionUser);
    setUser(sessionUser);
    return sessionUser;
  };

  const logout = async () => {
    if (isFirebaseConfigured) {
      return signOut(auth);
    }
    localStorage.removeItem(LOCAL_SESSION_KEY);
    setUser(null);
  };

  const isAdmin = user?.email === ADMIN_EMAIL;

  return (
    <AuthContext.Provider value={{ user, loading, loginWithGoogle, loginWithEmail, registerWithEmail, logout, isAdmin, isFirebaseConfigured }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

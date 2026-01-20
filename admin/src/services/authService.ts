/**
 * Authentication Service for Admin Panel
 */

import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@config/firebase';
import { COLLECTIONS } from '@shared/types';
import type { User, LoginCredentials } from '@shared/types';

/**
 * Login admin with email and password
 */
export const login = async (credentials: LoginCredentials): Promise<User> => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      credentials.email,
      credentials.password
    );

    // Get user data from Firestore
    const userDoc = await getDoc(
      doc(db, COLLECTIONS.USERS, userCredential.user.uid)
    );

    if (!userDoc.exists()) {
      throw new Error('User data not found');
    }

    const userData = userDoc.data() as User;

    // Verify admin role
    if (userData.role !== 'admin') {
      await firebaseSignOut(auth);
      throw new Error('Unauthorized: Admin access only');
    }

    return {
      ...userData,
      id: userDoc.id,
      createdAt: new Date(userData.createdAt),
    } as User;
  } catch (error: any) {
    if (error.message.includes('Unauthorized')) {
      throw error;
    }
    throw new Error(getAuthErrorMessage(error.code));
  }
};

/**
 * Sign out current admin
 */
export const signOut = async (): Promise<void> => {
  try {
    await firebaseSignOut(auth);
  } catch (error: any) {
    throw new Error('Failed to sign out. Please try again.');
  }
};

/**
 * Get current admin user data
 */
export const getCurrentUser = async (): Promise<User | null> => {
  const firebaseUser = auth.currentUser;
  if (!firebaseUser) return null;

  try {
    const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, firebaseUser.uid));
    if (!userDoc.exists()) return null;

    const userData = userDoc.data();

    // Verify admin role
    if (userData.role !== 'admin') {
      await firebaseSignOut(auth);
      return null;
    }

    return {
      ...userData,
      id: userDoc.id,
      createdAt: new Date(userData.createdAt),
    } as User;
  } catch (error) {
    console.error('Error fetching user data:', error);
    return null;
  }
};

/**
 * Subscribe to auth state changes
 */
export const subscribeToAuthChanges = (
  callback: (user: FirebaseUser | null) => void
) => {
  return onAuthStateChanged(auth, callback);
};

/**
 * Get user-friendly error messages
 */
const getAuthErrorMessage = (errorCode: string): string => {
  switch (errorCode) {
    case 'auth/invalid-email':
      return 'Invalid email address';
    case 'auth/user-disabled':
      return 'This account has been disabled';
    case 'auth/user-not-found':
      return 'No account found with this email';
    case 'auth/wrong-password':
      return 'Incorrect password';
    case 'auth/invalid-credential':
      return 'Invalid email or password';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection';
    default:
      return 'Authentication failed. Please try again';
  }
};

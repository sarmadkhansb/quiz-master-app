/**
 * Leaderboard Service
 * Handles leaderboard operations
 */

import {
  collection,
  query,
  where,
  orderBy,
  limit as firestoreLimit,
  getDocs,
  getDoc,
  doc,
} from '@firebase/firestore';
import { db } from '@config/firebase';
import { COLLECTIONS } from '@shared/types';
import type { LeaderboardEntry } from '@shared/types';

/**
 * Get global leaderboard
 */
export const getGlobalLeaderboard = async (
  limit: number = 100
): Promise<LeaderboardEntry[]> => {
  try {
    const usersRef = collection(db, COLLECTIONS.USERS);
    const q = query(
      usersRef,
      where('role', '==', 'user'),
      orderBy('totalScore', 'desc'),
      firestoreLimit(limit)
    );

    const querySnapshot = await getDocs(q);
    const leaderboard: LeaderboardEntry[] = [];

    querySnapshot.forEach((doc, index) => {
      const data = doc.data();
      leaderboard.push({
        userId: doc.id,
        username: data.username,
        totalScore: data.totalScore || 0,
        quizzesCompleted: data.quizzesCompleted || 0,
        rank: index + 1,
      });
    });

    return leaderboard;
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    throw new Error('Failed to load leaderboard');
  }
};

/**
 * Get user's rank on the leaderboard
 */
export const getUserRank = async (userId: string): Promise<number> => {
  try {
    const usersRef = collection(db, COLLECTIONS.USERS);
    const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, userId));

    if (!userDoc.exists()) return -1;

    const userScore = userDoc.data().totalScore || 0;

    // Count how many users have a higher score
    const q = query(
      usersRef,
      where('role', '==', 'user'),
      where('totalScore', '>', userScore)
    );

    const querySnapshot = await getDocs(q);
    return querySnapshot.size + 1;
  } catch (error) {
    console.error('Error fetching user rank:', error);
    return -1;
  }
};

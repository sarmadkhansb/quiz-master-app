/**
 * Quiz Service
 * Handles quiz-related operations
 */

import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  getDoc,
  doc,
  addDoc,
  Timestamp,
  limit,
  updateDoc,
  increment,
} from '@firebase/firestore';
import { db } from '@config/firebase';
import { COLLECTIONS } from '@shared/types';
import type {
  Quiz,
  QuizQuestion,
  QuizAttempt,
  UserQuizStats,
  Answer,
} from '@shared/types';

/**
 * Get all published and currently active quizzes
 */
export const getActiveQuizzes = async (
  categoryFilter?: string
): Promise<Quiz[]> => {
  try {
    const now = new Date();
    const quizzesRef = collection(db, COLLECTIONS.QUIZZES);

    // Build query
    let q = query(
      quizzesRef,
      where('status', '==', 'published'),
      orderBy('createdAt', 'desc')
    );

    if (categoryFilter) {
      q = query(q, where('category', '==', categoryFilter));
    }

    const querySnapshot = await getDocs(q);
    const quizzes: Quiz[] = [];

    querySnapshot.forEach(doc => {
      const data = doc.data();
      const quiz: Quiz = {
        ...data,
        id: doc.id,
        createdAt: (data.createdAt as Timestamp).toDate(),
        updatedAt: (data.updatedAt as Timestamp).toDate(),
        publishedAt: data.publishedAt
          ? (data.publishedAt as Timestamp).toDate()
          : undefined,
        scheduledStartDate: data.scheduledStartDate
          ? (data.scheduledStartDate as Timestamp).toDate()
          : undefined,
        scheduledEndDate: data.scheduledEndDate
          ? (data.scheduledEndDate as Timestamp).toDate()
          : undefined,
      } as Quiz;

      // Check if quiz is within scheduled dates
      const isWithinSchedule =
        (!quiz.scheduledStartDate || quiz.scheduledStartDate <= now) &&
        (!quiz.scheduledEndDate || quiz.scheduledEndDate >= now);

      if (isWithinSchedule) {
        quizzes.push(quiz);
      }
    });

    return quizzes;
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    throw new Error('Failed to load quizzes');
  }
};

/**
 * Get quiz by ID
 */
export const getQuizById = async (quizId: string): Promise<Quiz | null> => {
  try {
    const quizDoc = await getDoc(doc(db, COLLECTIONS.QUIZZES, quizId));
    if (!quizDoc.exists()) return null;

    const data = quizDoc.data();
    return {
      ...data,
      id: quizDoc.id,
      createdAt: (data.createdAt as Timestamp).toDate(),
      updatedAt: (data.updatedAt as Timestamp).toDate(),
      publishedAt: data.publishedAt
        ? (data.publishedAt as Timestamp).toDate()
        : undefined,
      scheduledStartDate: data.scheduledStartDate
        ? (data.scheduledStartDate as Timestamp).toDate()
        : undefined,
      scheduledEndDate: data.scheduledEndDate
        ? (data.scheduledEndDate as Timestamp).toDate()
        : undefined,
    } as Quiz;
  } catch (error) {
    console.error('Error fetching quiz:', error);
    throw new Error('Failed to load quiz');
  }
};

/**
 * Get questions for a quiz
 */
export const getQuizQuestions = async (
  quizId: string
): Promise<QuizQuestion[]> => {
  try {
    const questionsRef = collection(db, COLLECTIONS.QUESTIONS);
    const q = query(
      questionsRef,
      where('quizId', '==', quizId),
      orderBy('order', 'asc')
    );

    const querySnapshot = await getDocs(q);
    const questions: QuizQuestion[] = [];

    querySnapshot.forEach(doc => {
      const data = doc.data();
      questions.push({
        ...data,
        id: doc.id,
      } as QuizQuestion);
    });

    return questions;
  } catch (error) {
    console.error('Error fetching questions:', error);
    throw new Error('Failed to load questions');
  }
};

/**
 * Submit quiz attempt
 */
export const submitQuizAttempt = async (
  userId: string,
  quizId: string,
  answers: Answer[],
  timeSpent: number
): Promise<QuizAttempt> => {
  try {
    // Calculate score
    const correctAnswers = answers.filter(a => a.isCorrect).length;
    const quiz = await getQuizById(quizId);
    if (!quiz) throw new Error('Quiz not found');

    const score = correctAnswers * quiz.pointsPerQuestion;

    // Create attempt document
    const attemptData = {
      userId,
      quizId,
      answers,
      score,
      completedAt: Timestamp.now(),
      timeSpent,
    };

    const attemptRef = await addDoc(
      collection(db, COLLECTIONS.QUIZ_ATTEMPTS),
      attemptData
    );

    // Update or create user quiz stats
    const statsQuery = query(
      collection(db, COLLECTIONS.USER_QUIZ_STATS),
      where('userId', '==', userId),
      where('quizId', '==', quizId),
      limit(1)
    );

    const statsSnapshot = await getDocs(statsQuery);

    if (statsSnapshot.empty) {
      // Create new stats
      await addDoc(collection(db, COLLECTIONS.USER_QUIZ_STATS), {
        userId,
        quizId,
        attemptCount: 1,
        bestScore: score,
        lastAttemptDate: Timestamp.now(),
      });

      // Update user's total score and quiz count
      await updateDoc(doc(db, COLLECTIONS.USERS, userId), {
        totalScore: increment(score),
        quizzesCompleted: increment(1),
      });
    } else {
      // Update existing stats
      const statsDoc = statsSnapshot.docs[0];
      const currentBestScore = statsDoc.data().bestScore;
      const scoreDifference = Math.max(0, score - currentBestScore);

      await updateDoc(statsDoc.ref, {
        attemptCount: increment(1),
        bestScore: Math.max(currentBestScore, score),
        lastAttemptDate: Timestamp.now(),
      });

      // Only update total score if this is a new best
      if (scoreDifference > 0) {
        await updateDoc(doc(db, COLLECTIONS.USERS, userId), {
          totalScore: increment(scoreDifference),
        });
      }
    }

    return {
      ...attemptData,
      id: attemptRef.id,
      completedAt: new Date(),
    } as QuizAttempt;
  } catch (error) {
    console.error('Error submitting quiz attempt:', error);
    throw new Error('Failed to submit quiz');
  }
};

/**
 * Get user's stats for a specific quiz
 */
export const getUserQuizStats = async (
  userId: string,
  quizId: string
): Promise<UserQuizStats | null> => {
  try {
    const statsQuery = query(
      collection(db, COLLECTIONS.USER_QUIZ_STATS),
      where('userId', '==', userId),
      where('quizId', '==', quizId),
      limit(1)
    );

    const statsSnapshot = await getDocs(statsQuery);
    if (statsSnapshot.empty) return null;

    const data = statsSnapshot.docs[0].data();
    return {
      ...data,
      lastAttemptDate: (data.lastAttemptDate as Timestamp).toDate(),
    } as UserQuizStats;
  } catch (error) {
    console.error('Error fetching quiz stats:', error);
    return null;
  }
};

/**
 * Get all available categories
 */
export const getCategories = async (): Promise<string[]> => {
  try {
    const quizzesRef = collection(db, COLLECTIONS.QUIZZES);
    const q = query(quizzesRef, where('status', '==', 'published'));
    const querySnapshot = await getDocs(q);

    const categoriesSet = new Set<string>();
    querySnapshot.forEach(doc => {
      const category = doc.data().category;
      if (category) categoriesSet.add(category);
    });

    return Array.from(categoriesSet).sort();
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
};

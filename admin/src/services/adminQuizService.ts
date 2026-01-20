/**
 * Admin Quiz Service
 * Handles quiz management operations for admins
 */

import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '@config/firebase';
import { COLLECTIONS } from '@shared/types';
import type {
  Quiz,
  QuizQuestion,
  QuizFormData,
  QuestionFormData,
} from '@shared/types';

/**
 * Create a new quiz
 */
export const createQuiz = async (
  adminId: string,
  quizData: QuizFormData
): Promise<string> => {
  try {
    const now = Timestamp.now();
    const docRef = await addDoc(collection(db, COLLECTIONS.QUIZZES), {
      ...quizData,
      createdBy: adminId,
      createdAt: now,
      updatedAt: now,
      questionCount: 0,
      publishedAt: quizData.status === 'published' ? now : null,
      scheduledStartDate: quizData.scheduledStartDate
        ? Timestamp.fromDate(quizData.scheduledStartDate)
        : null,
      scheduledEndDate: quizData.scheduledEndDate
        ? Timestamp.fromDate(quizData.scheduledEndDate)
        : null,
    });

    return docRef.id;
  } catch (error) {
    console.error('Error creating quiz:', error);
    throw new Error('Failed to create quiz');
  }
};

/**
 * Update an existing quiz
 */
export const updateQuiz = async (
  quizId: string,
  quizData: Partial<QuizFormData>
): Promise<void> => {
  try {
    const quizRef = doc(db, COLLECTIONS.QUIZZES, quizId);
    await updateDoc(quizRef, {
      ...quizData,
      updatedAt: Timestamp.now(),
      scheduledStartDate: quizData.scheduledStartDate
        ? Timestamp.fromDate(quizData.scheduledStartDate)
        : null,
      scheduledEndDate: quizData.scheduledEndDate
        ? Timestamp.fromDate(quizData.scheduledEndDate)
        : null,
    });
  } catch (error) {
    console.error('Error updating quiz:', error);
    throw new Error('Failed to update quiz');
  }
};

/**
 * Delete a quiz and all its questions
 */
export const deleteQuiz = async (quizId: string): Promise<void> => {
  try {
    const batch = writeBatch(db);

    // Delete quiz
    batch.delete(doc(db, COLLECTIONS.QUIZZES, quizId));

    // Delete all questions
    const questionsQuery = query(
      collection(db, COLLECTIONS.QUESTIONS),
      where('quizId', '==', quizId)
    );
    const questionsSnapshot = await getDocs(questionsQuery);
    questionsSnapshot.forEach(doc => {
      batch.delete(doc.ref);
    });

    await batch.commit();
  } catch (error) {
    console.error('Error deleting quiz:', error);
    throw new Error('Failed to delete quiz');
  }
};

/**
 * Get all quizzes created by admin
 */
export const getAdminQuizzes = async (adminId: string): Promise<Quiz[]> => {
  try {
    const q = query(
      collection(db, COLLECTIONS.QUIZZES),
      where('createdBy', '==', adminId),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const quizzes: Quiz[] = [];

    querySnapshot.forEach(doc => {
      const data = doc.data();
      quizzes.push({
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
      } as Quiz);
    });

    return quizzes;
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    throw new Error('Failed to load quizzes');
  }
};

/**
 * Add a question to a quiz
 */
export const addQuestion = async (
  quizId: string,
  questionData: QuestionFormData
): Promise<string> => {
  try {
    // Get current question count
    const quizRef = doc(db, COLLECTIONS.QUIZZES, quizId);
    const quizDoc = await getDoc(quizRef);

    if (!quizDoc.exists()) {
      throw new Error('Quiz not found');
    }

    const questionCount = quizDoc.data().questionCount || 0;

    // Add question
    const questionRef = await addDoc(collection(db, COLLECTIONS.QUESTIONS), {
      ...questionData,
      quizId,
      order: questionCount,
    });

    // Update quiz question count
    await updateDoc(quizRef, {
      questionCount: questionCount + 1,
      updatedAt: Timestamp.now(),
    });

    return questionRef.id;
  } catch (error) {
    console.error('Error adding question:', error);
    throw new Error('Failed to add question');
  }
};

/**
 * Update a question
 */
export const updateQuestion = async (
  questionId: string,
  questionData: Partial<QuestionFormData>
): Promise<void> => {
  try {
    const questionRef = doc(db, COLLECTIONS.QUESTIONS, questionId);
    await updateDoc(questionRef, questionData);

    // Update parent quiz's updatedAt
    const questionDoc = await getDoc(questionRef);
    if (questionDoc.exists()) {
      const quizId = questionDoc.data().quizId;
      await updateDoc(doc(db, COLLECTIONS.QUIZZES, quizId), {
        updatedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error('Error updating question:', error);
    throw new Error('Failed to update question');
  }
};

/**
 * Delete a question
 */
export const deleteQuestion = async (
  questionId: string,
  quizId: string
): Promise<void> => {
  try {
    // Delete question
    await deleteDoc(doc(db, COLLECTIONS.QUESTIONS, questionId));

    // Update quiz question count
    const quizRef = doc(db, COLLECTIONS.QUIZZES, quizId);
    const quizDoc = await getDoc(quizRef);

    if (quizDoc.exists()) {
      const questionCount = Math.max(0, (quizDoc.data().questionCount || 1) - 1);
      await updateDoc(quizRef, {
        questionCount,
        updatedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error('Error deleting question:', error);
    throw new Error('Failed to delete question');
  }
};

/**
 * Get all questions for a quiz
 */
export const getQuizQuestions = async (
  quizId: string
): Promise<QuizQuestion[]> => {
  try {
    const q = query(
      collection(db, COLLECTIONS.QUESTIONS),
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
 * Publish a quiz
 */
export const publishQuiz = async (quizId: string): Promise<void> => {
  try {
    const quizRef = doc(db, COLLECTIONS.QUIZZES, quizId);
    await updateDoc(quizRef, {
      status: 'published',
      publishedAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error publishing quiz:', error);
    throw new Error('Failed to publish quiz');
  }
};

/**
 * Unpublish a quiz
 */
export const unpublishQuiz = async (quizId: string): Promise<void> => {
  try {
    const quizRef = doc(db, COLLECTIONS.QUIZZES, quizId);
    await updateDoc(quizRef, {
      status: 'draft',
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error unpublishing quiz:', error);
    throw new Error('Failed to unpublish quiz');
  }
};

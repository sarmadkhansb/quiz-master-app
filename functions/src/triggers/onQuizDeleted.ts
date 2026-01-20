/**
 * Firestore Trigger: Clean up related data when a quiz is deleted
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

export const onQuizDeleted = functions.firestore
  .document('quizzes/{quizId}')
  .onDelete(async (snapshot, context) => {
    const quizId = context.params.quizId;
    const db = admin.firestore();
    const batch = db.batch();

    try {
      // Delete all questions for this quiz
      const questionsSnapshot = await db
        .collection('questions')
        .where('quizId', '==', quizId)
        .get();

      questionsSnapshot.forEach(doc => {
        batch.delete(doc.ref);
      });

      // Delete all quiz attempts for this quiz
      const attemptsSnapshot = await db
        .collection('quizAttempts')
        .where('quizId', '==', quizId)
        .get();

      attemptsSnapshot.forEach(doc => {
        batch.delete(doc.ref);
      });

      // Delete all user quiz stats for this quiz
      const statsSnapshot = await db
        .collection('userQuizStats')
        .where('quizId', '==', quizId)
        .get();

      statsSnapshot.forEach(doc => {
        batch.delete(doc.ref);
      });

      await batch.commit();

      console.log(`Successfully cleaned up data for deleted quiz: ${quizId}`);
    } catch (error) {
      console.error('Error cleaning up quiz data:', error);
    }
  });

/**
 * Cloud Function to create an admin user
 * This should be called manually or via a secure endpoint to create the first admin
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

interface CreateAdminRequest {
  email: string;
  password: string;
  username: string;
}

export const createAdminUser = functions.https.onCall(
  async (data: CreateAdminRequest, context) => {
    // For security, you might want to add additional authentication here
    // For example, requiring a secret key or restricting to specific IPs

    try {
      const { email, password, username } = data;

      // Create Firebase Auth user
      const userRecord = await admin.auth().createUser({
        email,
        password,
        emailVerified: true,
      });

      // Create user document in Firestore with admin role
      await admin
        .firestore()
        .collection('users')
        .doc(userRecord.uid)
        .set({
          email,
          username,
          role: 'admin',
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          totalScore: 0,
          quizzesCompleted: 0,
        });

      return {
        success: true,
        message: 'Admin user created successfully',
        userId: userRecord.uid,
      };
    } catch (error: any) {
      console.error('Error creating admin user:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Failed to create admin user',
        error.message
      );
    }
  }
);

/**
 * Cloud Functions for Quiz Master App
 */

import * as admin from 'firebase-admin';

// Initialize Firebase Admin
admin.initializeApp();

// Export functions
export { createAdminUser } from './api/createAdminUser';
export { onQuizDeleted } from './triggers/onQuizDeleted';

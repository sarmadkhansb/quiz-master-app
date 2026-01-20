/**
 * Main App Component
 * Handles routing and global providers
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { SnackbarProvider } from 'notistack';
import { AuthProvider } from '@contexts/AuthContext';
import { PrivateRoute } from '@components/PrivateRoute';
import { LoginPage } from '@pages/LoginPage';
import { DashboardPage } from '@pages/DashboardPage';
import { QuizzesPage } from '@pages/QuizzesPage';
import { CreateQuizPage } from '@pages/CreateQuizPage';
import { EditQuizPage } from '@pages/EditQuizPage';
import { QuizQuestionsPage } from '@pages/QuizQuestionsPage';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider maxSnack={3} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/dashboard"
                element={
                  <PrivateRoute>
                    <DashboardPage />
                  </PrivateRoute>
                }
              />
              <Route
                path="/quizzes"
                element={
                  <PrivateRoute>
                    <QuizzesPage />
                  </PrivateRoute>
                }
              />
              <Route
                path="/quizzes/create"
                element={
                  <PrivateRoute>
                    <CreateQuizPage />
                  </PrivateRoute>
                }
              />
              <Route
                path="/quizzes/:quizId/edit"
                element={
                  <PrivateRoute>
                    <EditQuizPage />
                  </PrivateRoute>
                }
              />
              <Route
                path="/quizzes/:quizId/questions"
                element={
                  <PrivateRoute>
                    <QuizQuestionsPage />
                  </PrivateRoute>
                }
              />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export default App;

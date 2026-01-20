/**
 * Quizzes Management Page - Placeholder
 * TODO: Implement quiz list with edit, delete, publish actions
 */

import { Container, Typography, Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

export const QuizzesPage = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
          <Typography variant="h4" component="h1">
            Manage Quizzes
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/quizzes/create')}>
            Create Quiz
          </Button>
        </Box>

        <Typography variant="body1" color="text.secondary">
          Quiz list coming soon...
        </Typography>
      </Box>
    </Container>
  );
};

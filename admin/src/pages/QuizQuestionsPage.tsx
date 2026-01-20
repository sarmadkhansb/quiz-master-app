/**
 * Quiz Questions Management Page - Placeholder
 * TODO: Implement questions list and add/edit/delete functionality
 */

import { Container, Typography, Box, Paper } from '@mui/material';

export const QuizQuestionsPage = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Manage Questions
        </Typography>

        <Paper sx={{ p: 3, mt: 3 }}>
          <Typography variant="body1" color="text.secondary">
            Questions management coming soon...
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

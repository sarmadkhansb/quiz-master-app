/**
 * Create Quiz Page - Placeholder
 * TODO: Implement quiz creation form with all fields
 */

import { Container, Typography, Box, Paper } from '@mui/material';

export const CreateQuizPage = () => {
  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Create New Quiz
        </Typography>

        <Paper sx={{ p: 3, mt: 3 }}>
          <Typography variant="body1" color="text.secondary">
            Quiz creation form coming soon...
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

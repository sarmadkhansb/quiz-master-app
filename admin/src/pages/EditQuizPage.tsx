/**
 * Edit Quiz Page - Placeholder
 * TODO: Implement quiz editing form
 */

import { Container, Typography, Box, Paper } from '@mui/material';

export const EditQuizPage = () => {
  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Edit Quiz
        </Typography>

        <Paper sx={{ p: 3, mt: 3 }}>
          <Typography variant="body1" color="text.secondary">
            Quiz editing form coming soon...
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

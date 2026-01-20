/**
 * Quiz Taking Screen
 * Interactive quiz interface with immediate feedback and explanations
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import {
  Text,
  Button,
  RadioButton,
  Surface,
  ActivityIndicator,
  ProgressBar,
  Card,
  IconButton,
} from 'react-native-paper';
import { useAuth } from '@contexts/AuthContext';
import { getQuizQuestions, submitQuizAttempt } from '@services/quizService';
import type { QuizQuestion, Answer } from '@shared/types';

interface QuizTakingScreenProps {
  route: {
    params: {
      quizId: string;
      quiz: any;
    };
  };
  navigation: any;
}

interface QuestionState {
  selectedAnswerIndex: number | null;
  isAnswered: boolean;
  isCorrect: boolean | null;
  showExplanation: boolean;
}

export const QuizTakingScreen: React.FC<QuizTakingScreenProps> = ({
  route,
  navigation,
}) => {
  const { quizId, quiz } = route.params;
  const { user, refreshUser } = useAuth();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questionStates, setQuestionStates] = useState<QuestionState[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [startTime] = useState(Date.now());
  const [error, setError] = useState('');

  useEffect(() => {
    loadQuestions();
  }, [quizId]);

  const loadQuestions = async () => {
    try {
      const questionsData = await getQuizQuestions(quizId);
      setQuestions(questionsData);
      setQuestionStates(
        questionsData.map(() => ({
          selectedAnswerIndex: null,
          isAnswered: false,
          isCorrect: null,
          showExplanation: false,
        }))
      );
    } catch (err: any) {
      setError(err.message || 'Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = questions[currentQuestionIndex];
  const currentState = questionStates[currentQuestionIndex];
  const progress = (currentQuestionIndex + 1) / questions.length;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  const handleAnswerSelect = (answerIndex: number) => {
    if (currentState.isAnswered) return;

    const isCorrect = answerIndex === currentQuestion.correctAnswerIndex;

    const newStates = [...questionStates];
    newStates[currentQuestionIndex] = {
      selectedAnswerIndex: answerIndex,
      isAnswered: true,
      isCorrect,
      showExplanation: true,
    };
    setQuestionStates(newStates);
  };

  const handleNext = () => {
    if (!isLastQuestion) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!user) return;

    // Check if all questions are answered
    const unanswered = questionStates.filter(state => !state.isAnswered);
    if (unanswered.length > 0) {
      setError(`Please answer all questions (${unanswered.length} remaining)`);
      return;
    }

    setSubmitting(true);
    try {
      // Prepare answers
      const answers: Answer[] = questions.map((question, index) => ({
        questionId: question.id,
        selectedIndex: questionStates[index].selectedAnswerIndex!,
        isCorrect: questionStates[index].isCorrect!,
      }));

      // Calculate time spent in seconds
      const timeSpent = Math.floor((Date.now() - startTime) / 1000);

      // Submit attempt
      const attempt = await submitQuizAttempt(
        user.id,
        quizId,
        answers,
        timeSpent
      );

      // Refresh user data to update total score
      await refreshUser();

      // Navigate to results
      navigation.replace('QuizResult', {
        attempt,
        quiz,
        questions,
        questionStates,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading quiz...</Text>
      </View>
    );
  }

  if (error && questions.length === 0) {
    return (
      <View style={styles.centered}>
        <Text variant="bodyLarge" style={styles.errorText}>
          {error}
        </Text>
        <Button onPress={() => navigation.goBack()} style={styles.button}>
          Go Back
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Surface style={styles.header}>
        <Text variant="titleMedium">
          Question {currentQuestionIndex + 1} of {questions.length}
        </Text>
        <ProgressBar progress={progress} style={styles.progressBar} />
      </Surface>

      <ScrollView style={styles.content}>
        <Card style={styles.questionCard}>
          <Card.Content>
            <Text variant="headlineSmall" style={styles.questionText}>
              {currentQuestion.questionText}
            </Text>

            <RadioButton.Group
              onValueChange={value => handleAnswerSelect(parseInt(value))}
              value={
                currentState.selectedAnswerIndex?.toString() ?? ''
              }>
              {currentQuestion.options.map((option, index) => {
                const isSelected = currentState.selectedAnswerIndex === index;
                const isCorrectAnswer =
                  index === currentQuestion.correctAnswerIndex;
                const showCorrect =
                  currentState.showExplanation && isCorrectAnswer;
                const showWrong =
                  currentState.showExplanation &&
                  isSelected &&
                  !isCorrectAnswer;

                return (
                  <Surface
                    key={index}
                    style={[
                      styles.optionSurface,
                      showCorrect && styles.correctOption,
                      showWrong && styles.wrongOption,
                    ]}>
                    <RadioButton.Item
                      label={option}
                      value={index.toString()}
                      disabled={currentState.isAnswered}
                      labelStyle={styles.optionLabel}
                    />
                  </Surface>
                );
              })}
            </RadioButton.Group>

            {currentState.showExplanation && (
              <Card style={styles.explanationCard}>
                <Card.Content>
                  <View style={styles.explanationHeader}>
                    <IconButton
                      icon={
                        currentState.isCorrect
                          ? 'check-circle'
                          : 'close-circle'
                      }
                      iconColor={currentState.isCorrect ? '#4caf50' : '#f44336'}
                      size={24}
                    />
                    <Text
                      variant="titleMedium"
                      style={[
                        styles.explanationTitle,
                        {
                          color: currentState.isCorrect ? '#4caf50' : '#f44336',
                        },
                      ]}>
                      {currentState.isCorrect ? 'Correct!' : 'Incorrect'}
                    </Text>
                  </View>
                  <Text variant="bodyMedium" style={styles.explanationText}>
                    {currentQuestion.explanation}
                  </Text>
                </Card.Content>
              </Card>
            )}
          </Card.Content>
        </Card>

        {error && (
          <Text variant="bodyMedium" style={styles.errorText}>
            {error}
          </Text>
        )}
      </ScrollView>

      <Surface style={styles.footer}>
        <View style={styles.navigationButtons}>
          <Button
            mode="outlined"
            onPress={handlePrevious}
            disabled={currentQuestionIndex === 0}>
            Previous
          </Button>

          {!isLastQuestion ? (
            <Button
              mode="contained"
              onPress={handleNext}
              disabled={!currentState.isAnswered}>
              Next
            </Button>
          ) : (
            <Button
              mode="contained"
              onPress={handleSubmitQuiz}
              loading={submitting}
              disabled={submitting}>
              Submit Quiz
            </Button>
          )}
        </View>
      </Surface>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 16,
    elevation: 2,
  },
  progressBar: {
    marginTop: 8,
    height: 8,
    borderRadius: 4,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  questionCard: {
    marginBottom: 16,
  },
  questionText: {
    marginBottom: 24,
    lineHeight: 32,
  },
  optionSurface: {
    marginBottom: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  correctOption: {
    backgroundColor: '#e8f5e9',
    borderColor: '#4caf50',
  },
  wrongOption: {
    backgroundColor: '#ffebee',
    borderColor: '#f44336',
  },
  optionLabel: {
    fontSize: 16,
  },
  explanationCard: {
    marginTop: 16,
    backgroundColor: '#f5f5f5',
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  explanationTitle: {
    fontWeight: 'bold',
  },
  explanationText: {
    lineHeight: 22,
  },
  footer: {
    padding: 16,
    elevation: 4,
  },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  loadingText: {
    marginTop: 16,
  },
  errorText: {
    color: '#d32f2f',
    textAlign: 'center',
    marginBottom: 16,
  },
  button: {
    marginTop: 16,
  },
});

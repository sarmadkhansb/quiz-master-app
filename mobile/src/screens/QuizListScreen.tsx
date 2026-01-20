/**
 * Quiz List Screen
 * Displays all available quizzes with category filtering
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  ScrollView,
} from 'react-native';
import {
  Text,
  Card,
  Chip,
  ActivityIndicator,
  Searchbar,
  Surface,
} from 'react-native-paper';
import { getActiveQuizzes, getCategories } from '@services/quizService';
import type { Quiz } from '@shared/types';

interface QuizListScreenProps {
  navigation: any;
}

export const QuizListScreen: React.FC<QuizListScreenProps> = ({
  navigation,
}) => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [filteredQuizzes, setFilteredQuizzes] = useState<Quiz[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      setError('');
      const [quizzesData, categoriesData] = await Promise.all([
        getActiveQuizzes(),
        getCategories(),
      ]);
      setQuizzes(quizzesData);
      setFilteredQuizzes(quizzesData);
      setCategories(categoriesData);
    } catch (err: any) {
      setError(err.message || 'Failed to load quizzes');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    // Filter quizzes based on category and search query
    let filtered = quizzes;

    if (selectedCategory) {
      filtered = filtered.filter(quiz => quiz.category === selectedCategory);
    }

    if (searchQuery) {
      filtered = filtered.filter(
        quiz =>
          quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          quiz.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredQuizzes(filtered);
  }, [selectedCategory, searchQuery, quizzes]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleQuizPress = (quiz: Quiz) => {
    navigation.navigate('QuizDetail', { quizId: quiz.id });
  };

  const renderQuizCard = ({ item }: { item: Quiz }) => (
    <Card style={styles.card} onPress={() => handleQuizPress(item)}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <Text variant="titleLarge" style={styles.quizTitle}>
            {item.title}
          </Text>
          <Chip mode="outlined" compact>
            {item.category}
          </Chip>
        </View>
        <Text variant="bodyMedium" style={styles.description}>
          {item.description}
        </Text>
        <View style={styles.metadata}>
          <Text variant="bodySmall" style={styles.metadataText}>
            {item.questionCount} questions
          </Text>
          <Text variant="bodySmall" style={styles.metadataText}>
            {item.pointsPerQuestion} pts/question
          </Text>
        </View>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading quizzes...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text variant="bodyLarge" style={styles.errorText}>
          {error}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Surface style={styles.header}>
        <Searchbar
          placeholder="Search quizzes..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}>
          <Chip
            mode={selectedCategory === null ? 'flat' : 'outlined'}
            selected={selectedCategory === null}
            onPress={() => setSelectedCategory(null)}
            style={styles.categoryChip}>
            All
          </Chip>
          {categories.map(category => (
            <Chip
              key={category}
              mode={selectedCategory === category ? 'flat' : 'outlined'}
              selected={selectedCategory === category}
              onPress={() => setSelectedCategory(category)}
              style={styles.categoryChip}>
              {category}
            </Chip>
          ))}
        </ScrollView>
      </Surface>

      <FlatList
        data={filteredQuizzes}
        renderItem={renderQuizCard}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.centered}>
            <Text variant="bodyLarge">No quizzes found</Text>
          </View>
        }
      />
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
  searchBar: {
    marginBottom: 12,
  },
  categoryScroll: {
    flexDirection: 'row',
  },
  categoryChip: {
    marginRight: 8,
  },
  listContent: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  quizTitle: {
    flex: 1,
    marginRight: 8,
  },
  description: {
    marginBottom: 12,
    opacity: 0.7,
  },
  metadata: {
    flexDirection: 'row',
    gap: 16,
  },
  metadataText: {
    opacity: 0.6,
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
  },
});

/**
 * Leaderboard Screen
 * Displays global rankings with username, score, and completion count
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import {
  Text,
  Card,
  Avatar,
  ActivityIndicator,
  Chip,
  Surface,
} from 'react-native-paper';
import { useAuth } from '@contexts/AuthContext';
import { getGlobalLeaderboard } from '@services/leaderboardService';
import type { LeaderboardEntry } from '@shared/types';

export const LeaderboardScreen = () => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      setError('');
      const data = await getGlobalLeaderboard(100);
      setLeaderboard(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load leaderboard');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadLeaderboard();
  };

  const getRankColor = (rank: number): string => {
    if (rank === 1) return '#FFD700'; // Gold
    if (rank === 2) return '#C0C0C0'; // Silver
    if (rank === 3) return '#CD7F32'; // Bronze
    return '#757575';
  };

  const getRankIcon = (rank: number): string => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `${rank}`;
  };

  const renderLeaderboardItem = ({ item }: { item: LeaderboardEntry }) => {
    const isCurrentUser = user?.id === item.userId;

    return (
      <Card
        style={[
          styles.card,
          isCurrentUser && styles.currentUserCard,
        ]}>
        <Card.Content style={styles.cardContent}>
          <View style={styles.rankContainer}>
            <Avatar.Text
              size={48}
              label={getRankIcon(item.rank)}
              style={[
                styles.rankAvatar,
                { backgroundColor: getRankColor(item.rank) },
              ]}
            />
          </View>

          <View style={styles.userInfo}>
            <View style={styles.nameRow}>
              <Text variant="titleMedium" style={styles.username}>
                {item.username}
              </Text>
              {isCurrentUser && (
                <Chip compact mode="outlined">
                  You
                </Chip>
              )}
            </View>
            <View style={styles.stats}>
              <Text variant="bodySmall" style={styles.statText}>
                {item.totalScore} points
              </Text>
              <Text variant="bodySmall" style={styles.statText}>
                • {item.quizzesCompleted} quizzes
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading leaderboard...</Text>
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
        <Text variant="headlineSmall">Global Leaderboard</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Top {leaderboard.length} players
        </Text>
      </Surface>

      <FlatList
        data={leaderboard}
        renderItem={renderLeaderboardItem}
        keyExtractor={item => item.userId}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.centered}>
            <Text variant="bodyLarge">No rankings yet</Text>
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
  subtitle: {
    marginTop: 4,
    opacity: 0.7,
  },
  listContent: {
    padding: 16,
  },
  card: {
    marginBottom: 12,
  },
  currentUserCard: {
    borderWidth: 2,
    borderColor: '#1976d2',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankContainer: {
    marginRight: 16,
  },
  rankAvatar: {
    fontWeight: 'bold',
  },
  userInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  username: {
    fontWeight: '600',
  },
  stats: {
    flexDirection: 'row',
    gap: 8,
  },
  statText: {
    opacity: 0.7,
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

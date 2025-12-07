import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../contexts/AuthContext';
import { useCouple } from '../contexts/CoupleContext';
import { supabase } from '../lib/supabase';
import { TransactionFeed } from '../types';

export default function HomeScreen() {
  const { profile, signOut } = useAuth();
  const { couple, partner, stats, refreshCouple } = useCouple();
  const [transactions, setTransactions] = useState<TransactionFeed[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTransactions = async () => {
    if (!couple) return;

    try {
      const { data, error } = await supabase
        .from('transaction_feed')
        .select('*')
        .eq('couple_id', couple.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setTransactions(data || []);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [couple]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refreshCouple(), fetchTransactions()]);
    setRefreshing(false);
  };

  const calculateProgress = () => {
    if (!couple) return 0;
    const xpForNextLevel = Math.pow(couple.level * 10, 2);
    const xpInCurrentLevel = couple.experience - Math.pow((couple.level - 1) * 10, 2);
    return (xpInCurrentLevel / (xpForNextLevel - Math.pow((couple.level - 1) * 10, 2))) * 100;
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'reward_soft':
        return '#4ECDC4';
      case 'reward_spicy':
        return '#FF6B6B';
      case 'reward_hot':
        return '#FF416C';
      default:
        return '#95E1D3';
    }
  };

  const formatTransactionText = (transaction: TransactionFeed) => {
    const isMe = transaction.performer_id === profile?.id;
    const name = isMe ? 'Vous' : transaction.performer_username;

    if (transaction.is_anonymous && !isMe) {
      // Mystère pour le partenaire
      const categoryName =
        transaction.category === 'reward_hot'
          ? 'HOT 🔥'
          : transaction.category === 'reward_spicy'
          ? 'SPICY 🌶️'
          : 'SOFT 💕';
      return `${name} a acheté une récompense ${categoryName} mystère pour ${Math.abs(
        transaction.amount
      )} LoveCoins`;
    }

    if (transaction.amount > 0) {
      return `${name} a gagné ${transaction.amount} LoveCoins : ${transaction.description}`;
    } else {
      return `${name} a dépensé ${Math.abs(transaction.amount)} LoveCoins : ${
        transaction.description
      }`;
    }
  };

  if (!couple || !partner) {
    return (
      <LinearGradient colors={['#FF6B9D', '#C06C84']} style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>💔</Text>
          <Text style={styles.emptyText}>En attente de votre partenaire...</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Header avec level */}
        <LinearGradient
          colors={['#FF6B9D', '#C06C84']}
          style={styles.header}
        >
          <View style={styles.levelContainer}>
            <Text style={styles.levelLabel}>Niveau {couple.level}</Text>
            <View style={styles.progressBarContainer}>
              <View
                style={[styles.progressBar, { width: `${calculateProgress()}%` }]}
              />
            </View>
            <Text style={styles.xpText}>{couple.experience} XP</Text>
          </View>

          <TouchableOpacity onPress={signOut} style={styles.logoutButton}>
            <Text style={styles.logoutText}>Déconnexion</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Duality: Les deux partenaires */}
        <View style={styles.partnersContainer}>
          {/* Partenaire de gauche (utilisateur actuel) */}
          <LinearGradient
            colors={['#667eea', '#764ba2']}
            style={styles.partnerCard}
          >
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarEmoji}>
                {profile?.username?.charAt(0).toUpperCase() || '👤'}
              </Text>
            </View>
            <Text style={styles.partnerName}>{profile?.username}</Text>
            <Text style={styles.partnerLabel}>Vous</Text>
            <View style={styles.balanceContainer}>
              <Text style={styles.loveCoinSymbol}>L</Text>
              <Text style={styles.balance}>{profile?.balance || 0}</Text>
            </View>
            <Text style={styles.balanceLabel}>LoveCoins</Text>
          </LinearGradient>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.heartContainer}>
              <Text style={styles.heartEmoji}>❤️</Text>
            </View>
          </View>

          {/* Partenaire de droite */}
          <LinearGradient
            colors={['#f093fb', '#f5576c']}
            style={styles.partnerCard}
          >
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarEmoji}>
                {partner?.username?.charAt(0).toUpperCase() || '👤'}
              </Text>
            </View>
            <Text style={styles.partnerName}>{partner?.username}</Text>
            <Text style={styles.partnerLabel}>Votre partenaire</Text>
            <View style={styles.balanceContainer}>
              <Text style={styles.loveCoinSymbol}>L</Text>
              <Text style={styles.balance}>{partner?.balance || 0}</Text>
            </View>
            <Text style={styles.balanceLabel}>LoveCoins</Text>
          </LinearGradient>
        </View>

        {/* Feed de transactions */}
        <View style={styles.feedContainer}>
          <Text style={styles.feedTitle}>Activité récente</Text>

          {transactions.length === 0 ? (
            <View style={styles.emptyFeed}>
              <Text style={styles.emptyFeedText}>
                Aucune activité pour le moment.{'\n'}
                Commencez à relever des défis ! 🎯
              </Text>
            </View>
          ) : (
            transactions.map((transaction) => (
              <View
                key={transaction.id}
                style={[
                  styles.transactionCard,
                  { borderLeftColor: getCategoryColor(transaction.category) },
                ]}
              >
                <View style={styles.transactionHeader}>
                  <Text style={styles.transactionTime}>
                    {new Date(transaction.created_at).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                  <Text
                    style={[
                      styles.transactionAmount,
                      {
                        color:
                          transaction.amount > 0
                            ? '#4ECDC4'
                            : transaction.is_anonymous
                            ? '#FF416C'
                            : '#FF6B6B',
                      },
                    ]}
                  >
                    {transaction.amount > 0 ? '+' : ''}
                    {transaction.amount} L
                  </Text>
                </View>
                <Text style={styles.transactionText}>
                  {formatTransactionText(transaction)}
                </Text>
                {transaction.is_anonymous &&
                  transaction.performer_id !== profile?.id && (
                    <View style={styles.mysteryBadge}>
                      <Text style={styles.mysteryText}>🔒 MYSTÈRE</Text>
                    </View>
                  )}
              </View>
            ))
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton}>
            <LinearGradient
              colors={['#4ECDC4', '#44A08D']}
              style={styles.actionGradient}
            >
              <Text style={styles.actionEmoji}>🎯</Text>
              <Text style={styles.actionText}>Défis</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <LinearGradient
              colors={['#FF6B6B', '#FF416C']}
              style={styles.actionGradient}
            >
              <Text style={styles.actionEmoji}>🎁</Text>
              <Text style={styles.actionText}>Boutique</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  levelContainer: {
    alignItems: 'center',
  },
  levelLabel: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 10,
  },
  progressBarContainer: {
    width: '100%',
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 5,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 5,
  },
  xpText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  logoutButton: {
    position: 'absolute',
    top: 60,
    right: 20,
  },
  logoutText: {
    color: '#FFF',
    fontSize: 14,
  },
  partnersContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 10,
  },
  partnerCard: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarEmoji: {
    fontSize: 30,
    color: '#FFF',
  },
  partnerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
  },
  partnerLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 15,
  },
  balanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  loveCoinSymbol: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFD700',
    marginRight: 5,
  },
  balance: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
  },
  balanceLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  divider: {
    width: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  heartEmoji: {
    fontSize: 20,
  },
  feedContainer: {
    padding: 20,
  },
  feedTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  emptyFeed: {
    padding: 40,
    alignItems: 'center',
  },
  emptyFeedText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    lineHeight: 24,
  },
  transactionCard: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  transactionTime: {
    fontSize: 12,
    color: '#999',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  transactionText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  mysteryBadge: {
    marginTop: 8,
    backgroundColor: 'rgba(255, 65, 108, 0.1)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  mysteryText: {
    fontSize: 12,
    color: '#FF416C',
    fontWeight: 'bold',
  },
  actionsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 15,
    paddingBottom: 40,
  },
  actionButton: {
    flex: 1,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  actionGradient: {
    padding: 20,
    alignItems: 'center',
  },
  actionEmoji: {
    fontSize: 40,
    marginBottom: 10,
  },
  actionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#FFF',
    textAlign: 'center',
  },
});

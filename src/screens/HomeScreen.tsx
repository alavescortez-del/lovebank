import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  Platform,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useCouple } from '../contexts/CoupleContext';
import { supabase } from '../lib/supabase';
import { TransactionFeed } from '../types';

const { width } = Dimensions.get('window');
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 48 : StatusBar.currentHeight || 24;

export default function HomeScreen() {
  const { profile, signOut } = useAuth();
  const { couple, partner, refreshCouple } = useCouple();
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

  const getInitials = (name: string | undefined) => {
    return name ? name.substring(0, 1).toUpperCase() : '?';
  };

  const formatTransactionText = (transaction: TransactionFeed) => {
    const isMe = transaction.performer_id === profile?.id;
    const name = isMe ? 'Vous' : transaction.performer_username;

    if (transaction.is_anonymous && !isMe) {
        return "🎁 Récompense mystère";
    }
    return transaction.description;
  };

  if (!couple) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* Background sombre et sensuel */}
      <LinearGradient
        colors={['#1a0b14', '#2d1b2e', '#1a0b14']}
        style={styles.background}
      />

      <View style={styles.container}>
        {/* Header avec Padding sécurisé */}
        <View style={styles.header}>
            <View>
                <Text style={styles.appName}>LOVEBANK</Text>
                <Text style={styles.appSubtitle}>PREMIUM COUPLE</Text>
            </View>
            <TouchableOpacity onPress={signOut} style={styles.settingsButton}>
                <Feather name="settings" size={24} color="#FFF" />
            </TouchableOpacity>
        </View>

        <ScrollView
            contentContainerStyle={styles.scrollContent}
            refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#D4AF37" />
            }
        >
            {/* La CARTE LoveBank Premium */}
            <LinearGradient
                colors={['#2C2C2C', '#1A1A1A', '#000000']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.creditCard}
            >
                {/* Effet brillant/doré sur la carte - Maintenant contenu dans la carte */}
                <View style={styles.cardShine} />
                
                <View style={styles.cardHeader}>
                    <Text style={styles.cardChip}>💳</Text>
                    <Text style={styles.cardLabel}>LOVE BANK</Text>
                </View>

                <View style={styles.cardContent}>
                    {/* MOI */}
                    <View style={styles.partnerColumn}>
                        <View style={styles.avatarRing}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>{getInitials(profile?.username)}</Text>
                            </View>
                        </View>
                        <Text style={styles.partnerName} numberOfLines={1}>{profile?.username}</Text>
                        <Text style={styles.loveAmount}>{profile?.balance} ₮</Text>
                    </View>

                    {/* COEUR CENTRAL */}
                    <View style={styles.heartContainer}>
                        <LinearGradient
                            colors={['#D4145A', '#FBB03B']}
                            style={styles.heartCircle}
                        >
                            <Text style={styles.heartIcon}>❤️</Text>
                        </LinearGradient>
                        <View style={styles.connectorLine} />
                    </View>

                    {/* PARTENAIRE */}
                    <View style={styles.partnerColumn}>
                        {partner ? (
                            <>
                                <View style={[styles.avatarRing, styles.partnerRing]}>
                                    <View style={styles.avatar}>
                                        <Text style={styles.avatarText}>{getInitials(partner.username)}</Text>
                                    </View>
                                </View>
                                <Text style={styles.partnerName} numberOfLines={1}>{partner.username}</Text>
                                <Text style={styles.loveAmount}>{partner.balance} ₮</Text>
                            </>
                        ) : (
                            <>
                                <View style={[styles.avatarRing, { borderColor: '#444' }]}>
                                    <View style={[styles.avatar, { backgroundColor: '#333' }]}>
                                        <Text style={styles.avatarText}>?</Text>
                                    </View>
                                </View>
                                <Text style={styles.inviteCode}>{couple.code_invite}</Text>
                                <Text style={styles.inviteLabel}>Code</Text>
                            </>
                        )}
                    </View>
                </View>

                {/* Footer Carte */}
                <View style={styles.cardFooter}>
                    <Text style={styles.cardNumber}>**** **** **** 6969</Text>
                    <Text style={styles.cardExpiry}>VALID THRU 12/99</Text>
                </View>
            </LinearGradient>

            {/* Niveau */}
            <View style={styles.levelContainer}>
                <View style={styles.levelInfo}>
                    <Text style={styles.levelText}>Niveau {couple.level}</Text>
                    <Text style={styles.xpText}>{couple.experience} XP</Text>
                </View>
                <View style={styles.progressBarBg}>
                    <LinearGradient
                        colors={['#D4AF37', '#FBB03B']} // Or et Ambre
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={[styles.progressBarFill, { width: `${calculateProgress()}%` }]}
                    />
                </View>
            </View>

            {/* Actions Rapides */}
            <View style={styles.actionsGrid}>
                <TouchableOpacity style={styles.actionBtn}>
                    <LinearGradient
                        colors={['#FF416C', '#FF4B2B']}
                        style={styles.actionGradient}
                    >
                        <Text style={styles.actionEmoji}>🔥</Text>
                    </LinearGradient>
                    <Text style={styles.actionLabel}>Défis Hot</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionBtn}>
                    <LinearGradient
                        colors={['#8E2DE2', '#4A00E0']}
                        style={styles.actionGradient}
                    >
                        <Text style={styles.actionEmoji}>🎲</Text>
                    </LinearGradient>
                    <Text style={styles.actionLabel}>Jeux</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionBtn}>
                    <LinearGradient
                        colors={['#11998e', '#38ef7d']}
                        style={styles.actionGradient}
                    >
                        <Text style={styles.actionEmoji}>🎁</Text>
                    </LinearGradient>
                    <Text style={styles.actionLabel}>Shop</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionBtn}>
                    <LinearGradient
                        colors={['#F2994A', '#F2C94C']}
                        style={styles.actionGradient}
                    >
                        <Text style={styles.actionEmoji}>✨</Text>
                    </LinearGradient>
                    <Text style={styles.actionLabel}>Bonus</Text>
                </TouchableOpacity>
            </View>

            {/* Feed */}
            <View style={styles.feedSection}>
                <Text style={styles.feedTitle}>Historique des plaisirs</Text>
                {transactions.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>Rien pour le moment...</Text>
                        <Text style={styles.emptySubtext}>Commencez à jouer pour remplir l'historique !</Text>
                    </View>
                ) : (
                    transactions.map((t) => (
                        <View key={t.id} style={styles.transactionItem}>
                            <View style={[styles.iconBox, { backgroundColor: t.amount > 0 ? 'rgba(76, 217, 100, 0.1)' : 'rgba(255, 59, 48, 0.1)' }]}>
                                <Text>{t.amount > 0 ? '💎' : '🔥'}</Text>
                            </View>
                            <View style={styles.transactionDetails}>
                                <Text style={styles.transactionDesc}>{formatTransactionText(t)}</Text>
                                <Text style={styles.transactionDate}>
                                    {new Date(t.created_at).toLocaleDateString('fr-FR', { weekday: 'short', hour: '2-digit', minute:'2-digit' })}
                                </Text>
                            </View>
                            <Text style={[styles.transactionValue, { color: t.amount > 0 ? '#4CD964' : '#FF3B30' }]}>
                                {t.amount > 0 ? '+' : ''}{t.amount}
                            </Text>
                        </View>
                    ))
                )}
            </View>

        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#1a0b14',
  },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  container: {
    flex: 1,
    paddingTop: STATUSBAR_HEIGHT + 10, // Padding dynamique + marge
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a0b14',
  },
  loadingText: {
    color: '#D4AF37',
    fontSize: 16,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 25, // Un peu plus d'espace sous le header
  },
  appName: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 1,
    fontFamily: Platform.OS === 'ios' ? 'Didot' : 'serif',
  },
  appSubtitle: {
    fontSize: 10,
    color: '#D4AF37',
    letterSpacing: 3,
    fontWeight: '600',
    marginTop: 2,
  },
  settingsButton: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
  },

  // Credit Card
  creditCard: {
    marginHorizontal: 20,
    height: 220,
    borderRadius: 20,
    padding: 24,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    justifyContent: 'space-between',
    overflow: 'hidden', // Empêche le reflet de sortir
  },
  cardShine: {
    position: 'absolute',
    top: -50,
    left: -50,
    width: 200,
    height: 200,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 100,
    transform: [{ scaleX: 2 }],
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardChip: {
    fontSize: 32,
  },
  cardLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  partnerColumn: {
    alignItems: 'center',
    flex: 1,
  },
  avatarRing: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: '#D4AF37',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  partnerRing: {
    borderColor: '#FBB03B',
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  partnerName: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  loveAmount: {
    color: '#D4AF37',
    fontSize: 16,
    fontWeight: 'bold',
  },
  heartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    zIndex: 10,
  },
  heartCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF416C',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
  },
  heartIcon: {
    fontSize: 18,
  },
  connectorLine: {
    position: 'absolute',
    height: 2,
    width: 120,
    backgroundColor: 'rgba(255,255,255,0.1)',
    zIndex: -1,
  },
  inviteCode: {
    color: '#FF3B30',
    fontWeight: 'bold',
    fontSize: 14,
  },
  inviteLabel: {
    color: '#666',
    fontSize: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  cardNumber: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    letterSpacing: 2,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  cardExpiry: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 10,
  },

  // Level
  levelContainer: {
    marginHorizontal: 24,
    marginBottom: 30,
  },
  levelInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  levelText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  xpText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },

  // Actions
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  actionBtn: {
    alignItems: 'center',
    width: width / 4 - 20,
  },
  actionGradient: {
    width: 56,
    height: 56,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#FFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  actionEmoji: {
    fontSize: 24,
  },
  actionLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '500',
  },

  // Feed
  feedSection: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    minHeight: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 10,
  },
  feedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a0b14',
    marginBottom: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  emptySubtext: {
    color: '#999',
    fontSize: 14,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDesc: {
    color: '#1a0b14',
    fontWeight: '600',
    fontSize: 14,
    marginBottom: 2,
  },
  transactionDate: {
    color: '#999',
    fontSize: 12,
  },
  transactionValue: {
    fontWeight: 'bold',
    fontSize: 16,
  },
});
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Share,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCouple } from '../contexts/CoupleContext';
import { useAuth } from '../contexts/AuthContext';

export default function PairingScreen() {
  const { createCouple, joinCouple } = useCouple();
  const { refreshProfile, signOut } = useAuth();
  const [mode, setMode] = useState<'choose' | 'create' | 'join'>('choose');
  const [inviteCode, setInviteCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      Alert.alert('Déconnexion', 'Vous avez été déconnecté avec succès');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const handleCreateCouple = async () => {
    setLoading(true);
    try {
      const result = await createCouple();
      setGeneratedCode(result.invite_code);
      setMode('create');
      // On ne refresh PAS le profil ici pour laisser l'utilisateur voir le code
      // Le refresh se fera quand il cliquera sur "Continuer"
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Impossible de créer le couple');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinCouple = async () => {
    if (!inviteCode || inviteCode.length < 4) {
      Alert.alert('Erreur', 'Veuillez entrer un code valide');
      return;
    }

    setLoading(true);
    try {
      await joinCouple(inviteCode);
      await refreshProfile();
      Alert.alert('Succès !', 'Vous êtes maintenant connecté à votre partenaire 💕');
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Code invalide ou couple complet');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Rejoins-moi sur LoveBank avec le code : ${generatedCode}\n\nPimentons notre relation ensemble ! 🔥💕`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (mode === 'create' && generatedCode) {
    return (
      <LinearGradient
        colors={['#FF6B9D', '#C06C84', '#6C5B7B']}
        style={styles.container}
      >
        <View style={styles.content}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleSignOut}
          >
            <Text style={styles.logoutText}>Se déconnecter</Text>
          </TouchableOpacity>

          <Text style={styles.emoji}>💑</Text>
          <Text style={styles.title}>Couple créé !</Text>
          <Text style={styles.subtitle}>
            Partagez ce code avec votre partenaire
          </Text>

          <View style={styles.codeContainer}>
            <Text style={styles.code}>{generatedCode}</Text>
          </View>

          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <LinearGradient
              colors={['#FF416C', '#FF4B2B']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonText}>📤 Partager le code</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.shareButton, { marginTop: 15 }]} 
            onPress={() => {
              Alert.alert(
                'Continuer seul(e) ?',
                'Vous pourrez toujours inviter votre partenaire plus tard depuis les paramètres.',
                [
                  { text: 'Annuler', style: 'cancel' },
                  { 
                    text: 'Continuer', 
                    onPress: () => {
                      // Force un refresh du profil pour déclencher la navigation
                      refreshProfile();
                    }
                  }
                ]
              );
            }}
          >
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.3)', 'rgba(255, 255, 255, 0.2)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonText}>➡️ Continuer sans partenaire</Text>
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.waitingText}>
            💡 Votre partenaire pourra vous rejoindre à tout moment avec ce code
          </Text>
        </View>
      </LinearGradient>
    );
  }

  if (mode === 'join') {
    return (
      <LinearGradient
        colors={['#FF6B9D', '#C06C84', '#6C5B7B']}
        style={styles.container}
      >
        <View style={styles.content}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setMode('choose')}
          >
            <Text style={styles.backText}>← Retour</Text>
          </TouchableOpacity>

          <Text style={styles.emoji}>💕</Text>
          <Text style={styles.title}>Rejoindre un couple</Text>
          <Text style={styles.subtitle}>
            Entrez le code partagé par votre partenaire
          </Text>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.codeInput}
              placeholder="CODE"
              placeholderTextColor="rgba(255, 255, 255, 0.5)"
              value={inviteCode}
              onChangeText={(text) => setInviteCode(text.toUpperCase())}
              autoCapitalize="characters"
              maxLength={6}
            />
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={handleJoinCouple}
            disabled={loading}
          >
            <LinearGradient
              colors={['#FF416C', '#FF4B2B']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Connexion...' : 'Rejoindre'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  // Mode "choose"
  return (
    <LinearGradient
      colors={['#FF6B9D', '#C06C84', '#6C5B7B', '#355C7D']}
      style={styles.container}
    >
      <View style={styles.content}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleSignOut}
        >
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>

        <Text style={styles.emoji}>❤️</Text>
        <Text style={styles.title}>Connectez-vous à votre partenaire</Text>
        <Text style={styles.subtitle}>
          Commencez votre aventure amoureuse ensemble
        </Text>

        <View style={styles.options}>
          <TouchableOpacity
            style={styles.optionCard}
            onPress={handleCreateCouple}
            disabled={loading}
          >
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.1)']}
              style={styles.cardGradient}
            >
              <Text style={styles.optionEmoji}>🎯</Text>
              <Text style={styles.optionTitle}>Créer un couple</Text>
              <Text style={styles.optionDescription}>
                Générez un code et invitez votre partenaire
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionCard}
            onPress={() => setMode('join')}
          >
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.1)']}
              style={styles.cardGradient}
            >
              <Text style={styles.optionEmoji}>🔗</Text>
              <Text style={styles.optionTitle}>Rejoindre un couple</Text>
              <Text style={styles.optionDescription}>
                Utilisez le code de votre partenaire
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: 30,
  },
  backText: {
    color: '#FFF',
    fontSize: 16,
  },
  logoutButton: {
    position: 'absolute',
    top: 60,
    right: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  logoutText: {
    color: '#FFF',
    fontSize: 14,
  },
  emoji: {
    fontSize: 80,
    textAlign: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 40,
  },
  options: {
    gap: 20,
  },
  optionCard: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  cardGradient: {
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  optionEmoji: {
    fontSize: 50,
    marginBottom: 15,
  },
  optionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 8,
  },
  optionDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  codeContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    padding: 30,
    marginVertical: 30,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  code: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
    letterSpacing: 8,
  },
  inputContainer: {
    marginBottom: 30,
  },
  codeInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 15,
    padding: 20,
    fontSize: 32,
    color: '#FFF',
    textAlign: 'center',
    fontWeight: 'bold',
    letterSpacing: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  button: {
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#FF416C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  shareButton: {
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#FF416C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  buttonGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  waitingText: {
    textAlign: 'center',
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    marginTop: 20,
  },
});

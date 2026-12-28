import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDecks } from '../../context/DeckContext';
import { useTheme } from '../../context/ThemeContext';
import { CardStatsHeader } from '../../components/CardStatsHeader';
import { YuGiOhCard } from '../../types';
import { styles } from '../../styles/CardDetailScreen.styles';

export default function CardDetailScreen() {
  const { id, deckId } = useLocalSearchParams<{ id: string; deckId?: string }>();
  const { addCardToDeck, getDeckById } = useDecks();
  const { colors } = useTheme();

  const [card, setCard] = useState<YuGiOhCard | null>(null);
  const [loading, setLoading] = useState(true);

  const activeDeck = deckId ? getDeckById(deckId) : undefined;

  useEffect(() => {
    const fetchCardDetail = async () => {
      try {
        setLoading(true);
        const res = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?id=${id}`);
        const json = await res.json();
        setCard(json.data?.[0] || null);
      } catch {
        setCard(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchCardDetail();
  }, [id]);

  const handleAddToDeck = () => {
    if (!card) return;
    if (!deckId) {
      Alert.alert(
        'Kies eerst een deck',
        'Open eerst een deck en tik op "Kaarten toevoegen" om deze kaart toe te voegen.'
      );
      return;
    }
    addCardToDeck(deckId, card);
    Alert.alert('Toegevoegd', `${card.name} is toegevoegd aan ${activeDeck?.name}!`);
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!card) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.subtext }]}>
          Kaart niet gevonden.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <CardStatsHeader card={card} />

      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Beschrijving
        </Text>
        <Text style={[styles.description, { color: colors.subtext }]}>
          {card.desc}
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.addBtn, { backgroundColor: colors.primary }]}
        onPress={handleAddToDeck}
      >
        <Ionicons name="add" size={20} color="#FFFFFF" />
        <Text style={styles.addBtnText}>
          {activeDeck ? `Toevoegen aan ${activeDeck.name}` : 'Toevoegen aan deck'}
        </Text>
      </TouchableOpacity>

      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Kaartinformatie
        </Text>
        <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
          <Text style={[styles.infoLabel, { color: colors.subtext }]}>Kaart ID</Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>{card.id}</Text>
        </View>
        <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
          <Text style={[styles.infoLabel, { color: colors.subtext }]}>Type</Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>{card.type}</Text>
        </View>
        <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
          <Text style={[styles.infoLabel, { color: colors.subtext }]}>
            Ras / Eigenschap
          </Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>{card.race}</Text>
        </View>
        {card.attribute && (
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Text style={[styles.infoLabel, { color: colors.subtext }]}>
              Attribute
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {card.attribute}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
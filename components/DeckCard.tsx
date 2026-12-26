import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Deck } from '../types';
import { styles } from '@/styles/DeckCard.styles';

interface DeckCardProps {
  deck: Deck;
  onPress: () => void;
}

export const DeckCard: React.FC<DeckCardProps> = ({ deck, onPress }) => {
  const mainCount = deck.cards
    .filter((c) => c.section === 'main')
    .reduce((sum, c) => sum + c.quantity, 0);
  const extraCount = deck.cards
    .filter((c) => c.section === 'extra')
    .reduce((sum, c) => sum + c.quantity, 0);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <Image
        source={{
          uri:
            deck.coverImage ||
            'https://images.ygoprodeck.com/images/cards_small/89631139.jpg',
        }}
        style={styles.image}
      />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {deck.name}
        </Text>
        <Text style={styles.subtitle}>Laatst aangepast: {deck.updatedAt}</Text>
        <View style={styles.counts}>
          <View style={styles.countBadge}>
            <Ionicons name="albums" size={14} color="#8B5A2B" />
            <Text style={styles.countText}>{mainCount}/60 Main</Text>
          </View>
          <View style={styles.countBadge}>
            <Ionicons name="layers" size={14} color="#6D28D9" />
            <Text style={styles.countText}>{extraCount}/15 Extra</Text>
          </View>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
    </TouchableOpacity>
  );
};
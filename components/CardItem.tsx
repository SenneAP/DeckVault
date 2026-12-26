import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { YuGiOhCard } from '../types';
import { styles } from '../styles/CardItem.styles'

interface CardItemProps {
  card: YuGiOhCard;
  onPress?: () => void;
  onAdd?: () => void;
}

export const CardItem: React.FC<CardItemProps> = ({ card, onPress, onAdd }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <Image
        source={{ uri: card.card_images[0]?.image_url_small }}
        style={styles.image}
      />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {card.name}
        </Text>
        <Text style={styles.meta}>
          {card.type} • {card.race}
        </Text>
        {card.atk !== undefined && (
          <View style={styles.stats}>
            <Text style={styles.statText}>LVL {card.level ?? '-'}</Text>
            <Text style={styles.statText}>ATK {card.atk}</Text>
            <Text style={styles.statText}>DEF {card.def ?? '-'}</Text>
          </View>
        )}
      </View>
      {onAdd && (
        <TouchableOpacity style={styles.addBtn} onPress={onAdd}>
          <Ionicons name="add" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};
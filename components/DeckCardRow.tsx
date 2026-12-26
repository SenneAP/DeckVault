import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DeckCardEntry } from '../types';
import { styles } from '@/styles/DeckCardRow.styles';

interface DeckCardRowProps {
  item: DeckCardEntry;
  onPress: () => void;
  onChangeQuantity: (delta: number) => void;
}

export const DeckCardRow: React.FC<DeckCardRowProps> = ({
  item,
  onPress,
  onChangeQuantity,
}) => (
  <TouchableOpacity style={styles.row} activeOpacity={0.7} onPress={onPress}>
    <Image
      source={{ uri: item.card.card_images[0]?.image_url_small }}
      style={styles.thumb}
    />
    <View style={styles.info}>
      <Text style={styles.name} numberOfLines={1}>
        {item.card.name}
      </Text>
      <Text style={styles.meta} numberOfLines={1}>
        {item.card.type} • {item.card.race}
      </Text>
    </View>
    <View style={styles.stepper}>
      <TouchableOpacity
        onPress={() => onChangeQuantity(-1)}
        style={styles.stepBtn}
      >
        <Ionicons name="remove" size={16} color="#111827" />
      </TouchableOpacity>
      <Text style={styles.qty}>{item.quantity}</Text>
      <TouchableOpacity
        onPress={() => onChangeQuantity(1)}
        style={styles.stepBtn}
      >
        <Ionicons name="add" size={16} color="#111827" />
      </TouchableOpacity>
    </View>
  </TouchableOpacity>
);
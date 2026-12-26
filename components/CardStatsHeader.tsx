import React from 'react';
import { View, Text, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { YuGiOhCard } from '../types';
import { styles } from '@/styles/CardStatsHeader.styles';

interface CardStatsHeaderProps {
  card: YuGiOhCard;
}

export const CardStatsHeader: React.FC<CardStatsHeaderProps> = ({ card }) => (
  <View style={styles.topRow}>
    <Image
      source={{ uri: card.card_images[0]?.image_url }}
      style={styles.cardImage}
      resizeMode="contain"
    />
    <View style={styles.headerInfo}>
      <Text style={styles.title}>{card.name}</Text>
      <Text style={styles.typeSubtitle}>{card.type}</Text>

      {card.atk !== undefined && (
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Ionicons name="star" size={16} color="#F59E0B" />
            <Text style={styles.statValue}>{card.level ?? '-'}</Text>
            <Text style={styles.statLabel}>Level</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="flash" size={16} color="#374151" />
            <Text style={styles.statValue}>{card.atk}</Text>
            <Text style={styles.statLabel}>ATK</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="shield" size={16} color="#374151" />
            <Text style={styles.statValue}>{card.def ?? '-'}</Text>
            <Text style={styles.statLabel}>DEF</Text>
          </View>
        </View>
      )}

      <View style={styles.badgeRow}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{card.race}</Text>
        </View>
        {card.attribute && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{card.attribute}</Text>
          </View>
        )}
      </View>
    </View>
  </View>
);
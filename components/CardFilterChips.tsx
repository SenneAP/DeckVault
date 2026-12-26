import React from 'react';
import { ScrollView, TouchableOpacity, Text, View } from 'react-native';
import { styles } from '../styles/CardFilter.styles'

export interface CardFilterOption {
  label: string;
  apiType: string;
}

export const CARD_FILTERS: CardFilterOption[] = [
  { label: 'Alle', apiType: '' },
  { label: 'Monster', apiType: 'Effect Monster' },
  { label: 'Spell', apiType: 'Spell Card' },
  { label: 'Trap', apiType: 'Trap Card' },
  { label: 'Fusion', apiType: 'Fusion Monster' },
  { label: 'Synchro', apiType: 'Synchro Monster' },
  { label: 'XYZ', apiType: 'XYZ Monster' },
  { label: 'Link', apiType: 'Link Monster' },
];

interface CardFilterChipsProps {
  selected: CardFilterOption;
  onSelect: (filter: CardFilterOption) => void;
}

export const CardFilterChips: React.FC<CardFilterChipsProps> = ({
  selected,
  onSelect,
}) => (
  <View style={styles.container}>
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
    >
      {CARD_FILTERS.map((filter) => {
        const isActive = selected.label === filter.label;
        return (
          <TouchableOpacity
            key={filter.label}
            style={[styles.chip, isActive && styles.chipActive]}
            onPress={() => onSelect(filter)}
          >
            <Text style={[styles.text, isActive && styles.textActive]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  </View>
);
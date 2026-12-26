import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  SectionList
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDecks } from '../../context/DeckContext';
import { DeckCardRow } from '../../components/DeckCardRow';
import { styles } from '@/styles/DeckDetailScreen.styles';

export default function DeckDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getDeckById, updateCardQuantity } = useDecks();
  const [activeTab, setActiveTab] = useState<'main' | 'extra'>('main');

  const deck = getDeckById(id);

  if (!deck) {
    return (
      <View style={styles.center}>
        <Text>Deck niet gevonden.</Text>
      </View>
    );
  }

  const mainCards = deck.cards.filter((c) => c.section === 'main');
  const extraCards = deck.cards.filter((c) => c.section === 'extra');
  const mainCount = mainCards.reduce((sum, c) => sum + c.quantity, 0);
  const extraCount = extraCards.reduce((sum, c) => sum + c.quantity, 0);

  const monsterCards = mainCards.filter(
    (c) => !c.card.type.includes('Spell') && !c.card.type.includes('Trap')
  );
  const spellCards = mainCards.filter((c) => c.card.type.includes('Spell'));
  const trapCards = mainCards.filter((c) => c.card.type.includes('Trap'));

  const mainSections = [
    { title: 'Monsters', color: '#D97706', data: monsterCards },
    { title: 'Spells', color: '#059669', data: spellCards },
    { title: 'Traps', color: '#BE185D', data: trapCards },
  ]
    .filter((s) => s.data.length > 0)
    .map((s) => ({
      ...s,
      count: s.data.reduce((sum, c) => sum + c.quantity, 0),
    }));

  const openCard = (cardId: number) =>
    router.push({
      pathname: '/cards/[id]',
      params: { id: cardId.toString(), deckId: deck.id },
    });

  return (
    <View style={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.title}>{deck.name}</Text>
        <Text style={styles.subtitle}>
          Main Deck: {mainCount}/60 • Extra Deck: {extraCount}/15
        </Text>
      </View>

      <TouchableOpacity
        style={styles.addCardsBtn}
        onPress={() =>
          router.push({ pathname: '/(tabs)/cards', params: { deckId: deck.id } })
        }
      >
        <Ionicons name="add" size={20} color="#FFFFFF" />
        <Text style={styles.addCardsText}>Kaarten toevoegen</Text>
      </TouchableOpacity>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'main' && styles.tabBtnActive]}
          onPress={() => setActiveTab('main')}
        >
          <Text style={[styles.tabText, activeTab === 'main' && styles.tabTextActive]}>
            Main Deck ({mainCount})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'extra' && styles.tabBtnActive]}
          onPress={() => setActiveTab('extra')}
        >
          <Text style={[styles.tabText, activeTab === 'extra' && styles.tabTextActive]}>
            Extra Deck ({extraCount})
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'main' ? (
        <SectionList
          sections={mainSections}
          keyExtractor={(item) => item.card.id.toString()}
          renderItem={({ item }) => (
            <DeckCardRow
              item={item}
              onPress={() => openCard(item.card.id)}
              onChangeQuantity={(delta) =>
                updateCardQuantity(deck.id, item.card.id, delta)
              }
            />
          )}
          renderSectionHeader={({ section: { title, count, color } }) => (
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionDot, { backgroundColor: color }]} />
              <Text style={styles.sectionTitle}>
                {title} ({count})
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Nog geen kaarten in je Main Deck.
            </Text>
          }
          contentContainerStyle={{ paddingBottom: 24 }}
          stickySectionHeadersEnabled={false}
        />
      ) : (
        <FlatList
          data={extraCards}
          keyExtractor={(item) => item.card.id.toString()}
          renderItem={({ item }) => (
            <DeckCardRow
              item={item}
              onPress={() => openCard(item.card.id)}
              onChangeQuantity={(delta) =>
                updateCardQuantity(deck.id, item.card.id, delta)
              }
            />
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Nog geen kaarten in je Extra Deck.
            </Text>
          }
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </View>
  );
}
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  SectionList,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDecks } from '../../context/DeckContext';
import { DeckCardRow } from '../../components/DeckCardRow';
import { EditDeckModal } from '../../components/EditDeckModal';
import { exportDeckToPdf } from '../../lib/deckPdf';
import { styles } from '../../styles/DeckDetailScreen.styles';

export default function DeckDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getDeckById, updateCardQuantity, updateDeck } = useDecks();

  const [activeTab, setActiveTab] = useState<'main' | 'extra'>('main');
  const [editVisible, setEditVisible] = useState(false);
  const [exporting, setExporting] = useState(false);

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

  const handleExportPdf = async () => {
    setExporting(true);
    await exportDeckToPdf(deck);
    setExporting(false);
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.headerCard,
          { flexDirection: 'row', alignItems: 'center', gap: 12 },
        ]}
      >
        <Image
          source={{
            uri:
              deck.coverImage ||
              'https://images.ygoprodeck.com/images/cards_small/89631139.jpg',
          }}
          style={{
            width: 60,
            height: 60,
            borderRadius: 10,
            backgroundColor: '#F3F4F6',
          }}
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>
            {deck.name}
          </Text>
          <Text style={styles.subtitle}>
            Main Deck: {mainCount}/60 • Extra Deck: {extraCount}/15
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setEditVisible(true)}
          style={{
            padding: 8,
            borderRadius: 10,
            backgroundColor: '#EFF6FF',
          }}
        >
          <Ionicons name="pencil" size={20} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
        <TouchableOpacity
          style={[styles.addCardsBtn, { flex: 1, marginBottom: 0 }]}
          onPress={() =>
            router.push({ pathname: '/(tabs)/cards', params: { deckId: deck.id } })
          }
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addCardsText}>Kaarten toevoegen</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleExportPdf}
          disabled={exporting}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#FFFFFF',
            borderRadius: 12,
            height: 46,
            paddingHorizontal: 14,
            gap: 6,
            borderWidth: 1,
            borderColor: '#E5E7EB',
          }}
        >
          {exporting ? (
            <ActivityIndicator size="small" color="#007AFF" />
          ) : (
            <Ionicons name="document-text-outline" size={20} color="#007AFF" />
          )}
          <Text style={{ color: '#007AFF', fontSize: 15, fontWeight: '700' }}>
            PDF
          </Text>
        </TouchableOpacity>
      </View>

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

      <EditDeckModal
        visible={editVisible}
        initialName={deck.name}
        initialImage={deck.coverImage}
        onClose={() => setEditVisible(false)}
        onSave={(newName, newImage) => updateDeck(deck.id, newName, newImage)}
      />
    </View>
  );
}
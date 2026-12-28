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
import { useTheme } from '../../context/ThemeContext';
import { DeckCardRow } from '../../components/DeckCardRow';
import { EditDeckModal } from '../../components/EditDeckModal';
import { exportDeckToPdf } from '../../lib/deckPdf';
import { styles } from '../../styles/DeckDetailScreen.styles';

export default function DeckDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getDeckById, updateCardQuantity, updateDeck } = useDecks();
  const { colors, isDark } = useTheme();

  const [activeTab, setActiveTab] = useState<'main' | 'extra'>('main');
  const [editVisible, setEditVisible] = useState(false);
  const [exporting, setExporting] = useState(false);

  const deck = getDeckById(id);

  if (!deck) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Deck niet gevonden.</Text>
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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.headerCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          },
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
            backgroundColor: colors.border,
          }}
        />
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {deck.name}
          </Text>
          <Text style={[styles.subtitle, { color: colors.subtext }]}>
            Main Deck: {mainCount}/60 • Extra Deck: {extraCount}/15
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setEditVisible(true)}
          style={{
            padding: 8,
            borderRadius: 10,
            backgroundColor: isDark ? '#1E3A5F' : '#EFF6FF',
          }}
        >
          <Ionicons name="pencil" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
        <TouchableOpacity
          style={[
            styles.addCardsBtn,
            { backgroundColor: colors.primary, flex: 1, marginBottom: 0 },
          ]}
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
            backgroundColor: colors.card,
            borderRadius: 12,
            height: 46,
            paddingHorizontal: 14,
            gap: 6,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          {exporting ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Ionicons
              name="document-text-outline"
              size={20}
              color={colors.primary}
            />
          )}
          <Text
            style={{ color: colors.primary, fontSize: 15, fontWeight: '700' }}
          >
            PDF
          </Text>
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.tabContainer,
          { backgroundColor: isDark ? '#1E293B' : '#E5E7EB' },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.tabBtn,
            activeTab === 'main' && { backgroundColor: isDark ? '#0F172A' : '#FFFFFF' },
          ]}
          onPress={() => setActiveTab('main')}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'main' ? colors.primary : colors.subtext },
              activeTab === 'main' && { fontWeight: '700' },
            ]}
          >
            Main Deck ({mainCount})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabBtn,
            activeTab === 'extra' && { backgroundColor: isDark ? '#0F172A' : '#FFFFFF' },
          ]}
          onPress={() => setActiveTab('extra')}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'extra' ? colors.primary : colors.subtext },
              activeTab === 'extra' && { fontWeight: '700' },
            ]}
          >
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
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {title} ({count})
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: colors.subtext }]}>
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
            <Text style={[styles.emptyText, { color: colors.subtext }]}>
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
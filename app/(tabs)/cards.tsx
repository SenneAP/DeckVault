import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useDecks } from '../../context/DeckContext';
import { useTheme } from '../../context/ThemeContext';
import { CardItem } from '../../components/CardItem';
import { SearchBar } from '../../components/SearchBar';
import { CARD_FILTERS, CardFilterChips } from '../../components/CardFilterChips';
import { ThemeToggleButton } from '../../components/ThemeToggleButton';
import { YuGiOhCard } from '../../types';
import { styles } from '../../styles/CardsScreen.styles';

export default function CardsScreen() {
  const { deckId } = useLocalSearchParams<{ deckId?: string }>();
  const router = useRouter();
  const { addCardToDeck, getDeckById } = useDecks();
  const { colors } = useTheme();

  const [cards, setCards] = useState<YuGiOhCard[]>([]);
  const [search, setSearch] = useState('');
  const [selectedFilter, setSelectedFilter] = useState(CARD_FILTERS[0]);
  const [loading, setLoading] = useState(true);

  const activeDeck = deckId ? getDeckById(deckId) : undefined;

  useEffect(() => {
    const fetchCards = async () => {
      try {
        setLoading(true);
        let url = 'https://db.ygoprodeck.com/api/v7/cardinfo.php?num=25&offset=0';
        if (search.trim()) url += `&fname=${encodeURIComponent(search.trim())}`;
        if (selectedFilter.apiType) {
          url += `&type=${encodeURIComponent(selectedFilter.apiType)}`;
        }
        const res = await fetch(url);
        const json = await res.json();
        setCards(json.data || []);
      } catch {
        setCards([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchCards, 300);
    return () => clearTimeout(timer);
  }, [search, selectedFilter]);

  const handleAdd = (card: YuGiOhCard) => {
    if (!deckId) {
      Alert.alert(
        'Kies eerst een deck',
        'Open eerst een deck om kaarten toe te voegen.'
      );
      return;
    }
    addCardToDeck(deckId, card);
    Alert.alert('Toegevoegd', `${card.name} is toegevoegd aan ${activeDeck?.name}!`);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <View style={styles.content}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 6,
          }}
        >
          <Text style={[styles.header, { color: colors.text, marginBottom: 0 }]}>
            Kaarten zoeken
          </Text>
          <ThemeToggleButton />
        </View>

        {activeDeck && (
          <Text style={[styles.banner, { color: colors.primary }]}>
            Toevoegen aan: <Text style={{ fontWeight: '700' }}>{activeDeck.name}</Text>
          </Text>
        )}

        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Zoek een kaart (bv. Blue-Eyes)..."
        />

        <CardFilterChips selected={selectedFilter} onSelect={setSelectedFilter} />

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginTop: 32 }}
          />
        ) : (
          <FlatList
            data={cards}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <CardItem
                card={item}
                onPress={() =>
                  router.push({
                    pathname: '/cards/[id]',
                    params: { id: item.id.toString(), deckId },
                  })
                }
                onAdd={deckId ? () => handleAdd(item) : undefined}
              />
            )}
            ListEmptyComponent={
              <Text style={[styles.emptyText, { color: colors.subtext }]}>
                Geen kaarten gevonden voor deze filter.
              </Text>
            }
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
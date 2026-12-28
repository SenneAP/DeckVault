import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDecks } from '../../context/DeckContext';
import { DeckCard } from '../../components/DeckCard';
import { SearchBar } from '../../components/SearchBar';
import { CreateDeckModal } from '../../components/CreateDeckModal';
import { styles } from '@/styles/MyDecksScreen.styles';

export default function MyDecksScreen() {
  const { decks, createDeck } = useDecks();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  const filteredDecks = decks.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateDeck = async (name: string) => {
    const newId = await createDeck(name);
    setModalVisible(false);
    if (newId) {
      router.push(`/decks/${newId}`);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        <Text style={styles.header}>Mijn Decks</Text>

        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Zoek een deck..."
        />

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>Nieuw deck maken</Text>
        </TouchableOpacity>

        <FlatList
          data={filteredDecks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <DeckCard
              deck={item}
              onPress={() => router.push(`/decks/${item.id}`)}
            />
          )}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      </View>

      <CreateDeckModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onCreate={handleCreateDeck}
      />
    </SafeAreaView>
  );
}
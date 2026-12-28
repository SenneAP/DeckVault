import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, uploadDeckCover } from '../lib/supabase';
import { Deck, DeckCardEntry, YuGiOhCard } from '../types';

interface DeckContextType {
  decks: Deck[];
  loading: boolean;
  createDeck: (name: string) => Promise<string | null>;
  deleteDeck: (deckId: string) => Promise<void>;
  updateDeck: (deckId: string, name: string, coverImage?: string) => Promise<void>;
  getDeckById: (id: string) => Deck | undefined;
  addCardToDeck: (deckId: string, card: YuGiOhCard) => Promise<void>;
  updateCardQuantity: (deckId: string, cardId: number, delta: number) => Promise<void>;
  refreshDecks: () => Promise<void>;
}

const DeckContext = createContext<DeckContextType | undefined>(undefined);

export const DeckProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshDecks = async () => {
    try {
      setLoading(true);
      const { data: decksData, error: decksError } = await supabase
        .from('decks')
        .select('*, deck_cards(*)')
        .order('updated_at', { ascending: false });

      if (decksError) throw decksError;

      const mappedDecks: Deck[] = (decksData || []).map((d: any) => ({
        id: d.id,
        name: d.name,
        updatedAt: new Date(d.updated_at).toLocaleDateString('nl-BE'),
        coverImage: d.cover_image || undefined,
        cards: (d.deck_cards || []).map((dc: any): DeckCardEntry => ({
          card: dc.card_data,
          quantity: dc.quantity,
          section: dc.section,
        })),
      }));

      setDecks(mappedDecks);
    } catch (error) {
      console.error('Fout bij ophalen decks uit Supabase:', JSON.stringify(error, null, 2));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshDecks();
  }, []);

  const createDeck = async (name: string): Promise<string | null> => {
    const cleanName = name.trim() || 'Nieuw Deck';
    const { data, error } = await supabase
      .from('decks')
      .insert({ name: cleanName })
      .select()
      .single();

    if (error || !data) {
      console.error('Fout bij aanmaken deck:', error);
      return null;
    }

    const newDeck: Deck = {
      id: data.id,
      name: data.name,
      updatedAt: new Date(data.updated_at).toLocaleDateString('nl-BE'),
      cards: [],
    };
    setDecks((prev) => [newDeck, ...prev]);
    return data.id;
  };

  const deleteDeck = async (deckId: string) => {
    const { error } = await supabase.from('decks').delete().eq('id', deckId);
    if (error) {
      console.error('Fout bij verwijderen deck:', error);
      return;
    }
    setDecks((prev) => prev.filter((d) => d.id !== deckId));
  };

  const updateDeck = async (
    deckId: string,
    name: string,
    coverImage?: string
  ) => {
    const cleanName = name.trim() || 'Nieuw Deck';
    const updates: { name: string; updated_at: string; cover_image?: string } = {
      name: cleanName,
      updated_at: new Date().toISOString(),
    };

    let finalCoverImage = coverImage;

    if (coverImage !== undefined) {
      const uploadedUrl = await uploadDeckCover(deckId, coverImage);
      if (uploadedUrl) {
        finalCoverImage = uploadedUrl;
        updates.cover_image = uploadedUrl;
      }
    }

    const { error } = await supabase
      .from('decks')
      .update(updates)
      .eq('id', deckId);

    if (error) {
      console.error('Fout bij bijwerken deck:', error);
      return;
    }

    setDecks((prev) =>
      prev.map((d) =>
        d.id === deckId
          ? {
              ...d,
              name: cleanName,
              coverImage: finalCoverImage !== undefined ? finalCoverImage : d.coverImage,
              updatedAt: new Date().toLocaleDateString('nl-BE'),
            }
          : d
      )
    );
  };

  const getDeckById = (id: string) => decks.find((d) => d.id === id);

  const addCardToDeck = async (deckId: string, card: YuGiOhCard) => {
    const deck = getDeckById(deckId);
    if (!deck) return;

    const isExtraDeck =
      card.type.includes('Fusion') ||
      card.type.includes('Synchro') ||
      card.type.includes('XYZ') ||
      card.type.includes('Link');
    const section: 'main' | 'extra' = isExtraDeck ? 'extra' : 'main';

    const existing = deck.cards.find((c) => c.card.id === card.id);
    const newQuantity = existing ? Math.min(3, existing.quantity + 1) : 1;

    const { error } = await supabase.from('deck_cards').upsert(
      {
        deck_id: deckId,
        card_id: card.id,
        quantity: newQuantity,
        section,
        card_data: card,
      },
      { onConflict: 'deck_id,card_id' }
    );

    if (error) {
      console.error('Fout bij toevoegen kaart:', error);
      return;
    }

    const coverImage = deck.coverImage || card.card_images[0]?.image_url_small;
    await supabase
      .from('decks')
      .update({ updated_at: new Date().toISOString(), cover_image: coverImage })
      .eq('id', deckId);

    setDecks((prev) =>
      prev.map((d) => {
        if (d.id !== deckId) return d;
        const updatedCards = existing
          ? d.cards.map((c) =>
              c.card.id === card.id ? { ...c, quantity: newQuantity } : c
            )
          : [...d.cards, { card, quantity: 1, section }];

        return {
          ...d,
          updatedAt: new Date().toLocaleDateString('nl-BE'),
          coverImage,
          cards: updatedCards,
        };
      })
    );
  };

  const updateCardQuantity = async (
    deckId: string,
    cardId: number,
    delta: number
  ) => {
    const deck = getDeckById(deckId);
    const existing = deck?.cards.find((c) => c.card.id === cardId);
    if (!deck || !existing) return;

    const newQuantity = Math.min(3, existing.quantity + delta);

    if (newQuantity <= 0) {
      await supabase
        .from('deck_cards')
        .delete()
        .eq('deck_id', deckId)
        .eq('card_id', cardId);
    } else {
      await supabase
        .from('deck_cards')
        .update({ quantity: newQuantity })
        .eq('deck_id', deckId)
        .eq('card_id', cardId);
    }

    await supabase
      .from('decks')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', deckId);

    setDecks((prev) =>
      prev.map((d) => {
        if (d.id !== deckId) return d;
        const updatedCards = d.cards
          .map((c) => (c.card.id === cardId ? { ...c, quantity: newQuantity } : c))
          .filter((c) => c.quantity > 0);

        return {
          ...d,
          updatedAt: new Date().toLocaleDateString('nl-BE'),
          cards: updatedCards,
        };
      })
    );
  };

  return (
    <DeckContext.Provider
      value={{
        decks,
        loading,
        createDeck,
        deleteDeck,
        updateDeck,
        getDeckById,
        addCardToDeck,
        updateCardQuantity,
        refreshDecks,
      }}
    >
      {children}
    </DeckContext.Provider>
  );
};

export const useDecks = () => {
  const ctx = useContext(DeckContext);
  if (!ctx) throw new Error('useDecks moet binnen DeckProvider gebruikt worden');
  return ctx;
};
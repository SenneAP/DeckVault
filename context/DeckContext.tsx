import React, { createContext, useContext, useState } from 'react';
import { Deck, YuGiOhCard } from '../types';

interface DeckContextType {
  decks: Deck[];
  createDeck: (name: string) => string;
  getDeckById: (id: string) => Deck | undefined;
  addCardToDeck: (deckId: string, card: YuGiOhCard) => void;
  updateCardQuantity: (deckId: string, cardId: number, delta: number) => void;
}

const DeckContext = createContext<DeckContextType | undefined>(undefined);

const INITIAL_DECKS: Deck[] = [
  {
    id: '1',
    name: 'Blue-Eyes Deck',
    updatedAt: '05/10/2026',
    coverImage: 'https://images.ygoprodeck.com/images/cards_small/89631139.jpg',
    cards: [],
  },
  {
    id: '2',
    name: 'Dark Magician',
    updatedAt: '12/10/2026',
    coverImage: 'https://images.ygoprodeck.com/images/cards_small/46986414.jpg',
    cards: [],
  },
];

export const DeckProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [decks, setDecks] = useState<Deck[]>(INITIAL_DECKS);

  const createDeck = (name: string): string => {
    const newId = Date.now().toString();
    const today = new Date().toLocaleDateString('nl-BE');
    const newDeck: Deck = {
      id: newId,
      name: name.trim() || 'Nieuw Deck',
      updatedAt: today,
      cards: [],
    };
    setDecks((prev) => [newDeck, ...prev]);
    return newId;
  };

  const getDeckById = (id: string) => decks.find((d) => d.id === id);

  const addCardToDeck = (deckId: string, card: YuGiOhCard) => {
    const isExtraDeck =
      card.type.includes('Fusion') ||
      card.type.includes('Synchro') ||
      card.type.includes('XYZ') ||
      card.type.includes('Link');

    setDecks((prev) =>
      prev.map((deck) => {
        if (deck.id !== deckId) return deck;
        const existingIndex = deck.cards.findIndex((c) => c.card.id === card.id);
        let updatedCards = [...deck.cards];

        if (existingIndex >= 0) {
          if (updatedCards[existingIndex].quantity < 3) {
            updatedCards[existingIndex] = {
              ...updatedCards[existingIndex],
              quantity: updatedCards[existingIndex].quantity + 1,
            };
          }
        } else {
          updatedCards.push({
            card,
            quantity: 1,
            section: isExtraDeck ? 'extra' : 'main',
          });
        }

        return {
          ...deck,
          updatedAt: new Date().toLocaleDateString('nl-BE'),
          coverImage: deck.coverImage || card.card_images[0]?.image_url_small,
          cards: updatedCards,
        };
      })
    );
  };

  const updateCardQuantity = (deckId: string, cardId: number, delta: number) => {
    setDecks((prev) =>
      prev.map((deck) => {
        if (deck.id !== deckId) return deck;
        const updatedCards = deck.cards
          .map((entry) =>
            entry.card.id === cardId
              ? { ...entry, quantity: Math.min(3, entry.quantity + delta) }
              : entry
          )
          .filter((entry) => entry.quantity > 0);

        return {
          ...deck,
          updatedAt: new Date().toLocaleDateString('nl-BE'),
          cards: updatedCards,
        };
      })
    );
  };

  return (
    <DeckContext.Provider
      value={{ decks, createDeck, getDeckById, addCardToDeck, updateCardQuantity }}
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
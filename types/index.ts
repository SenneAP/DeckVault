export interface YuGiOhCard {
  id: number;
  name: string;
  type: string;
  desc: string;
  atk?: number;
  def?: number;
  level?: number;
  race: string;
  attribute?: string;
  card_images: {
    image_url: string;
    image_url_small: string;
  }[];
}

export interface DeckCardEntry {
  card: YuGiOhCard;
  quantity: number;
  section: 'main' | 'extra';
}

export interface Deck {
  id: string;
  name: string;
  updatedAt: string;
  coverImage?: string;
  cards: DeckCardEntry[];
}
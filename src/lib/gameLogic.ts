import { Suit, Rank, CardData } from '@/components/Card';

export interface CardState extends CardData {
  id: string;
}

export interface GameState {
  deck: CardState[];
  waste: CardState[];
  foundations: CardState[][]; // 4 columns
  tableaus: CardState[][]; // 7 columns
}

const suits: Suit[] = ["spades", "hearts", "diamonds", "clubs"];
const ranks: Rank[] = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

export function generateDeck(): CardState[] {
  const deck: CardState[] = [];
  suits.forEach(suit => {
    ranks.forEach(rank => {
      deck.push({ id: `${suit}-${rank}`, suit, rank, isFaceUp: false });
    });
  });
  
  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function dealGame(): GameState {
  const deck = generateDeck();
  const tableaus: CardState[][] = Array.from({ length: 7 }, () => []);
  
  for (let i = 0; i < 7; i++) {
    for (let j = i; j < 7; j++) {
      const card = deck.pop()!;
      if (i === j) {
        card.isFaceUp = true;
      }
      tableaus[j].push(card);
    }
  }

  return {
    deck,
    waste: [],
    foundations: [[], [], [], []],
    tableaus
  };
}

export const getCardValue = (rank: Rank) => {
  const values: Record<Rank, number> = { 'A': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13 };
  return values[rank];
};

export const getColor = (suit: Suit) => {
  return suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black';
};

export const canMoveToTableau = (movingCard: CardState, targetCard?: CardState) => {
  if (!targetCard) return movingCard.rank === 'K';
  return getColor(movingCard.suit) !== getColor(targetCard.suit) && 
         getCardValue(movingCard.rank) === getCardValue(targetCard.rank) - 1;
};

export const canMoveToFoundation = (movingCard: CardState, targetCard?: CardState) => {
  if (!targetCard) return movingCard.rank === 'A';
  return movingCard.suit === targetCard.suit &&
         getCardValue(movingCard.rank) === getCardValue(targetCard.rank) + 1;
};

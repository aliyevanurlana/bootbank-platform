// Cards Service — Full Implementation with Mock Data

import type { Card, Transaction, CreateVirtualCardRequest, TransactionFilter } from './types';

const mockCards: Card[] = [
  {
    id: 'card-1',
    name: 'Premium Visa Gold',
    last4: '4532',
    type: 'physical',
    status: 'active',
    limit: 5000,
    used: 2350,
    expiry: '12/27',
    currency: 'AZN',
    onlinePayment: true,
    contactless: true,
  },
  {
    id: 'card-2',
    name: 'Business Mastercard',
    last4: '8891',
    type: 'physical',
    status: 'active',
    limit: 15000,
    used: 7200,
    expiry: '06/28',
    currency: 'USD',
    onlinePayment: true,
    contactless: true,
  },
  {
    id: 'card-3',
    name: 'Virtual Shopping Card',
    last4: '3317',
    type: 'virtual',
    status: 'active',
    limit: 1000,
    used: 456,
    expiry: '03/27',
    currency: 'AZN',
    onlinePayment: true,
    contactless: false,
  },
  {
    id: 'card-4',
    name: 'Travel EUR Card',
    last4: '6645',
    type: 'physical',
    status: 'blocked',
    limit: 8000,
    used: 3100,
    expiry: '09/26',
    currency: 'EUR',
    onlinePayment: false,
    contactless: true,
  },
  {
    id: 'card-5',
    name: 'Old Debit Card',
    last4: '1120',
    type: 'physical',
    status: 'expired',
    limit: 2000,
    used: 2000,
    expiry: '01/24',
    currency: 'AZN',
    onlinePayment: false,
    contactless: false,
  },
];

const mockTransactions: Transaction[] = [
  { id: 'tx-1', date: '2026-06-02', description: 'Bravo Supermarket', category: 'Groceries', amount: 85.50, type: 'debit', status: 'completed', cardId: 'card-1', merchant: 'Bravo', reference: 'REF-001' },
  { id: 'tx-2', date: '2026-06-02', description: 'Bolt Taxi', category: 'Transport', amount: 12.30, type: 'debit', status: 'completed', cardId: 'card-1', merchant: 'Bolt', reference: 'REF-002' },
  { id: 'tx-3', date: '2026-06-01', description: 'Netflix Subscription', category: 'Entertainment', amount: 15.99, type: 'debit', status: 'completed', cardId: 'card-3', merchant: 'Netflix', reference: 'REF-003' },
  { id: 'tx-4', date: '2026-06-01', description: 'Salary Deposit', category: 'Income', amount: 3200.00, type: 'credit', status: 'completed', cardId: 'card-1', merchant: 'BootBank Corp', reference: 'REF-004' },
  { id: 'tx-5', date: '2026-05-31', description: 'Amazon Purchase', category: 'Shopping', amount: 234.00, type: 'debit', status: 'completed', cardId: 'card-2', merchant: 'Amazon', reference: 'REF-005' },
  { id: 'tx-6', date: '2026-05-31', description: 'Starbucks Coffee', category: 'Food & Drink', amount: 8.50, type: 'debit', status: 'completed', cardId: 'card-1', merchant: 'Starbucks', reference: 'REF-006' },
  { id: 'tx-7', date: '2026-05-30', description: 'Gym Membership', category: 'Health', amount: 45.00, type: 'debit', status: 'completed', cardId: 'card-1', merchant: 'Gold Gym', reference: 'REF-007' },
  { id: 'tx-8', date: '2026-05-30', description: 'Electricity Bill', category: 'Utilities', amount: 67.80, type: 'debit', status: 'completed', cardId: 'card-1', merchant: 'Azerishiq', reference: 'REF-008' },
  { id: 'tx-9', date: '2026-05-29', description: 'Transfer from Friend', category: 'Transfer', amount: 150.00, type: 'credit', status: 'completed', cardId: 'card-1', merchant: 'P2P Transfer', reference: 'REF-009' },
  { id: 'tx-10', date: '2026-05-29', description: 'Booking.com Hotel', category: 'Travel', amount: 320.00, type: 'debit', status: 'pending', cardId: 'card-4', merchant: 'Booking.com', reference: 'REF-010' },
  { id: 'tx-11', date: '2026-05-28', description: 'Spotify Premium', category: 'Entertainment', amount: 9.99, type: 'debit', status: 'completed', cardId: 'card-3', merchant: 'Spotify', reference: 'REF-011' },
  { id: 'tx-12', date: '2026-05-27', description: 'Gas Station', category: 'Transport', amount: 55.00, type: 'debit', status: 'completed', cardId: 'card-1', merchant: 'SOCAR', reference: 'REF-012' },
  { id: 'tx-13', date: '2026-05-26', description: 'Restaurant Dinner', category: 'Food & Drink', amount: 92.50, type: 'debit', status: 'completed', cardId: 'card-2', merchant: 'Scalini', reference: 'REF-013' },
  { id: 'tx-14', date: '2026-05-25', description: 'Failed Payment', category: 'Shopping', amount: 500.00, type: 'debit', status: 'failed', cardId: 'card-4', merchant: 'Unknown', reference: 'REF-014' },
  { id: 'tx-15', date: '2026-05-24', description: 'Freelance Payment', category: 'Income', amount: 850.00, type: 'credit', status: 'completed', cardId: 'card-2', merchant: 'Upwork', reference: 'REF-015' },
];

export const cardService = {
  getCards: async (): Promise<Card[]> => {
    await new Promise((r) => setTimeout(r, 300));
    return [...mockCards];
  },

  getCardById: async (id: string): Promise<Card | undefined> => {
    await new Promise((r) => setTimeout(r, 200));
    return mockCards.find((c) => c.id === id);
  },

  createCard: async (request: CreateVirtualCardRequest): Promise<Card> => {
    await new Promise((r) => setTimeout(r, 500));
    const newCard: Card = {
      id: `card-${Date.now()}`,
      name: request.name,
      last4: String(Math.floor(1000 + Math.random() * 9000)),
      type: 'virtual',
      status: 'active',
      limit: request.limit,
      used: 0,
      expiry: '06/29',
      currency: request.currency as Card['currency'],
      onlinePayment: true,
      contactless: false,
    };
    mockCards.push(newCard);
    return newCard;
  },

  blockCard: async (id: string): Promise<Card> => {
    await new Promise((r) => setTimeout(r, 300));
    const card = mockCards.find((c) => c.id === id);
    if (!card) throw new Error('Card not found');
    card.status = card.status === 'blocked' ? 'active' : 'blocked';
    return { ...card };
  },

  getTransactions: async (filter?: TransactionFilter): Promise<Transaction[]> => {
    await new Promise((r) => setTimeout(r, 300));
    let result = [...mockTransactions];

    if (filter?.dateFrom) {
      result = result.filter((t) => t.date >= filter.dateFrom!);
    }
    if (filter?.dateTo) {
      result = result.filter((t) => t.date <= filter.dateTo!);
    }
    if (filter?.category) {
      result = result.filter((t) => t.category === filter.category);
    }
    if (filter?.status) {
      result = result.filter((t) => t.status === filter.status);
    }
    if (filter?.search) {
      const s = filter.search.toLowerCase();
      result = result.filter(
        (t) =>
          t.description.toLowerCase().includes(s) ||
          t.merchant.toLowerCase().includes(s)
      );
    }
    return result;
  },
};

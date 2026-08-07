// Deposits Service — Full Implementation with Mock Data

import type { Deposit, OpenDepositRequest, DepositStats } from './types';

const mockDeposits: Deposit[] = [
  {
    id: 'dep-1',
    name: 'Premium Term Deposit',
    amount: 10000,
    rate: 12.5,
    currency: 'AZN',
    startDate: '2025-06-01',
    endDate: '2026-06-01',
    status: 'active',
    type: 'term',
    earned: 1042,
    paymentMethod: 'monthly',
  },
  {
    id: 'dep-2',
    name: 'USD Savings',
    amount: 5000,
    rate: 4.5,
    currency: 'USD',
    startDate: '2025-01-15',
    endDate: '2027-01-15',
    status: 'active',
    type: 'savings',
    earned: 318,
    paymentMethod: 'quarterly',
  },
  {
    id: 'dep-3',
    name: 'Euro Certificate',
    amount: 15000,
    rate: 3.8,
    currency: 'EUR',
    startDate: '2024-12-01',
    endDate: '2025-12-01',
    status: 'matured',
    type: 'certificate',
    earned: 570,
    paymentMethod: 'endOfTerm',
  },
  {
    id: 'dep-4',
    name: 'Demand Deposit',
    amount: 3000,
    rate: 2.0,
    currency: 'AZN',
    startDate: '2025-09-01',
    endDate: '2026-09-01',
    status: 'active',
    type: 'demand',
    earned: 45,
    paymentMethod: 'capitalize',
  },
  {
    id: 'dep-5',
    name: 'Closed Old Deposit',
    amount: 8000,
    rate: 10.0,
    currency: 'AZN',
    startDate: '2023-01-01',
    endDate: '2024-01-01',
    status: 'closed',
    type: 'term',
    earned: 800,
    paymentMethod: 'monthly',
  },
];

export const depositService = {
  getDeposits: async (): Promise<Deposit[]> => {
    await new Promise((r) => setTimeout(r, 300));
    return [...mockDeposits];
  },

  getStats: async (): Promise<DepositStats> => {
    await new Promise((r) => setTimeout(r, 200));
    const active = mockDeposits.filter((d) => d.status === 'active');
    const totalDeposits = active.reduce((sum, d) => sum + d.amount, 0);
    const activeCount = active.length;
    const averageRate = active.length > 0 ? active.reduce((sum, d) => sum + d.rate, 0) / active.length : 0;
    const totalEarned = mockDeposits.reduce((sum, d) => sum + d.earned, 0);
    return { totalDeposits, activeCount, averageRate, totalEarned };
  },

  openDeposit: async (request: OpenDepositRequest): Promise<Deposit> => {
    await new Promise((r) => setTimeout(r, 500));
    const startDate = new Date().toISOString().split('T')[0];
    const endDate = new Date(Date.now() + request.term * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const rateMap: Record<string, number> = {
      term: 12.5,
      demand: 2.0,
      savings: 8.0,
      certificate: 10.0,
    };

    const newDeposit: Deposit = {
      id: `dep-${Date.now()}`,
      name: `${request.type.charAt(0).toUpperCase() + request.type.slice(1)} Deposit`,
      amount: request.amount,
      rate: rateMap[request.type] || 8.0,
      currency: request.currency as Deposit['currency'],
      startDate,
      endDate,
      status: 'active',
      type: request.type as Deposit['type'],
      earned: 0,
      paymentMethod: request.paymentMethod as Deposit['paymentMethod'],
    };
    mockDeposits.push(newDeposit);
    return newDeposit;
  },

  terminateDeposit: async (id: string): Promise<Deposit> => {
    await new Promise((r) => setTimeout(r, 300));
    const deposit = mockDeposits.find((d) => d.id === id);
    if (!deposit) throw new Error('Deposit not found');
    deposit.status = 'closed';
    return { ...deposit };
  },
};

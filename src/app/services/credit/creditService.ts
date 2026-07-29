// Credit Service — Full Implementation with Mock Data

import type { Loan, LoanApplicationRequest, LoanCalculation, AmortizationRow } from './types';

const mockLoans: Loan[] = [
  {
    id: 'loan-1',
    name: 'Consumer Loan',
    type: 'consumer',
    amount: 10000,
    rate: 18.0,
    monthlyPayment: 489.93,
    currency: 'AZN',
    startDate: '2025-01-15',
    endDate: '2027-01-15',
    status: 'active',
    remaining: 6800,
    totalPaid: 3200,
    paymentsLeft: 14,
    nextPaymentDate: '2026-07-15',
  },
  {
    id: 'loan-2',
    name: 'Mortgage Loan',
    type: 'mortgage',
    amount: 120000,
    rate: 8.0,
    monthlyPayment: 1448.41,
    currency: 'AZN',
    startDate: '2023-06-01',
    endDate: '2033-06-01',
    status: 'active',
    remaining: 95000,
    totalPaid: 25000,
    paymentsLeft: 84,
    nextPaymentDate: '2026-07-01',
  },
  {
    id: 'loan-3',
    name: 'Auto Loan',
    type: 'auto',
    amount: 25000,
    rate: 12.0,
    monthlyPayment: 555.99,
    currency: 'USD',
    startDate: '2025-03-01',
    endDate: '2029-03-01',
    status: 'active',
    remaining: 20500,
    totalPaid: 4500,
    paymentsLeft: 33,
    nextPaymentDate: '2026-07-01',
  },
  {
    id: 'loan-4',
    name: 'Business Loan',
    type: 'business',
    amount: 50000,
    rate: 14.0,
    monthlyPayment: 1166.19,
    currency: 'AZN',
    startDate: '2024-01-01',
    endDate: '2028-01-01',
    status: 'overdue',
    remaining: 32000,
    totalPaid: 18000,
    paymentsLeft: 19,
    nextPaymentDate: '2026-05-01',
  },
];

export const creditService = {
  getLoans: async (): Promise<Loan[]> => {
    await new Promise((r) => setTimeout(r, 300));
    return [...mockLoans];
  },

  applyForLoan: async (_request: LoanApplicationRequest): Promise<{ applicationId: string }> => {
    await new Promise((r) => setTimeout(r, 800));
    return { applicationId: `APP-${Date.now()}` };
  },

  calculateLoan: async (amount: number, term: number, rate: number): Promise<LoanCalculation> => {
    await new Promise((r) => setTimeout(r, 200));

    const monthlyRate = rate / 100 / 12;
    const monthlyPayment =
      monthlyRate === 0
        ? amount / term
        : (amount * monthlyRate * Math.pow(1 + monthlyRate, term)) /
          (Math.pow(1 + monthlyRate, term) - 1);

    const totalPayment = monthlyPayment * term;
    const totalInterest = totalPayment - amount;

    const schedule: AmortizationRow[] = [];
    let balance = amount;

    for (let month = 1; month <= term; month++) {
      const interest = balance * monthlyRate;
      const principal = monthlyPayment - interest;
      balance = Math.max(0, balance - principal);

      schedule.push({
        month,
        payment: Math.round(monthlyPayment * 100) / 100,
        principal: Math.round(principal * 100) / 100,
        interest: Math.round(interest * 100) / 100,
        balance: Math.round(balance * 100) / 100,
      });
    }

    return {
      monthlyPayment: Math.round(monthlyPayment * 100) / 100,
      totalPayment: Math.round(totalPayment * 100) / 100,
      totalInterest: Math.round(totalInterest * 100) / 100,
      schedule,
    };
  },

  makePayment: async (loanId: string, amount: number): Promise<Loan> => {
    await new Promise((r) => setTimeout(r, 400));
    const loan = mockLoans.find((l) => l.id === loanId);
    if (!loan) throw new Error('Loan not found');
    loan.remaining = Math.max(0, loan.remaining - amount);
    loan.totalPaid += amount;
    loan.paymentsLeft = Math.max(0, loan.paymentsLeft - 1);
    if (loan.remaining === 0) loan.status = 'paid';
    else if (loan.status === 'overdue') loan.status = 'active';
    return { ...loan };
  },
};

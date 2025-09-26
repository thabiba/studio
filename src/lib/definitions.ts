export interface AmortizationData {
  month: number;
  startingBalance: number;
  emi: number;
  interestComponent: number;
  principalComponent: number;
  endingBalance: number;
  totalInterest: number;
}

export interface LoanSummary {
  emi: number;
  totalInterest: number;
  totalPayment: number;
}

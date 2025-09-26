import type { AmortizationData } from './definitions';

export function calculateEMI(principal: number, annualRate: number, tenureMonths: number): number {
  if (principal <= 0 || annualRate < 0 || tenureMonths <= 0) {
    return 0;
  }
  
  if (annualRate === 0) {
    return principal / tenureMonths;
  }

  const monthlyRate = annualRate / 12 / 100;
  const emi =
    (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
    (Math.pow(1 + monthlyRate, tenureMonths) - 1);

  return emi;
}

export function generateAmortizationSchedule(
  principal: number,
  annualRate: number,
  tenureYears: number,
  tenureMonths: number
): AmortizationData[] {
  const totalMonths = tenureYears * 12 + tenureMonths;
  if (principal <= 0 || totalMonths <= 0) {
    return [];
  }

  const monthlyRate = annualRate > 0 ? annualRate / 12 / 100 : 0;
  const emi = calculateEMI(principal, annualRate, totalMonths);
  
  const schedule: AmortizationData[] = [];
  let balance = principal;
  let cumulativeInterest = 0;

  for (let month = 1; month <= totalMonths; month++) {
    const interestComponent = balance * monthlyRate;
    const principalComponent = emi - interestComponent;
    const endingBalance = balance - principalComponent;
    cumulativeInterest += interestComponent;

    schedule.push({
      month,
      startingBalance: balance,
      emi,
      interestComponent,
      principalComponent,
      endingBalance: endingBalance > 0 ? endingBalance : 0,
      totalInterest: cumulativeInterest,
    });

    balance = endingBalance;
  }

  // Adjust last payment to correct for rounding errors
  if (schedule.length > 0) {
    const lastPayment = schedule[schedule.length - 1];
    if (lastPayment.endingBalance !== 0) {
      const adjustment = lastPayment.endingBalance;
      lastPayment.principalComponent += adjustment;
      lastPayment.emi += adjustment;
      lastPayment.endingBalance = 0;
    }
  }

  return schedule;
}

'use server';

/**
 * @fileOverview This file defines a Genkit flow for validating user input for loan parameters.
 *
 * It includes:
 * - `validateLoanParams`: A function to validate loan parameters.
 * - `LoanParamsInput`: The input type for the validateLoanParams function.
 * - `LoanParamsOutput`: The output type for the validateLoanParams function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const LoanParamsInputSchema = z.object({
  principalAmount: z.number().gt(0).describe('The total amount borrowed, must be greater than 0.'),
  annualInterestRate: z.number().describe('The yearly interest rate (e.g., 10.5 for 10.5%).'),
  loanTenureYears: z.number().int().gt(0).describe('The loan tenure in years.'),
  loanTenureMonths: z.number().int().gt(0).describe('The loan tenure in months.'),
});

export type LoanParamsInput = z.infer<typeof LoanParamsInputSchema>;

const LoanParamsOutputSchema = z.object({
  isValid: z.boolean().describe('Whether the loan parameters are valid or not.'),
  errorMessage: z.string().optional().describe('A message explaining why the loan parameters are invalid, if applicable.'),
});

export type LoanParamsOutput = z.infer<typeof LoanParamsOutputSchema>;

export async function validateLoanParams(input: LoanParamsInput): Promise<LoanParamsOutput> {
  return validateLoanParamsFlow(input);
}

const validateLoanParamsPrompt = ai.definePrompt({
  name: 'validateLoanParamsPrompt',
  input: {schema: LoanParamsInputSchema},
  output: {schema: LoanParamsOutputSchema},
  prompt: `You are an expert financial advisor.

You will receive loan parameters, and you must determine if they are valid.

If the principal amount is zero or negative, it is invalid.
If the annual interest rate is negative, it is invalid.
If both loan tenure in years and loan tenure in months are zero, it is invalid.

Return whether the parameters are valid, and if not, return a user-friendly error message explaining why.

Principal Amount: {{{principalAmount}}}
Annual Interest Rate: {{{annualInterestRate}}}
Loan Tenure (Years): {{{loanTenureYears}}}
Loan Tenure (Months): {{{loanTenureMonths}}}
`,
});

const validateLoanParamsFlow = ai.defineFlow(
  {
    name: 'validateLoanParamsFlow',
    inputSchema: LoanParamsInputSchema,
    outputSchema: LoanParamsOutputSchema,
  },
  async input => {
    const {output} = await validateLoanParamsPrompt(input);
    return output!;
  }
);

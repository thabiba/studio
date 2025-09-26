"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

import { validateLoanParams } from "@/ai/flows/user-input-validation";
import { generateAmortizationSchedule } from "@/lib/loan-utils";
import type { AmortizationData, LoanSummary } from "@/lib/definitions";
import AmortizationChart from "./amortization-chart";
import AmortizationTable from "./amortization-table";

const formSchema = z.object({
  principalAmount: z.coerce.number().gt(0, "Principal amount must be greater than 0."),
  annualInterestRate: z.coerce.number().min(0, "Interest rate cannot be negative."),
  loanTenureYears: z.coerce.number().int().min(0).default(0),
  loanTenureMonths: z.coerce.number().int().min(0).default(0),
}).refine(data => data.loanTenureYears > 0 || data.loanTenureMonths > 0, {
  message: "Loan tenure must be at least 1 month.",
  path: ["loanTenureYears"],
});

type FormValues = z.infer<typeof formSchema>;

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "decimal",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export default function LoanCalculator() {
  const [summary, setSummary] = useState<LoanSummary | null>(null);
  const [schedule, setSchedule] = useState<AmortizationData[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      principalAmount: 100000,
      annualInterestRate: 5,
      loanTenureYears: 10,
      loanTenureMonths: 0,
    },
  });

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setSummary(null);
    setSchedule(null);

    const validationResult = await validateLoanParams(values);

    if (!validationResult.isValid) {
      toast({
        variant: "destructive",
        title: "Invalid Loan Parameters",
        description: validationResult.errorMessage,
      });
      setIsLoading(false);
      return;
    }
    
    const newSchedule = generateAmortizationSchedule(
      values.principalAmount,
      values.annualInterestRate,
      values.loanTenureYears,
      values.loanTenureMonths
    );
    
    if (newSchedule.length > 0) {
      const totalInterest = newSchedule.reduce((acc, row) => acc + row.interestComponent, 0);
      const totalPayment = values.principalAmount + totalInterest;
      const emi = newSchedule[0].emi;
      setSummary({ emi, totalInterest, totalPayment });
      setSchedule(newSchedule);
    }

    setIsLoading(false);
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 items-end">
              <FormField
                control={form.control}
                name="principalAmount"
                render={({ field }) => (
                  <FormItem className="lg:col-span-2">
                    <FormLabel>Principal Amount ($)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 100000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="annualInterestRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Annual Interest Rate (%)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 5.5" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-4">
                <FormField
                  control={form.control}
                  name="loanTenureYears"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Tenure (Years)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 10" {...field} />
                      </FormControl>
                       <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="loanTenureMonths"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>(Months)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 6" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Calculate
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      {summary && (
        <Card>
          <CardHeader>
            <CardTitle>Loan Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div>
                    <p className="text-sm text-muted-foreground">Monthly EMI</p>
                    <p className="text-2xl font-bold text-primary">${formatCurrency(summary.emi)}</p>
                </div>
                <div>
                    <p className="text-sm text-muted-foreground">Total Interest</p>
                    <p className="text-2xl font-bold">${formatCurrency(summary.totalInterest)}</p>
                </div>
                <div>
                    <p className="text-sm text-muted-foreground">Total Payment</p>
                    <p className="text-2xl font-bold">${formatCurrency(summary.totalPayment)}</p>
                </div>
            </div>
          </CardContent>
        </Card>
      )}

      {schedule && (
        <Card>
            <CardHeader>
                <CardTitle>Payment Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
                <AmortizationChart data={schedule} />
                <AmortizationTable data={schedule} />
            </CardContent>
        </Card>
      )}
    </div>
  );
}

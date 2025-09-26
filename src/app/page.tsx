import LoanCalculator from '@/components/loan-calculator';

export default function Home() {
  return (
    <main className="min-h-screen bg-background flex flex-col items-center p-4 sm:p-8 md:p-12">
      <div className="w-full max-w-5xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-headline font-bold text-primary tracking-tight">
            LoanViz
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Your friendly EMI calculator and loan visualization tool.
          </p>
        </header>
        <LoanCalculator />
      </div>
    </main>
  );
}

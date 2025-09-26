"use client";

import type { AmortizationData } from "@/lib/definitions";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface AmortizationChartProps {
  data: AmortizationData[];
}

export default function AmortizationChart({ data }: AmortizationChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };
  
  const tickFormatter = (value: number) => {
    const totalYears = data.length / 12;
    if (totalYears > 1 && value % 12 === 0 && value !== 0) {
      return `Year ${value / 12}`;
    }
    if (totalYears <=1) {
      return `Month ${value}`;
    }
    return "";
  };


  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis 
            dataKey="month" 
            tickFormatter={tickFormatter}
            interval={data.length > 12 ? 11 : 0}
            tick={{ fontSize: 12 }}
          />
          <YAxis tickFormatter={formatCurrency} tick={{ fontSize: 12 }} />
          <Tooltip
            formatter={(value: number) => formatCurrency(value)}
            cursor={{ fill: "hsl(var(--muted))" }}
            contentStyle={{
              background: "hsl(var(--background))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "var(--radius)",
            }}
          />
          <Legend wrapperStyle={{fontSize: "14px"}} />
          <Bar
            dataKey="principalComponent"
            stackId="a"
            name="Principal"
            fill="hsl(var(--chart-1))"
          />
          <Bar
            dataKey="interestComponent"
            stackId="a"
            name="Interest"
            fill="hsl(var(--chart-2))"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

interface PredictionChartProps {
  sunnyProb: number;
  rainyProb: number;
}

export function PredictionChart({ sunnyProb, rainyProb }: PredictionChartProps) {
  const probabilityData = [
    { name: "Sunny", value: sunnyProb, fill: "#fbbf24" },
    { name: "Rainy", value: rainyProb, fill: "#3b82f6" },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-slate-700 p-2 rounded-md shadow-lg">
          <p className="text-white">{`${payload[0].name} : ${(payload[0].value * 100).toFixed(1)}%`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-6">
      <h3 className="text-white font-semibold mb-4">Weather Probability</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={probabilityData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
            stroke="#1e293b"
          >
            {probabilityData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

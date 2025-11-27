import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Player, AnalyticsData } from '../types';

interface ScoreChartProps {
  players: Player[];
  currentRound: number;
}

const COLORS = ['#14b8a6', '#f43f5e', '#3b82f6', '#eab308', '#8b5cf6', '#f97316'];

const ScoreChart: React.FC<ScoreChartProps> = ({ players, currentRound }) => {
  // Transform data for Recharts
  // We need an array of objects like: { round: 1, Alice: 20, Bob: -10 }
  const data: AnalyticsData[] = [];

  // Determine max rounds played by any player to avoid index out of bounds
  // (All players should have same rounds, but safe guard)
  const maxRounds = players.length > 0 ? players[0].scores.length : 0;

  for (let r = 0; r < maxRounds; r++) {
    const dataPoint: AnalyticsData = { round: r + 1 };
    players.forEach(p => {
      dataPoint[p.name] = p.scores[r];
    });
    data.push(dataPoint);
  }

  // Add initial 0 point for round 0
  const initialPoint: AnalyticsData = { round: 0 };
  players.forEach(p => initialPoint[p.name] = 0);
  const chartData = [initialPoint, ...data];

  return (
    <div className="w-full h-64 bg-slate-900 rounded-lg p-4 border border-slate-800 shadow-sm">
      <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4">Score Trends</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            top: 5,
            right: 30,
            left: 0,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="round" stroke="#94a3b8" fontSize={12} />
          <YAxis stroke="#94a3b8" fontSize={12} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
            itemStyle={{ color: '#f1f5f9' }}
          />
          <Legend wrapperStyle={{ paddingTop: '10px' }} />
          {players.map((player, index) => (
            <Line
              key={player.id}
              type="monotone"
              dataKey={player.name}
              stroke={COLORS[index % COLORS.length]}
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 6 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ScoreChart;
import React from 'react';
import { Player } from '../types';
import { Trophy } from 'lucide-react';

interface ScoreTableProps {
  players: Player[];
  currentRound: number;
}

const ScoreTable: React.FC<ScoreTableProps> = ({ players, currentRound }) => {
  const highestScore = Math.max(...players.map(p => p.scores[p.scores.length - 1] || 0));
  const playedRounds = Array.from({ length: currentRound - 1 }, (_, i) => i + 1);

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-xl shadow-lg flex flex-col h-full overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800 bg-slate-900 flex justify-between items-center shrink-0">
        <h3 className="text-slate-100 font-bold text-lg flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" /> Scoreboard
        </h3>
      </div>
      
      {/* Table Container with horizontal scroll */}
      <div className="flex-grow overflow-auto custom-scrollbar relative">
        <table className="w-full text-left text-sm text-slate-400 border-separate border-spacing-0">
          <thead className="bg-slate-950 text-slate-200 text-xs uppercase tracking-wider">
            <tr>
              {/* Sticky Round Header */}
              <th className="sticky left-0 z-20 top-0 bg-slate-950 px-4 py-3 font-semibold w-16 text-center border-r border-b border-slate-800 shadow-[4px_0_24px_-2px_rgba(0,0,0,0.5)]">
                Rnd
              </th>
              {players.map((player) => {
                 const currentScore = player.scores[player.scores.length - 1] || 0;
                 const isLeader = currentScore === highestScore && players.some(p => (p.scores[p.scores.length-1] || 0) !== 0);
                 
                 return (
                  <th key={player.id} className="sticky top-0 z-10 bg-slate-950 px-4 py-3 font-semibold min-w-[100px] text-center border-r border-b border-slate-800 last:border-r-0">
                    <div className="flex flex-col items-center">
                      <span className={`whitespace-nowrap ${isLeader ? 'text-yellow-400' : 'text-slate-200'}`}>
                        {player.name}
                      </span>
                      {isLeader && <span className="text-[10px] leading-none mt-1 text-yellow-500">★</span>}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="text-sm">
             {playedRounds.length === 0 && (
                <tr>
                  <td colSpan={players.length + 1} className="px-6 py-12 text-center text-slate-600 italic bg-slate-900/50">
                    Waiting for results...
                  </td>
                </tr>
             )}

             {[...playedRounds].reverse().map((roundNum) => (
               <tr key={roundNum} className="hover:bg-slate-800/30 transition-colors">
                 {/* Sticky Round Number Column */}
                 <td className="sticky left-0 z-10 bg-slate-900 px-2 py-3 text-center font-bold text-slate-500 border-r border-b border-slate-800 shadow-[4px_0_24px_-2px_rgba(0,0,0,0.5)]">
                   {roundNum}
                 </td>
                 {players.map((player) => {
                   const result = player.history.find(h => h.roundNumber === roundNum);
                   if (!result) return <td key={player.id} className="px-4 py-3 border-r border-b border-slate-800 text-center">-</td>;
                   
                   const diff = result.bid - result.tricks;
                   const pointsColor = result.points > 0 ? 'text-emerald-400' : 'text-rose-400';
                   
                   return (
                     <td key={player.id} className="px-4 py-3 border-r border-b border-slate-800 last:border-r-0">
                       <div className="flex flex-col items-center justify-center">
                         <div className={`font-bold text-base ${pointsColor}`}>
                           {result.points > 0 ? '+' : ''}{result.points}
                         </div>
                         <div className="text-[10px] text-slate-600 font-mono mt-0.5">
                           {result.bid}/{result.tricks}
                         </div>
                       </div>
                     </td>
                   );
                 })}
               </tr>
             ))}
             {/* Total Score Footer Row */}
             <tr className="bg-slate-800/50 font-bold text-white">
                <td className="sticky left-0 z-10 bg-slate-800 px-2 py-3 text-center border-r border-t border-slate-700 shadow-[4px_0_24px_-2px_rgba(0,0,0,0.5)]">
                    ∑
                </td>
                {players.map(player => (
                    <td key={player.id} className="px-4 py-3 text-center border-r border-t border-slate-700 last:border-r-0 text-brand-300">
                        {player.scores[player.scores.length - 1] || 0}
                    </td>
                ))}
             </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ScoreTable;
import React, { useState, useEffect } from 'react';
import { Player, GamePhase } from '../types';
import { CheckCircle2, AlertCircle, Minus, Plus, Trophy } from 'lucide-react';

interface RoundInputProps {
  phase: GamePhase;
  players: Player[];
  currentRound: number;
  dealerIndex: number;
  onSubmitBids: (bids: Record<string, number>) => void;
  onSubmitTricks: (tricks: Record<string, number>) => void;
}

const RoundInput: React.FC<RoundInputProps> = ({
  phase,
  players,
  currentRound,
  dealerIndex,
  onSubmitBids,
  onSubmitTricks
}) => {
  const [values, setValues] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);

  // Reset values when phase or round changes
  useEffect(() => {
    const initial: Record<string, number> = {};
    players.forEach(p => initial[p.id] = 0);
    setValues(initial);
    setError(null);
  }, [phase, currentRound, players]);

  const handleValueChange = (playerId: string, val: number) => {
    if (val < 0) return;
    setValues(prev => ({ ...prev, [playerId]: val }));
    setError(null);
  };

  const validateAndSubmit = () => {
    const totalInput = Object.values(values).reduce((sum: number, v: number) => sum + v, 0);

    if (phase === GamePhase.BIDDING) {
      onSubmitBids(values);
    } else if (phase === GamePhase.RESULTS) {
      if (totalInput !== currentRound) {
        setError(`Total tricks (${totalInput}) must equal round number (${currentRound}).`);
        return;
      }
      onSubmitTricks(values);
    }
  };

  const inputLabel = phase === GamePhase.BIDDING ? 'Submit Bids' : 'Submit Results';
  const headerTitle = phase === GamePhase.BIDDING ? `Round ${currentRound}: Bids` : `Round ${currentRound}: Results`;
  const headerSubtitle = phase === GamePhase.BIDDING 
    ? `Tricks predicted (${currentRound} cards)`
    : `Total tricks must equal ${currentRound}`;

  const dealerName = players[dealerIndex].name;

  return (
    <div className="flex flex-col mb-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-4 px-1">
        <div>
            <h2 className="text-xl font-bold text-white leading-tight">
                {headerTitle}
            </h2>
            <p className="text-slate-400 text-sm mt-1">{headerSubtitle}</p>
        </div>
        <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-0.5">Dealer</span>
            <div className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
                {dealerName}
            </div>
        </div>
      </div>

      {/* Card List */}
      <div className="space-y-3">
        {players.map((player, idx) => {
            const isDealer = idx === dealerIndex;
            const currentVal = values[player.id] ?? 0;
            
            return (
                <div 
                    key={player.id} 
                    className={`
                        relative overflow-hidden rounded-2xl border transition-all duration-200
                        ${isDealer ? 'bg-indigo-950/20 border-indigo-500/30' : 'bg-slate-900 border-slate-800'}
                    `}
                >
                    <div className="p-4 flex items-center justify-between gap-4">
                        {/* Player Name Section */}
                        <div className="flex flex-col justify-center min-w-0 flex-1">
                            <span className={`text-lg font-medium truncate ${isDealer ? 'text-indigo-200' : 'text-slate-200'}`}>
                                {player.name}
                            </span>
                            {isDealer && (
                                <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-0.5">
                                    Dealer
                                </span>
                            )}
                        </div>
                        
                        {/* Input Controls */}
                        <div className="flex items-center bg-slate-950/50 rounded-xl p-1.5 border border-slate-800/50 shrink-0">
                            <button 
                                onClick={() => handleValueChange(player.id, currentVal - 1)}
                                className="w-12 h-12 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors active:scale-95 touch-manipulation focus:outline-none focus:ring-2 focus:ring-slate-500"
                                aria-label="Decrease"
                            >
                                <Minus className="w-5 h-5" />
                            </button>
                            
                            <div className="w-14 text-center">
                                <span className="block text-2xl font-bold text-white">
                                    {currentVal}
                                </span>
                            </div>

                            <button 
                                 onClick={() => handleValueChange(player.id, currentVal + 1)}
                                 className="w-12 h-12 rounded-lg bg-brand-600/90 hover:bg-brand-500 text-white flex items-center justify-center transition-colors active:scale-95 touch-manipulation focus:outline-none focus:ring-2 focus:ring-brand-500"
                                 aria-label="Increase"
                            >
                                <Plus className="w-6 h-6" />
                            </button>
                        </div>
                    </div>
                </div>
            );
        })}
      </div>

      {/* Footer / Error Area */}
      <div className="mt-6">
        {error && (
            <div className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-300 text-sm animate-pulse">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span className="leading-snug">{error}</span>
            </div>
        )}
        <button
            onClick={validateAndSubmit}
            className="w-full bg-brand-600 hover:bg-brand-500 text-white text-lg font-bold py-4 rounded-xl transition-all shadow-lg shadow-brand-900/20 active:scale-[0.98] flex items-center justify-center gap-2"
        >
            <CheckCircle2 className="w-6 h-6" />
            {inputLabel}
        </button>
      </div>
    </div>
  );
};

export default RoundInput;
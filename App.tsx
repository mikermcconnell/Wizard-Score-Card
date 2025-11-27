import React, { useState, useEffect } from 'react';
import { Player, GameState, GamePhase, RoundResult } from './types';
import { generateGameCommentary } from './services/geminiService';
import ScoreTable from './components/ScoreTable';
import RoundInput from './components/RoundInput';
import ScoreChart from './components/ScoreChart';
import { Play, Users, Wand2, RefreshCw, BarChart2, Table2, X } from 'lucide-react';

const DECK_SIZE = 60;

function App() {
  // --- Game State ---
  const [gameState, setGameState] = useState<GameState>({
    players: [],
    currentRound: 1,
    totalRounds: 0,
    phase: GamePhase.SETUP,
    dealerIndex: 0,
    roundBids: {},
    roundTricks: {},
    startTime: Date.now(),
  });

  // --- UI State ---
  const [setupPlayerNames, setSetupPlayerNames] = useState<string[]>(['Player 1', 'Player 2', 'Player 3']);
  const [aiCommentary, setAiCommentary] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [mobileViewMode, setMobileViewMode] = useState<'table' | 'chart'>('table');

  // --- Logic ---

  const handleAddPlayer = () => {
    if (setupPlayerNames.length < 6) {
      setSetupPlayerNames([...setupPlayerNames, `Player ${setupPlayerNames.length + 1}`]);
    }
  };

  const handleRemovePlayer = (index: number) => {
    if (setupPlayerNames.length > 3) {
      const newNames = [...setupPlayerNames];
      newNames.splice(index, 1);
      setSetupPlayerNames(newNames);
    }
  };

  const handleNameChange = (index: number, name: string) => {
    const newNames = [...setupPlayerNames];
    newNames[index] = name;
    setSetupPlayerNames(newNames);
  };

  const startGame = () => {
    const numPlayers = setupPlayerNames.length;
    const totalRounds = Math.floor(DECK_SIZE / numPlayers);

    const initialPlayers: Player[] = setupPlayerNames.map((name, i) => ({
      id: `p-${i}`,
      name: name.trim() || `Player ${i + 1}`,
      scores: [],
      history: []
    }));

    setGameState({
      players: initialPlayers,
      currentRound: 1,
      totalRounds: totalRounds,
      phase: GamePhase.BIDDING,
      dealerIndex: 0,
      roundBids: {},
      roundTricks: {},
      startTime: Date.now(),
    });

    setAiCommentary("");
  };

  const handleSubmitBids = (bids: Record<string, number>) => {
    setGameState(prev => ({
      ...prev,
      roundBids: bids,
      phase: GamePhase.RESULTS
    }));
  };

  const handleSubmitTricks = (tricks: Record<string, number>) => {
    // Calculate Scores
    const updatedPlayers = gameState.players.map(player => {
      const bid = gameState.roundBids[player.id];
      const taken = tricks[player.id];
      const diff = Math.abs(bid - taken);
      
      let roundPoints = 0;
      if (diff === 0) {
        roundPoints = 20 + (bid * 10);
      } else {
        roundPoints = -(diff * 10);
      }

      const currentTotal = player.scores.length > 0 ? player.scores[player.scores.length - 1] : 0;
      const newTotal = currentTotal + roundPoints;

      const roundResult: RoundResult = {
        roundNumber: gameState.currentRound,
        bid,
        tricks: taken,
        points: roundPoints
      };

      return {
        ...player,
        scores: [...player.scores, newTotal],
        history: [...player.history, roundResult]
      };
    });

    const nextRound = gameState.currentRound + 1;
    const isGameOver = nextRound > gameState.totalRounds;
    const nextDealer = (gameState.dealerIndex + 1) % updatedPlayers.length;

    setGameState(prev => ({
      ...prev,
      players: updatedPlayers,
      currentRound: isGameOver ? prev.currentRound : nextRound,
      phase: isGameOver ? GamePhase.GAME_OVER : GamePhase.BIDDING,
      dealerIndex: nextDealer,
      roundBids: {},
      roundTricks: {},
    }));

    setAiCommentary(""); 
  };

  const fetchAiAnalysis = async () => {
    setLoadingAi(true);
    const commentary = await generateGameCommentary(gameState);
    setAiCommentary(commentary);
    setLoadingAi(false);
  };

  const resetGame = () => {
    if (window.confirm("Are you sure you want to quit and start a new game?")) {
      setGameState(prev => ({ ...prev, phase: GamePhase.SETUP }));
    }
  };

  // --- Render ---

  if (gameState.phase === GamePhase.SETUP) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 font-sans">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 md:p-8">
          <div className="text-center mb-8">
            <div className="bg-brand-500/10 w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-brand-500/20">
                <Wand2 className="w-7 h-7 text-brand-400" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 tracking-tight">Wizard Keeper</h1>
            <p className="text-slate-400 text-sm">Enterprise Score Tracking</p>
          </div>

          <div className="space-y-3 mb-8">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                <span>Roster ({setupPlayerNames.length}/6)</span>
            </div>
            {setupPlayerNames.map((name, idx) => (
              <div key={idx} className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-medium pointer-events-none">
                    P{idx + 1}
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(idx, e.target.value)}
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-14 pr-10 py-4 text-white placeholder-slate-600 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:outline-none transition-all"
                  placeholder="Enter Name"
                />
                {setupPlayerNames.length > 3 && (
                    <button 
                        onClick={() => handleRemovePlayer(idx)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-red-400 p-1"
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
              </div>
            ))}
            {setupPlayerNames.length < 6 && (
                <button 
                    onClick={handleAddPlayer}
                    className="w-full py-3 border border-dashed border-slate-700 text-slate-500 rounded-xl hover:bg-slate-800 hover:text-brand-300 hover:border-brand-500/30 transition-colors text-sm font-medium"
                >
                    + Add Player
                </button>
            )}
          </div>

          <button
            onClick={startGame}
            className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-brand-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-lg"
          >
            <Play className="w-5 h-5 fill-current" /> Start Match
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans selection:bg-brand-500/30">
      
      {/* Navigation - Sidebar on Desktop, Header on Mobile */}
      <header className="bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 w-full md:w-20 lg:w-64 flex-shrink-0 flex md:flex-col justify-between p-3 md:p-4 z-30 sticky top-0 md:relative">
        <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-6 w-full">
            <div className="flex items-center gap-2 md:w-full">
                <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center shadow-lg shadow-brand-900/50 shrink-0">
                    <Wand2 className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-lg hidden lg:block tracking-tight text-white">Wizard<span className="text-slate-500">Keep</span></span>
                
                {/* Mobile Round Indicator */}
                <div className="md:hidden ml-auto flex items-center gap-3 pr-2">
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] uppercase text-slate-500 font-bold">Round</span>
                        <span className="text-sm font-bold text-white">{gameState.currentRound}<span className="text-slate-600">/{gameState.totalRounds}</span></span>
                    </div>
                </div>
            </div>
            
            <nav className="hidden md:flex flex-col gap-2 w-full">
                <div className="px-3 py-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
                    <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Current Round</div>
                    <div className="text-2xl font-bold text-white">
                        {gameState.phase === GamePhase.GAME_OVER ? 'End' : gameState.currentRound}
                        <span className="text-slate-600 text-sm font-medium"> / {gameState.totalRounds}</span>
                    </div>
                </div>
                
                <div className="px-3 py-2">
                    <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-2">Dealer</div>
                    <div className="flex items-center gap-2 text-slate-200 bg-slate-800/30 p-2 rounded-lg">
                        <Users className="w-4 h-4 text-brand-400" />
                        <span className="truncate">{gameState.players[gameState.dealerIndex].name}</span>
                    </div>
                </div>
            </nav>
        </div>

        <div className="hidden md:flex gap-2 w-full">
            <button 
                onClick={resetGame}
                className="w-full flex items-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-xl text-slate-400 transition-colors text-sm font-medium"
            >
                <RefreshCw className="w-4 h-4" />
                <span className="hidden lg:inline">New Game</span>
            </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-[calc(100vh-64px)] md:h-screen overflow-hidden relative">
        
        {/* Mobile Toolbar / Desktop Header */}
        <div className="min-h-[60px] border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-4 md:px-6 shrink-0 backdrop-blur-sm sticky top-0 z-20">
             <div className="flex items-center gap-4">
                 <h2 className="text-sm md:text-lg font-semibold text-slate-200 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
                    {gameState.phase === GamePhase.GAME_OVER ? 'Match Results' : gameState.phase}
                 </h2>
             </div>
             
             <div className="flex items-center gap-2">
                 {/* Mobile View Toggles */}
                 <div className="flex md:hidden bg-slate-800 rounded-lg p-0.5 border border-slate-700">
                    <button 
                        onClick={() => setMobileViewMode('table')}
                        className={`p-1.5 rounded-md transition-colors ${mobileViewMode === 'table' ? 'bg-slate-600 text-white' : 'text-slate-400'}`}
                    >
                        <Table2 className="w-4 h-4" />
                    </button>
                    <button 
                        onClick={() => setMobileViewMode('chart')}
                        className={`p-1.5 rounded-md transition-colors ${mobileViewMode === 'chart' ? 'bg-slate-600 text-white' : 'text-slate-400'}`}
                    >
                        <BarChart2 className="w-4 h-4" />
                    </button>
                 </div>

                 <button
                    onClick={fetchAiAnalysis}
                    disabled={loadingAi}
                    className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/20 rounded-full text-xs md:text-sm font-medium transition-all active:scale-95"
                 >
                    <Wand2 className={`w-3 h-3 md:w-4 md:h-4 ${loadingAi ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">Ask AI Wizard</span>
                    <span className="sm:hidden">AI</span>
                 </button>
             </div>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 lg:p-8 space-y-6 pb-20 md:pb-6">
            
            {/* AI Commentary Panel */}
            {aiCommentary && (
                <div className="bg-gradient-to-r from-indigo-950/80 to-slate-900 border border-indigo-500/30 p-5 rounded-xl animate-fade-in relative shadow-xl">
                    <button 
                        onClick={() => setAiCommentary("")} 
                        className="absolute top-3 right-3 text-indigo-400 hover:text-white p-1 hover:bg-indigo-500/20 rounded-full transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                    <div className="flex gap-4">
                        <div className="mt-1 bg-indigo-500/20 p-2.5 rounded-xl h-fit border border-indigo-500/20 hidden sm:block">
                             <Wand2 className="w-5 h-5 text-indigo-300" />
                        </div>
                        <div className="pr-6">
                            <h4 className="text-indigo-200 font-bold text-sm mb-1 uppercase tracking-wider">Analysis</h4>
                            <p className="text-slate-200 text-sm md:text-base leading-relaxed">{aiCommentary}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Input Area */}
            {gameState.phase !== GamePhase.GAME_OVER && (
                 <RoundInput 
                    phase={gameState.phase}
                    players={gameState.players}
                    currentRound={gameState.currentRound}
                    dealerIndex={gameState.dealerIndex}
                    onSubmitBids={handleSubmitBids}
                    onSubmitTricks={handleSubmitTricks}
                 />
            )}

            {/* Game Over Banner */}
            {gameState.phase === GamePhase.GAME_OVER && (
                <div className="bg-gradient-to-br from-yellow-900/40 to-amber-900/10 border border-yellow-500/30 p-8 rounded-2xl text-center mb-6 shadow-2xl">
                    <h2 className="text-4xl font-black text-yellow-400 mb-2 uppercase tracking-tight">Game Over</h2>
                    <p className="text-slate-300">
                        Champion: <span className="text-white font-bold text-xl ml-2">{[...gameState.players].sort((a,b) => (b.scores[b.scores.length-1] || 0) - (a.scores[a.scores.length-1] || 0))[0].name}</span>
                    </p>
                    <div className="mt-6">
                        <button onClick={resetGame} className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-full text-white font-medium transition-colors">
                            Play Again
                        </button>
                    </div>
                </div>
            )}

            {/* Visualization Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:h-[500px]">
                
                {/* Mobile View Toggle Logic */}
                <div className={`lg:col-span-2 h-[400px] lg:h-full ${mobileViewMode === 'table' ? 'block' : 'hidden lg:block'}`}>
                    <ScoreTable players={gameState.players} currentRound={gameState.currentRound} />
                </div>
                
                <div className={`lg:col-span-1 flex flex-col gap-6 ${mobileViewMode === 'chart' ? 'block' : 'hidden lg:flex'}`}>
                     <ScoreChart players={gameState.players} currentRound={gameState.currentRound} />
                     
                     <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
                        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">Prediction Accuracy</h3>
                        <div className="space-y-4">
                            {gameState.players.map(p => {
                                const roundsPlayed = p.history.length;
                                const successCount = p.history.filter(h => h.bid === h.tricks).length;
                                const rate = roundsPlayed ? Math.round((successCount / roundsPlayed) * 100) : 0;
                                return (
                                    <div key={p.id} className="flex justify-between text-sm items-center">
                                        <span className="text-slate-300 font-medium">{p.name}</span>
                                        <div className="flex items-center gap-3">
                                            <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                <div 
                                                    className={`h-full rounded-full ${rate > 70 ? 'bg-emerald-500' : rate > 40 ? 'bg-yellow-500' : 'bg-rose-500'}`} 
                                                    style={{ width: `${rate}%` }}
                                                ></div>
                                            </div>
                                            <span className={`font-mono w-9 text-right ${rate > 50 ? 'text-emerald-400' : 'text-slate-500'}`}>{rate}%</span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                     </div>
                </div>
            </div>
        </div>
      </main>
    </div>
  );
}

export default App;
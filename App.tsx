import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RotateCcw, 
  Gamepad2,
  BookOpen,
  Trophy,
  CheckCircle2,
  XCircle,
  Heart,
  Star,
  Zap,
  ArrowRight
} from 'lucide-react';

// --- Types ---

interface Question {
  sentence: string;
  translation: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  emoji: string;
}

// --- Data (20 Simple Examples) ---

const PRONOUN_QUESTIONS: Question[] = [
  { sentence: "___ soy Arthur.", translation: "Ես Արթուրն եմ:", options: ["Yo", "Tú", "Él"], correctAnswer: "Yo", explanation: "Yo = Ես", emoji: "👦" },
  { sentence: "___ eres mi amigo.", translation: "Դու իմ ընկերն ես:", options: ["Yo", "Tú", "Ella"], correctAnswer: "Tú", explanation: "Tú = Դու", emoji: "🤝" },
  { sentence: "___ es un niño.", translation: "Նա (տղա) տղա է:", options: ["Él", "Ella", "Yo"], correctAnswer: "Él", explanation: "Él = Նա (արական)", emoji: "👦" },
  { sentence: "___ es una niña.", translation: "Նա (աղջիկ) աղջիկ է:", options: ["Él", "Ella", "Tú"], correctAnswer: "Ella", explanation: "Ella = Նա (իգական)", emoji: "👧" },
  { sentence: "___ somos felices.", translation: "Մենք երջանիկ ենք:", options: ["Nosotros", "Vosotros", "Ellos"], correctAnswer: "Nosotros", explanation: "Nosotros = Մենք", emoji: "😊" },
  { sentence: "___ sois inteligentes.", translation: "Դուք (Իսպանիայում) խելացի եք:", options: ["Nosotros", "Vosotros", "Ellas"], correctAnswer: "Vosotros", explanation: "Vosotros = Դուք", emoji: "💡" },
  { sentence: "___ son hermanos.", translation: "Նրանք եղբայրներ են:", options: ["Ellos", "Ellas", "Nosotros"], correctAnswer: "Ellos", explanation: "Ellos = Նրանք (արական)", emoji: "👬" },
  { sentence: "___ son hermanas.", translation: "Նրանք (աղջիկներ) քույրեր են:", options: ["Ellos", "Ellas", "Vosotras"], correctAnswer: "Ellas", explanation: "Ellas = Նրանք (իգական)", emoji: "👭" },
  { sentence: "___ hablo español.", translation: "Ես խոսում եմ իսպաներեն:", options: ["Yo", "Tú", "Él"], correctAnswer: "Yo", explanation: "Yo = Ես", emoji: "🗣️" },
  { sentence: "___ comes pizza.", translation: "Դու պիցցա ես ուտում:", options: ["Yo", "Tú", "Ella"], correctAnswer: "Tú", explanation: "Tú = Դու", emoji: "🍕" },
  { sentence: "___ juega fútbol.", translation: "Նա (տղա) ֆուտբոլ է խաղում:", options: ["Él", "Ella", "Yo"], correctAnswer: "Él", explanation: "Él = Նա (արական)", emoji: "⚽" },
  { sentence: "___ canta bien.", translation: "Նա (աղջիկ) լավ է երգում:", options: ["Él", "Ella", "Tú"], correctAnswer: "Ella", explanation: "Ella = Նա (իգական)", emoji: "🎤" },
  { sentence: "___ vivimos aquí.", translation: "Մենք ապրում ենք այստեղ:", options: ["Nosotros", "Vosotros", "Ellos"], correctAnswer: "Nosotros", explanation: "Nosotros = Մենք", emoji: "🏠" },
  { sentence: "___ bailáis mucho.", translation: "Դուք շատ եք պարում:", options: ["Nosotros", "Vosotros", "Ellas"], correctAnswer: "Vosotros", explanation: "Vosotros = Դուք", emoji: "💃" },
  { sentence: "___ corren rápido.", translation: "Նրանք արագ են վազում:", options: ["Ellos", "Ellas", "Nosotros"], correctAnswer: "Ellos", explanation: "Ellos = Նրանք (արական)", emoji: "🏃" },
  { sentence: "___ leen libros.", translation: "Նրանք (աղջիկներ) գրքեր են կարդում:", options: ["Ellos", "Ellas", "Vosotras"], correctAnswer: "Ellas", explanation: "Ellas = Նրանք (իգական)", emoji: "📚" },
  { sentence: "___ tengo un perro.", translation: "Ես շուն ունեմ:", options: ["Yo", "Tú", "Él"], correctAnswer: "Yo", explanation: "Yo = Ես", emoji: "🐶" },
  { sentence: "___ tienes un gato.", translation: "Դու կատու ունես:", options: ["Yo", "Tú", "Ella"], correctAnswer: "Tú", explanation: "Tú = Դու", emoji: "🐱" },
  { sentence: "___ tiene una bici.", translation: "Նա (տղա) հեծանիվ ունի:", options: ["Él", "Ella", "Yo"], correctAnswer: "Él", explanation: "Él = Նա (արական)", emoji: "🚲" },
  { sentence: "___ tenemos clase.", translation: "Մենք դաս ունենք:", options: ["Nosotros", "Vosotros", "Ellos"], correctAnswer: "Nosotros", explanation: "Nosotros = Մենք", emoji: "🏫" }
];

export default function App() {
  const [gameState, setGameState] = useState<'menu' | 'theory' | 'game' | 'results'>('menu');
  
  // Game Logic State
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  const startGame = () => {
    setCurrentIdx(0);
    setScore(0);
    setLives(3);
    setStreak(0);
    setFeedback(null);
    setSelectedOption(null);
    setGameState('game');
  };

  const handleAnswer = (ans: string) => {
    if (selectedOption || lives <= 0) return;
    
    setSelectedOption(ans);
    const isCorrect = ans === PRONOUN_QUESTIONS[currentIdx].correctAnswer;
    
    if (isCorrect) {
      setScore(s => s + 10 + (streak * 2));
      setStreak(prev => prev + 1);
      setFeedback('correct');
    } else {
      setLives(prev => prev - 1);
      setStreak(0);
      setFeedback('wrong');
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }

    setTimeout(() => {
      if (currentIdx + 1 < PRONOUN_QUESTIONS.length && (isCorrect || lives > 1)) {
        setCurrentIdx(prev => prev + 1);
        setFeedback(null);
        setSelectedOption(null);
      } else {
        setGameState('results');
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white font-sans selection:bg-indigo-500/30 overflow-hidden relative">
      {/* Animated Background Gradients */}
      <div className="fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-purple-600/20 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <main className="max-w-xl mx-auto min-h-screen flex flex-col p-6 relative z-10">
        <AnimatePresence mode="wait">
          
          {/* MENU STATE */}
          {gameState === 'menu' && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="flex-1 flex flex-col items-center justify-center text-center space-y-12"
            >
              <div className="space-y-4">
                <motion.div 
                  animate={{ rotate: [0, -5, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 4 }}
                  className="w-32 h-32 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-[40px] flex items-center justify-center mx-auto shadow-2xl shadow-indigo-500/20"
                >
                  <Star className="w-16 h-16 text-white fill-white" />
                </motion.div>
                <h1 className="text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-white/50">
                  PRONOMBRES
                </h1>
                <p className="text-indigo-300/60 font-bold uppercase tracking-[0.2em] text-sm">Arthur's Super Game</p>
              </div>

              <div className="w-full space-y-4">
                <button
                  onClick={startGame}
                  className="group relative w-full py-6 bg-indigo-600 hover:bg-indigo-500 rounded-3xl font-black text-2xl transition-all active:scale-95 flex items-center justify-center gap-4 shadow-xl shadow-indigo-600/20 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  ՍԿՍԵԼ ԽԱՂԸ
                  <Gamepad2 className="w-8 h-8" />
                </button>
                
                <button
                  onClick={() => setGameState('theory')}
                  className="w-full py-5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-3xl font-bold text-xl transition-all flex items-center justify-center gap-3"
                >
                  ԻՆՉՊԵՍ ԽԱՂԱԼ?
                  <BookOpen className="w-6 h-6 text-indigo-400" />
                </button>
              </div>
            </motion.div>
          )}

          {/* THEORY STATE */}
          {gameState === 'theory' && (
            <motion.div
              key="theory"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="flex-1 flex flex-col py-8"
            >
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-3xl font-black tracking-tight">ՊԱՐԶ ԿԱՆՈՆՆԵՐ</h2>
                <button onClick={() => setGameState('menu')} className="p-3 bg-white/5 rounded-2xl border border-white/10">
                  <RotateCcw className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4 flex-1">
                {[
                  { p: "Yo", m: "Ես", c: "bg-blue-500/20 border-blue-500/30 text-blue-400" },
                  { p: "Tú", m: "Դու", c: "bg-emerald-500/20 border-emerald-500/30 text-emerald-400" },
                  { p: "Él / Ella", m: "Նա", c: "bg-purple-500/20 border-purple-500/30 text-purple-400" },
                  { p: "Nosotros", m: "Մենք", c: "bg-orange-500/20 border-orange-500/30 text-orange-400" },
                  { p: "Vosotros", m: "Դուք", c: "bg-pink-500/20 border-pink-500/30 text-pink-400" },
                  { p: "Ellos / Ellas", m: "Նրանք", c: "bg-indigo-500/20 border-indigo-500/30 text-indigo-400" },
                ].map((item, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`flex items-center justify-between p-5 rounded-[24px] border ${item.c}`}
                  >
                    <span className="text-2xl font-black">{item.p}</span>
                    <ArrowRight className="w-5 h-5 opacity-50" />
                    <span className="text-xl font-bold">{item.m}</span>
                  </motion.div>
                ))}
              </div>

              <button
                onClick={startGame}
                className="mt-8 w-full py-6 bg-indigo-600 rounded-3xl font-black text-2xl flex items-center justify-center gap-4"
              >
                ՊԱՏՐԱՍՏ ԵՄ!
                <Zap className="w-7 h-7 fill-current" />
              </button>
            </motion.div>
          )}

          {/* GAME STATE */}
          {gameState === 'game' && (
            <motion.div
              key="game"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col py-4"
            >
              {/* HUD */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex gap-1.5">
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ scale: i < lives ? 1 : 0.8, opacity: i < lives ? 1 : 0.2 }}
                    >
                      <Heart className={`w-7 h-7 ${i < lives ? 'text-red-500 fill-red-500' : 'text-white/20'}`} />
                    </motion.div>
                  ))}
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="px-4 py-1.5 bg-indigo-500/20 border border-indigo-500/30 rounded-full flex items-center gap-2">
                    <Star className="w-4 h-4 text-indigo-400 fill-indigo-400" />
                    <span className="font-black text-indigo-400">{score}</span>
                  </div>
                  {streak > 1 && (
                    <motion.div 
                      initial={{ scale: 0 }} animate={{ scale: 1 }}
                      className="px-3 py-1.5 bg-orange-500 rounded-full text-[10px] font-black italic"
                    >
                      COMBO x{streak}
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 bg-white/5 rounded-full mb-12 overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentIdx + 1) / PRONOUN_QUESTIONS.length) * 100}%` }}
                />
              </div>

              {/* Question Card */}
              <motion.div
                key={currentIdx}
                animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
                className="flex-1 flex flex-col items-center justify-center text-center space-y-8"
              >
                <div className="text-8xl mb-4">{PRONOUN_QUESTIONS[currentIdx].emoji}</div>
                <div className="space-y-4">
                  <h3 className="text-4xl font-black leading-tight tracking-tight px-4">
                    {PRONOUN_QUESTIONS[currentIdx].sentence.split('___').map((part, i, arr) => (
                      <React.Fragment key={i}>
                        {part}
                        {i < arr.length - 1 && (
                          <span className="inline-block w-24 h-1 bg-indigo-500 mx-2 align-middle rounded-full" />
                        )}
                      </React.Fragment>
                    ))}
                  </h3>
                  <p className="text-xl font-bold text-white/40 italic">
                    {PRONOUN_QUESTIONS[currentIdx].translation}
                  </p>
                </div>

                <div className="w-full grid grid-cols-1 gap-3 pt-8">
                  {PRONOUN_QUESTIONS[currentIdx].options.map((option, i) => {
                    const isSelected = selectedOption === option;
                    const isCorrect = option === PRONOUN_QUESTIONS[currentIdx].correctAnswer;
                    
                    let style = "bg-white/5 border-white/10 hover:bg-white/10";
                    if (selectedOption) {
                      if (isCorrect) style = "bg-emerald-500 border-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.3)]";
                      else if (isSelected) style = "bg-red-500 border-red-400 shadow-[0_0_40px_rgba(239,68,68,0.3)]";
                      else style = "opacity-20 scale-95";
                    }

                    return (
                      <motion.button
                        key={i}
                        whileTap={{ scale: 0.95 }}
                        disabled={!!selectedOption}
                        onClick={() => handleAnswer(option)}
                        className={`py-6 px-8 rounded-[32px] font-black text-2xl border transition-all duration-300 flex items-center justify-between ${style}`}
                      >
                        {option}
                        {selectedOption && isCorrect && <CheckCircle2 className="w-8 h-8" />}
                        {selectedOption && isSelected && !isCorrect && <XCircle className="w-8 h-8" />}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* RESULTS STATE */}
          {gameState === 'results' && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 flex flex-col items-center justify-center text-center space-y-10"
            >
              <div className="relative">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
                  className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full"
                />
                <div className="w-40 h-40 bg-white/5 border border-white/10 rounded-full flex items-center justify-center relative z-10">
                  <Trophy className="w-20 h-20 text-yellow-400" />
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-5xl font-black tracking-tighter">ԱՎԱՐՏ!</h2>
                <p className="text-indigo-300/60 font-bold text-xl uppercase tracking-widest">Arthur's Score</p>
              </div>

              <div className="text-7xl font-black text-indigo-400 tabular-nums">
                {score}
              </div>

              <div className="w-full grid grid-cols-2 gap-4">
                <div className="bg-white/5 p-6 rounded-[32px] border border-white/10">
                  <div className="text-white/40 text-xs font-black uppercase mb-1">ՃԻՇՏ</div>
                  <div className="text-3xl font-black">{currentIdx + 1} / 20</div>
                </div>
                <div className="bg-white/5 p-6 rounded-[32px] border border-white/10">
                  <div className="text-white/40 text-xs font-black uppercase mb-1">ԼԱՎԱԳՈՒՅՆ</div>
                  <div className="text-3xl font-black">🔥 {streak}</div>
                </div>
              </div>

              <button
                onClick={() => setGameState('menu')}
                className="w-full py-6 bg-white text-black rounded-[32px] font-black text-2xl flex items-center justify-center gap-4 transition-transform active:scale-95"
              >
                ԿՐԿՆԵԼ
                <RotateCcw className="w-7 h-7" />
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Footer Branding */}
      <footer className="fixed bottom-6 w-full text-center pointer-events-none opacity-20">
        <span className="text-[10px] font-black tracking-[0.5em] uppercase">Spanish Master • Arthur Edition</span>
      </footer>
    </div>
  );
}

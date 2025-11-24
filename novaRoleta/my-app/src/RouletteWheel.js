import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';

// Importar e Registrar módulos do Chart.js
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend,
  BarElement 
} from 'chart.js';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend,
  BarElement 
);

// ==========================================================
// === ESTILOS (mantive inline para facilidade de portabilidade)
// ==========================================================
const CasinoStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&display=swap');
    :root {
      --bg-color: linear-gradient(135deg, #1e1e2f, #0a0a1a);
      --card-gradient: linear-gradient(145deg, #3a3a5a, #2a2a4a);
      --modal-color: #383850; 
      --text-color: #ffffff;
      --text-color-dim: #e0e0e0;
      --primary-gold: #ffdd44;
      --primary-gold-dark: #ccaa00;
      --red-bet: #e74c3c;
      --black-bet: #34495e;
      --green-success: #2ecc71;
      --shadow-color: rgba(0, 0, 0, 0.6);
      --inner-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.3);
    }
    body { font-family: 'Montserrat', sans-serif; background: var(--bg-color); color: var(--text-color); margin: 0; padding: 20px; }
    * { box-sizing: border-box; }
    .main-layout-container { display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: 20px; max-width: 1400px; margin: auto; }
    .card { background: var(--card-gradient); border-radius: 14px; padding: 20px; box-shadow: 0 10px 30px var(--shadow-color); border: 1px solid rgba(255,255,255,0.06); }
    .betting-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .bet-button { padding: 12px; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
    .indicator-arrow { position: absolute; top: -12px; left: 50%; transform: translateX(-50%); border-left: 12px solid transparent; border-right: 12px solid transparent; border-top: 18px solid var(--primary-gold); z-index: 10; }
    .roulette-svg-wrapper { position: relative; width: 100%; max-width: 420px; margin: auto; }
    .svg-roulette { width: 100%; height: auto; transition: transform 3s cubic-bezier(0.33, 1, 0.68, 1); border-radius: 50%; display: block; }
    .modal-overlay { position: fixed; inset: 0; display:flex; align-items:center; justify-content:center; background: rgba(0,0,0,0.8); z-index: 9999; }
    .modal-content { background: var(--modal-color); padding: 24px; border-radius: 10px; color: var(--text-color); max-width: 480px; width: 90%; }
  `}</style>
);

// ==========================================================
// === CONSTANTES E FUNÇÕES PURAS
// ==========================================================
const ROULETTE_WHEEL_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];
const NUMBER_COLORS = {
  0: 'green', 32: 'red', 15: 'black', 19: 'red', 4: 'black', 21: 'red', 2: 'black', 25: 'red', 17: 'black', 34: 'red', 6: 'black', 27: 'red', 13: 'black', 36: 'red', 11: 'black', 30: 'red', 8: 'black', 23: 'red', 10: 'black', 5: 'red', 24: 'black', 16: 'red', 33: 'black', 1: 'red', 20: 'black', 14: 'red', 31: 'black', 9: 'red', 22: 'black', 18: 'red', 29: 'black', 7: 'red', 28: 'black', 12: 'red', 35: 'black', 3: 'red', 26: 'black'
};
// 1. Defina os arrays fixos (Vermelho e Preto) e a lista base (1 a 36)
const RED_NUMBERS = [32, 19, 21, 25, 34, 27, 36, 30, 23, 5, 16, 1, 14, 9, 18, 7, 12, 3];
const BLACK_NUMBERS = [15, 4, 2, 17, 6, 13, 11, 8, 10, 24, 33, 20, 31, 22, 29, 28, 35, 26];

// Cria um array base de números de 1 a 36
const ALL_NUMBERS = Array.from({ length: 36 }, (_, i) => i + 1);

// 2. Criação dinâmica do BET_GROUPS
const BET_GROUPS = {
    // Cores (Mantidas fixas)
    'red': RED_NUMBERS,
    'black': BLACK_NUMBERS,

    // Dúzias (Derivadas por fatiamento)
    'dozen1': ALL_NUMBERS.slice(0, 12), // 1-12 (índices 0 a 11)
    'dozen2': ALL_NUMBERS.slice(12, 24), // 13-24 (índices 12 a 23)
    'dozen3': ALL_NUMBERS.slice(24, 36), // 25-36 (índices 24 a 35)

    // Metades (Derivadas por fatiamento)
    'low': ALL_NUMBERS.slice(0, 18), // 1-18
    'high': ALL_NUMBERS.slice(18, 36), // 19-36

    // Par/Ímpar (Derivadas por filtro)
    'even': ALL_NUMBERS.filter(n => n % 2 === 0),
    'odd': ALL_NUMBERS.filter(n => n % 2 !== 0),
};

// Se você precisar manter tudo em um único objeto, use esta versão final:
/*
const BET_GROUPS = (() => {
    const ALL_NUMBERS = Array.from({ length: 36 }, (_, i) => i + 1);
    const RED_NUMBERS = [32, 19, 21, 25, 34, 27, 36, 30, 23, 5, 16, 1, 14, 9, 18, 7, 12, 3];
    const BLACK_NUMBERS = [15, 4, 2, 17, 6, 13, 11, 8, 10, 24, 33, 20, 31, 22, 29, 28, 35, 26];

    return {
        'red': RED_NUMBERS,
        'black': BLACK_NUMBERS,
        
        'dozen1': ALL_NUMBERS.slice(0, 12),
        'dozen2': ALL_NUMBERS.slice(12, 24),
        'dozen3': ALL_NUMBERS.slice(24, 36),

        'low': ALL_NUMBERS.slice(0, 18),
        'high': ALL_NUMBERS.slice(18, 36),

        'even': ALL_NUMBERS.filter(n => n % 2 === 0),
        'odd': ALL_NUMBERS.filter(n => n % 2 !== 0),
    };
})();
*/
const PAYOUTS = { number: 32.5, dozen: 1.8, basic: 0.9 };

const getWinnings = (winningNumber, bet) => {
  if (!bet || !bet.type) return 0;
  const { type, details, amount } = bet;
  if (type === 'number') {
    return (details === winningNumber) ? amount * PAYOUTS.number : 0;
  }
  if (winningNumber === 0) return 0;
  if (BET_GROUPS[type]) {
    const payoutMultiplier = type.startsWith('dozen') ? PAYOUTS.dozen : PAYOUTS.basic;
    return BET_GROUPS[type].includes(winningNumber) ? amount * payoutMultiplier : 0;
  }
  return 0;
};

// --- Helpers SVG ---
const getCoordinatesForPercent = (percent) => {
  const x = Math.cos(2 * Math.PI * percent);
  const y = Math.sin(2 * Math.PI * percent);
  return [x, y];
};
const describeArc = (x, y, radius, startAngle, endAngle) => {
  const start = getCoordinatesForPercent(startAngle / 360);
  const end = getCoordinatesForPercent(endAngle / 360);
  const [startX, startY] = [x + start[0] * radius, y + start[1] * radius];
  const [endX, endY] = [x + end[0] * radius, y + end[1] * radius];
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [`M`, x, y, `L`, startX, startY, `A`, radius, radius, 0, largeArcFlag, 1, endX, endY, `Z`].join(' ');
};

// ==========================================================
// === COMPONENTES
// ==========================================================
const SvgRoulette = React.memo(({ rotation }) => {
  const totalNumbers = ROULETTE_WHEEL_ORDER.length;
  const segmentAngle = 360 / totalNumbers;
  const radius = 100;
  const center = 105;

  return (
    <svg
      className="svg-roulette"
      viewBox="0 0 210 210"
      style={{ transform: `rotate(${rotation}deg)` }}
      aria-hidden
    >
      <g>
        {ROULETTE_WHEEL_ORDER.map((number, index) => {
          const color = NUMBER_COLORS[number] || 'gray';
          const startAngle = segmentAngle * index - (segmentAngle / 2) - 90;
          const endAngle = segmentAngle * (index + 1) - (segmentAngle / 2) - 90;
          const textAngleRad = ((startAngle + endAngle) / 2) * (Math.PI / 180);
          const textX = center + Math.cos(textAngleRad) * (radius * 0.7);
          const textY = center + Math.sin(textAngleRad) * (radius * 0.7);
          const textRotation = (startAngle + endAngle) / 2 + 90;

          return (
            <g key={`seg-${index}-${number}`}>
              <path d={describeArc(center, center, radius, startAngle, endAngle)} fill={color} />
              <text
                x={textX}
                y={textY}
                fill="white"
                fontSize="8"
                fontWeight="bold"
                textAnchor="middle"
                dominantBaseline="middle"
                transform={`rotate(${textRotation}, ${textX}, ${textY})`}
              >
                {number}
              </text>
            </g>
          );
        })}
      </g>
      <circle cx={center} cy={center} r={radius} fill="none" stroke="#555" strokeWidth="2" />
      <circle cx={center} cy={center} r={radius * 0.9} fill="none" stroke="#777" strokeWidth="1" opacity="0.5" />
      <circle cx={center} cy={center} r="8" fill="url(#gradientePino)" stroke="#333" strokeWidth="1" />
      <defs>
        <radialGradient id="gradientePino">
          <stop offset="0%" stopColor="#fff" />
          <stop offset="100%" stopColor="#aaa" />
        </radialGradient>
      </defs>
    </svg>
  );
});

const ProfitLossChart = React.memo(({ roundData }) => {
  const chartData = useMemo(() => {
    const dataSlice = roundData.slice(-100);
    const totalRounds = roundData.length;
    return {
      labels: Array.from({ length: dataSlice.length }, (_, i) => i + 1 + Math.max(0, totalRounds - 100)),
      datasets: [{
        label: 'Lucro/Prejuízo por Rodada',
        data: dataSlice,
        backgroundColor: (context) => (context.raw >= 0 ? 'rgba(46, 204, 113, 0.7)' : 'rgba(231, 76, 60, 0.7)'),
        borderColor: (context) => (context.raw >= 0 ? 'rgba(46, 204, 113, 1)' : 'rgba(231, 76, 60, 1)'),
        borderWidth: 1,
      }],
    };
  }, [roundData]);

  const chartOptions = useMemo(() => ({
    responsive: true, maintainAspectRatio: false, animation: { duration: 0 },
    plugins: {
      legend: { display: false },
      title: { display: true, text: `Lucro/Prejuízo (${roundData.length > 100 ? `Últimas 100 de ${roundData.length}` : `Total de ${roundData.length}`} Rodadas)`, color: 'white' },
      tooltip: {
        callbacks: { label: (context) => `Rodada ${context.label}: $${context.raw.toFixed(2)}` },
      }
    },
    scales: {
      x: { ticks: { color: 'white' }, grid: { display: false } },
      y: { ticks: { color: 'white' }, grid: { color: 'rgba(255,255,255,0.08)' } }
    }
  }), [roundData.length]);

  return <div style={{ height: 340 }}><Bar data={chartData} options={chartOptions} /></div>;
});

const PayoutChart = React.memo(() => {
  const chartData = useMemo(() => ({
    labels: ['Número Único', 'Dúzia', 'Cor/Par/Metade'],
    datasets: [{ label: 'Multiplicador', data: [PAYOUTS.number, PAYOUTS.dozen, PAYOUTS.basic] }]
  }), []);

  const chartOptions = useMemo(() => ({ indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }), []);
  return <div style={{ height: 160 }}><Bar data={chartData} options={chartOptions} /></div>;
});

const Modal = ({ show, title, message, onClose }) => {
  if (!show) return null;
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        <p>{message}</p>
        <div style={{ textAlign: 'right' }}>
          <button onClick={onClose} style={{ padding: '8px 14px', borderRadius: 8, cursor: 'pointer' }}>Fechar</button>
        </div>
      </div>
    </div>
  );
};

const BetButton = ({ type, label, currentType, onClick, disabled }) => (
  <button
    className={`bet-button ${currentType === type ? 'active' : ''}`}
    onClick={() => onClick(type)}
    disabled={disabled}
    aria-pressed={currentType === type}
  >
    {label}
  </button>
);

// ==========================================================
// === COMPONENTE PRINCIPAL
// ==========================================================
export default function RouletteWheel() {
  const [balance, setBalance] = useState(1000);
  const [roundHistory, setRoundHistory] = useState([]);
  const [selectedNumber, setSelectedNumber] = useState(null);
  const [rotation, setRotation] = useState(0);
  const rotationRef = useRef(rotation);
  const [gameState, setGameState] = useState({ isSpinning: false, isSimulating: false });
  const mountedRef = useRef(true);
  const timersRef = useRef([]);

  const [modal, setModal] = useState({ show: false, title: '', message: '' });
  const [bet, setBet] = useState({ type: null, details: null, amount: 0 });

  // Keep rotationRef in sync to use inside async functions
  useEffect(() => { rotationRef.current = rotation; }, [rotation]);

  // cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      // clear any timeouts
      timersRef.current.forEach(id => clearTimeout(id));
      timersRef.current.length = 0;
    };
  }, []);

  const openModal = useCallback((title, message) => setModal({ show: true, title, message }), []);
  const closeModal = useCallback(() => setModal({ show: false, title: '', message: '' }), []);

  const selectBetType = useCallback((type) => setBet(prev => ({ ...prev, type, details: null })), []);

  const handleNumberBetChange = useCallback((e) => {
    const str = e.target.value;
    const num = parseInt(str, 10);
    setBet(prev => ({ ...prev, type: (!isNaN(num) && str !== '') ? 'number' : prev.type, details: (!isNaN(num) && str !== '') ? num : null }));
  }, []);

  const handleBetAmountChange = useCallback((e) => {
    const amount = parseInt(e.target.value, 10) || 0;
    setBet(prev => ({ ...prev, amount }));
  }, []);

  const validateBet = useCallback((b) => {
    if (!b || !b.type) { openModal('Aposta Inválida', 'Por favor selecione um tipo de aposta.'); return false; }
    if (b.type === 'number' && (b.details === null || b.details < 0 || b.details > 36)) { openModal('Aposta Inválida', 'Informe número entre 0 e 36.'); return false; }
    if (b.amount <= 0 || b.amount > balance) { openModal('Aposta Inválida', `Valor inválido. Saldo: $${balance.toFixed(2)}`); return false; }
    return true;
  }, [balance, openModal]);

  // Wait helper that tracks timers so we can clear them on unmount
  const wait = useCallback((ms) => new Promise(resolve => {
    const id = setTimeout(() => { resolve(); timersRef.current = timersRef.current.filter(x => x !== id); }, ms);
    timersRef.current.push(id);
  }), []);

  const spinWheel = useCallback(async (currentBet) => {
    if (!validateBet(currentBet)) return;

    setGameState({ isSpinning: true, isSimulating: false });
    setSelectedNumber(null);

    const totalNumbers = ROULETTE_WHEEL_ORDER.length;
    const winningIndex = Math.floor(Math.random() * totalNumbers);
    const winningNumber = ROULETTE_WHEEL_ORDER[winningIndex];

    const segmentAngle = 360 / totalNumbers;
    const targetAngle = -(winningIndex * segmentAngle);
    const randomOffset = (Math.random() * (segmentAngle * 0.8)) - (segmentAngle * 0.4);

    // Use functional update to avoid stale rotation
    setRotation(prev => {
      const final = prev + 3600 + targetAngle + randomOffset;
      return final;
    });

    await wait(3000); // animation duration

    if (!mountedRef.current) return; // guard

    setSelectedNumber(winningNumber);
    const profit = getWinnings(winningNumber, currentBet);

    await wait(700);
    if (!mountedRef.current) return;

    if (profit > 0) {
      setBalance(prev => prev + profit + currentBet.amount);
      setRoundHistory(prev => [...prev, profit]);
      openModal('Parabéns!', `Você ganhou $${profit.toFixed(2)} (número ${winningNumber})`);
    } else {
      setRoundHistory(prev => [...prev, -currentBet.amount]);
      if (balance - currentBet.amount <= 0) {
        setBalance(0);
        openModal('Fim de Jogo!', `Você perdeu tudo. Número: ${winningNumber}`);
      } else {
        // balance was already decreased by placeBet before calling spinWheel in caller
        openModal('Que Pena!', `Você perdeu $${currentBet.amount}. Número: ${winningNumber}`);
      }
    }

    if (mountedRef.current) setGameState({ isSpinning: false, isSimulating: false });
  }, [wait, openModal, validateBet, balance]);

  const placeBet = useCallback(() => {
    if (gameState.isSpinning || gameState.isSimulating) return;
    const currentBet = bet;
    if (!validateBet(currentBet)) return;

    // deduct immediately
    setBalance(prev => prev - currentBet.amount);

    // fire spin
    spinWheel(currentBet);
  }, [bet, validateBet, spinWheel, gameState]);

  const runSimulation = useCallback(() => {
    if (gameState.isSpinning || gameState.isSimulating) return;
    const simBet = { ...bet };
    if (!validateBet(simBet)) return;

    setGameState({ isSpinning: false, isSimulating: true });

    let currentSimBalance = balance;
    const history = [];
    const rounds = 1000;

    for (let i = 0; i < rounds; i++) {
      if (currentSimBalance < simBet.amount) break;
      currentSimBalance -= simBet.amount;
      const winningIndex = Math.floor(Math.random() * ROULETTE_WHEEL_ORDER.length);
      const winningNumber = ROULETTE_WHEEL_ORDER[winningIndex];
      const profit = getWinnings(winningNumber, simBet);
      if (profit > 0) { currentSimBalance += profit + simBet.amount; history.push(profit); }
      else history.push(-simBet.amount);
    }

    setBalance(currentSimBalance);
    setRoundHistory(prev => [...prev, ...history]);
    openModal('Simulação Concluída', `Rodadas: ${history.length}. Saldo final: $${currentSimBalance.toFixed(2)}`);
    setGameState({ isSpinning: false, isSimulating: false });
  }, [bet, balance, openModal, validateBet, gameState]);

  const isUIBlocked = gameState.isSpinning || gameState.isSimulating;

  return (
    <>
      <CasinoStyles />
      <div className="main-layout-container">
        <div className="card">
          <h2>Faça sua Aposta</h2>
          <div className="betting-grid" role="group" aria-label="Apostas"> 
            <BetButton type="low" label="1-18" currentType={bet.type} onClick={selectBetType} disabled={isUIBlocked} />
            <BetButton type="even" label="Par" currentType={bet.type} onClick={selectBetType} disabled={isUIBlocked} />
            <BetButton type="red" label="Vermelho" currentType={bet.type} onClick={selectBetType} disabled={isUIBlocked} />
            <BetButton type="black" label="Preto" currentType={bet.type} onClick={selectBetType} disabled={isUIBlocked} />
            <BetButton type="odd" label="Ímpar" currentType={bet.type} onClick={selectBetType} disabled={isUIBlocked} />
            <BetButton type="high" label="19-36" currentType={bet.type} onClick={selectBetType} disabled={isUIBlocked} />
          </div>

          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <input type="number" placeholder="Número (0-36)" value={bet.details ?? ''} onChange={handleNumberBetChange} min="0" max="36" disabled={isUIBlocked} />
              <input type="number" placeholder="Valor" value={bet.amount === 0 ? '' : bet.amount} onChange={handleBetAmountChange} disabled={isUIBlocked} />
            </div>

            <div style={{ marginTop: 12 }}>
              <button onClick={placeBet} disabled={isUIBlocked || bet.amount <= 0 || !bet.type} style={{ marginRight: 8 }}> {gameState.isSpinning ? 'Girando...' : 'Apostar & Girar'} </button>
              <button onClick={runSimulation} disabled={isUIBlocked || bet.amount <= 0 || !bet.type}> {gameState.isSimulating ? 'Simulando...' : 'Simular 1000 Rodadas'} </button>
            </div>

            <div style={{ marginTop: 12 }}>
              <strong>Saldo: ${balance.toFixed(2)}</strong>
            </div>

            <div aria-live="polite" style={{ marginTop: 10 }}>
              {selectedNumber !== null && (<div>O número sorteado é: <strong>{selectedNumber}</strong></div>)}
            </div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="roulette-svg-wrapper">
            <div className="indicator-arrow" aria-hidden></div>
            <SvgRoulette rotation={rotation} />
          </div>
        </div>

        <div className="card">
          <h2>Regras e Pagamentos</h2>
          <div style={{ marginTop: 10 }}>
            <PayoutChart />
          </div>
          <dl>
            <dt>Aposta no Zero (0)</dt>
            <dd>Ganha como um Número Único ({PAYOUTS.number}x). Outras apostas perdem.</dd>
          </dl>
          <p>A Casa tem vantagem no longo prazo.</p>
        </div>

        <div className="card">
          <h2>Lucro / Prejuízo</h2>
          <ProfitLossChart roundData={roundHistory} />
        </div>

      </div>

      <Modal show={modal.show} title={modal.title} message={modal.message} onClose={closeModal} />
    </>
  );
}

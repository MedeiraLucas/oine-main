import React, { useState, useMemo } from 'react';
import { Line, Bar } from 'react-chartjs-2'; 
// Não precisamos importar 'Modal.js' porque o definimos neste arquivo.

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
// === ESTILOS CSS (TEMA "CASINO MODERN DARK") ==============
// ==========================================================
// Componente de Estilos (FORA do componente principal)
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
    body {
      font-family: 'Montserrat', sans-serif;
      background: var(--bg-color);
      color: var(--text-color);
      margin: 0;
      padding: 20px;
      overflow-x: hidden;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    * { box-sizing: border-box; }
    h2, h3 {
      color: var(--primary-gold);
      text-shadow: 0 0 8px var(--shadow-color);
      font-weight: 700;
    }
    hr.bet-separator { border: none; border-top: 1px solid #444; margin: 20px 0; }
    .main-layout-container {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 25px;
      max-width: 1600px;
      width: 100%;
      margin: auto;
    }
    .card {
      background: var(--card-gradient);
      border-radius: 18px;
      padding: 30px;
      box-shadow: 0 10px 30px var(--shadow-color);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      backdrop-filter: blur(5px);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .card:hover {
      transform: translateY(-5px);
      box-shadow: 0 15px 40px var(--shadow-color);
    }
    .betting-panel-container {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .betting-panel h2 { text-align: center; margin-top: 0; margin-bottom: 25px; }
    .betting-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 15px; }
    .betting-grid.thirds { grid-template-columns: repeat(3, 1fr); }
    .bet-button {
      padding: 14px 10px; border: none; border-radius: 10px; font-size: 1rem; font-weight: 600;
      color: white; cursor: pointer; transition: all 0.2s ease; background-color: #4a4a6a;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3); position: relative; overflow: hidden;
    }
    .bet-button:before {
      content: ''; position: absolute; top: 50%; left: 50%; width: 0; height: 0;
      background: rgba(255, 255, 255, 0.1); border-radius: 50%;
      transition: width 0.4s ease, height 0.4s ease, top 0.4s ease, left 0.4s ease;
      transform: translate(-50%, -50%);
    }
    .bet-button:hover:before { width: 200%; height: 200%; }
    .bet-button.red { background-color: var(--red-bet); }
    .bet-button.black { background-color: var(--black-bet); }
    .bet-button.low, .bet-button.high { background-color: #4a4a6a; }
    .bet-button.even, .bet-button.odd { background-color: #5a5a7a; }
    .bet-button.dozen { background-color: #6a6a8a; }
    .bet-button.active {
      border: 2px solid var(--primary-gold);
      box-shadow: 0 0 15px var(--primary-gold), var(--inner-shadow);
      transform: translateY(-2px) scale(1.02);
    }
    .bet-button.active:not(.bet-type-number) { background: #6a6a8a; }
    .bet-button:disabled { opacity: 0.3; cursor: not-allowed; box-shadow: none; transform: none; }
    .bet-button:not(:disabled):hover { transform: translateY(-2px); box-shadow: 0 5px 15px rgba(0,0,0,0.4); }
    .betting-individual input,
    .bet-amount-section input {
      width: 100%; padding: 15px; border-radius: 10px; border: 1px solid #555;
      background-color: #1e1e2f; color: var(--text-color); font-size: 1.1rem;
      margin: 15px 0 10px 0; box-shadow: var(--inner-shadow);
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .betting-individual input:focus,
    .bet-amount-section input:focus {
      border-color: var(--primary-gold); outline: none; box-shadow: 0 0 0 3px rgba(255, 221, 68, 0.3);
    }
    .betting-individual input.active { border: 2px solid var(--primary-gold); box-shadow: 0 0 15px var(--primary-gold); }
    .bet-amount-section { display: flex; align-items: center; gap: 15px; font-weight: 600; }
    .bet-amount-section label { flex-shrink: 0; font-size: 1.1rem; }
    .action-button {
      width: 100%; padding: 18px; border: none; border-radius: 10px; font-size: 1.2rem;
      font-weight: 700; cursor: pointer; transition: all 0.2s ease; margin-top: 15px;
      text-transform: uppercase; letter-spacing: 0.5px; box-shadow: 0 5px 15px rgba(0,0,0,0.4);
    }
    .place-bet-button { background: linear-gradient(180deg, var(--primary-gold), var(--primary-gold-dark)); color: #1a1a2e; }
    .simulate-button { background-color: transparent; color: var(--primary-gold); border: 2px solid var(--primary-gold); }
    .action-button:disabled { background: #444; color: #888; border-color: #444; cursor: not-allowed; box-shadow: none; transform: none; }
    .action-button:not(:disabled):hover { opacity: 0.9; transform: translateY(-3px); box-shadow: 0 8px 20px rgba(0,0,0,0.5); }
    .balance-info {
      text-align: center; margin-top: 30px; background-color: #1e1e2f; padding: 15px;
      border-radius: 10px; border: 1px solid rgba(255, 255, 255, 0.05); box-shadow: var(--inner-shadow);
    }
    .balance-info h3 { font-size: 2.2rem; color: var(--green-success); margin: 0; letter-spacing: 1px; }
    .result { text-align: center; font-size: 1.4rem; margin-top: 20px; min-height: 1.5em; font-weight: 600; }
    .result strong { color: var(--primary-gold); font-size: 1.8rem; margin-left: 10px; }
    .main-content-card { display: flex; align-items: center; justify-content: center; overflow: hidden; min-height: 400px; }
    .roulette-svg-wrapper {
      position: relative; width: 90%; max-width: 450px; aspect-ratio: 1 / 1;
      filter: drop-shadow(0 10px 20px rgba(0,0,0,0.5));
    }
    .indicator-arrow {
      position: absolute; top: -15px; left: 50%; transform: translateX(-50%); width: 0; height: 0;
      border-left: 20px solid transparent; border-right: 20px solid transparent;
      border-top: 25px solid var(--primary-gold); z-index: 10;
      filter: drop-shadow(0 4px 4px rgba(0,0,0,0.5));
    }
    .svg-roulette {
      width: 100%; height: 100%; transition: transform 3s cubic-bezier(0.33, 1, 0.68, 1);
      background-color: #222; border-radius: 50%; box-shadow: var(--inner-shadow);
    }
    .game-rules-card { display: flex; flex-direction: column; min-height: 350px; }
    .game-rules-card h2 { text-align: center; margin-top: 0; word-break: break-word; margin-bottom: 25px; }
    .payout-chart-wrapper { width: 100%; height: 200px; margin-bottom: 20px; padding: 10px; background-color: rgba(0,0,0,0.2); border-radius: 8px; }
    .rules-list { margin: 0; padding-left: 0; flex-grow: 1; }
    .rules-list dt { font-size: 1.1rem; font-weight: 700; color: var(--text-color); margin-top: 12px; }
    .rules-list dd { font-size: 1rem; color: var(--text-color-dim); margin-left: 25px; margin-bottom: 5px; margin-right: 0; word-break: break-word; line-height: 1.5; }
    .rules-list dd strong { color: var(--primary-gold); font-size: 1.1rem; }
    .game-rules-card p { text-align: center; font-style: italic; color: var(--text-color-dim); margin-top: auto; padding-top: 20px; word-break: break-word; hyphens: auto; font-size: 0.95rem; }
    .chart-container { min-height: 380px; height: 100%; width: 100%; padding: 15px; background: var(--card-gradient); border-radius: 18px; box-shadow: 0 10px 30px var(--shadow-color); }
    .modal-overlay {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.85);
      /* CORREÇÃO AQUI: display: none/flex será controlado pelo React */
      align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(8px);
    }
    .modal-content {
      background: var(--modal-color); padding: 40px; border-radius: 15px;
      box-shadow: 0 15px 40px rgba(0, 0, 0, 0.7); width: 90%; max-width: 500px;
      text-align: center; border-top: 5px solid var(--primary-gold);
      animation: fadeInScale 0.3s ease-out forwards;
    }
    @keyframes fadeInScale { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
    .modal-content h2 { margin-top: 0; font-size: 2.2rem; color: var(--primary-gold); margin-bottom: 20px; }
    .modal-content p { font-size: 1.2rem; margin-bottom: 30px; color: var(--text-color); line-height: 1.6; }
    .modal-content button {
      background: linear-gradient(180deg, var(--primary-gold), var(--primary-gold-dark));
      color: #1a1a2e; border: none; padding: 15px 30px; border-radius: 10px;
      font-weight: 700; font-size: 1.1rem; cursor: pointer; transition: all 0.2s ease;
      box-shadow: 0 5px 15px rgba(0,0,0,0.3);
    }
    .modal-content button:hover { transform: translateY(-2px) scale(1.02); box-shadow: 0 8px 20px rgba(0,0,0,0.4); }
  `}</style>
);


// ==========================================================
// === LÓGICA DO ZERO (CONSTANTES) ==========================
// ==========================================================

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const ROULETTE_WHEEL_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];
const NUMBER_COLORS = {
  0: 'green', 32: 'red', 15: 'black', 19: 'red', 4: 'black', 21: 'red', 2: 'black', 25: 'red', 17: 'black', 34: 'red', 6: 'black', 27: 'red', 13: 'black', 36: 'red', 11: 'black', 30: 'red', 8: 'black', 23: 'red', 10: 'black', 5: 'red', 24: 'black', 16: 'red', 33: 'black', 1: 'red', 20: 'black', 14: 'red', 31: 'black', 9: 'red', 22: 'black', 18: 'red', 29: 'black', 7: 'red', 28: 'black', 12: 'red', 35: 'black', 3: 'red', 26: 'black'
};
const BET_GROUPS = {
  'red': [32, 19, 21, 25, 34, 27, 36, 30, 23, 5, 16, 1, 14, 9, 18, 7, 12, 3],
  'black': [15, 4, 2, 17, 6, 13, 11, 8, 10, 24, 33, 20, 31, 22, 29, 28, 35, 26],
  'dozen1': Array.from({ length: 12 }, (_, i) => i + 1), // 1-12
  'dozen2': Array.from({ length: 12 }, (_, i) => i + 13), // 13-24
  'dozen3': Array.from({ length: 12 }, (_, i) => i + 25), // 25-36
  'low': Array.from({ length: 18 }, (_, i) => i + 1), // 1-18
  'high': Array.from({ length: 18 }, (_, i) => i + 19), // 19-36
  'even': [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36],
  'odd': [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35]
};
const PAYOUTS = {
  'number': 32.5,
  'dozen': 1.8,
  'basic': 0.9
};

// ==========================================================
// === LÓGICA DO ZERO (FUNÇÕES) =============================
// ==========================================================

const getWinnings = (winningNumber, bet) => {
  const { type, details, amount } = bet;
  let profit = 0;

  if (winningNumber === 0) {
    if (type === 'number' && details === 0) {
      profit = amount * PAYOUTS.number;
    }
  } else {
    switch (type) {
      case 'number':
        if (details === winningNumber) profit = amount * PAYOUTS.number;
        break;
      case 'red':
        if (BET_GROUPS.red.includes(winningNumber)) profit = amount * PAYOUTS.basic;
        break;
      case 'black':
        if (BET_GROUPS.black.includes(winningNumber)) profit = amount * PAYOUTS.basic;
        break;
      case 'even':
        if (BET_GROUPS.even.includes(winningNumber)) profit = amount * PAYOUTS.basic;
        break;
      case 'odd':
        if (BET_GROUPS.odd.includes(winningNumber)) profit = amount * PAYOUTS.basic;
        break;
      case 'low':
        if (BET_GROUPS.low.includes(winningNumber)) profit = amount * PAYOUTS.basic;
        break;
      case 'high':
        if (BET_GROUPS.high.includes(winningNumber)) profit = amount * PAYOUTS.basic;
        break;
      case 'dozen1':
        if (BET_GROUPS.dozen1.includes(winningNumber)) profit = amount * PAYOUTS.dozen;
        break;
      case 'dozen2':
        if (BET_GROUPS.dozen2.includes(winningNumber)) profit = amount * PAYOUTS.dozen;
        break;
      case 'dozen3':
        if (BET_GROUPS.dozen3.includes(winningNumber)) profit = amount * PAYOUTS.dozen;
        break;
      default:
        profit = 0;
    }
  }
  return profit;
};

// --- Helpers do SVG (NÃO MEXER) ---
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
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  const d = ["M", x, y, "L", startX, startY, "A", radius, radius, 0, largeArcFlag, 1, endX, endY,"Z"].join(" ");
  return d;
};
// --- FIM DOS HELPERS SVG ---

// ==========================================================
// === COMPONENTES FILHOS (FORA DO PRINCIPAL) ===============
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
    >
      <g>
        {ROULETTE_WHEEL_ORDER.map((number, index) => {
          const color = NUMBER_COLORS[number];
          const startAngle = segmentAngle * index - (segmentAngle / 2) - 90; 
          const endAngle = segmentAngle * (index + 1) - (segmentAngle / 2) - 90;
          const textAngleRad = (startAngle + endAngle) / 2 * (Math.PI / 180);
          const textX = center + Math.cos(textAngleRad) * (radius * 0.7); 
          const textY = center + Math.sin(textAngleRad) * (radius * 0.7);
          const textRotation = (startAngle + endAngle) / 2 + 90; 
          return (
            <g key={`${number}-${index}`}>
              <path 
                d={describeArc(center, center, radius, startAngle, endAngle)} 
                fill={color} 
              />
              <text
                x={textX} y={textY}
                fill="white" fontSize="8" fontWeight="bold"
                textAnchor="middle" dominantBaseline="middle"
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
        backgroundColor: (context) => context.raw >= 0 ? 'rgba(46, 204, 113, 0.7)' : 'rgba(231, 76, 60, 0.7)',
        borderColor: (context) => context.raw >= 0 ? 'rgba(46, 204, 113, 1)' : 'rgba(231, 76, 60, 1)',
        borderWidth: 1,
      }],
    };
  }, [roundData]); 

  const chartOptions = useMemo(() => ({
    responsive: true, maintainAspectRatio: false, animation: { duration: 0 },
    plugins: {
      legend: { display: false },
      title: { display: true, text: `Lucro/Prejuízo (${roundData.length > 100 ? `Últimas 100 de ${roundData.length}` : `Total de ${roundData.length}`} Rodadas)`, color: 'white', font: { family: 'Montserrat', size: 16, weight: 'bold' } },
      tooltip: {
        callbacks: { label: (context) => `Rodada ${context.label}: $${context.raw.toFixed(2)}` },
        titleFont: { family: 'Montserrat', size: 14, weight: 'bold' }, bodyFont: { family: 'Montserrat', size: 12 },
      }
    },
    scales: {
      x: { title: { display: true, text: 'Rodada', color: 'white', font: { family: 'Montserrat', size: 14 } }, ticks: { color: 'white', font: { family: 'Montserrat', size: 10 } }, grid: { display: false } },
      y: { title: { display: true, text: 'Valor ($)', color: 'white', font: { family: 'Montserrat', size: 14 } }, ticks: { color: 'white', font: { family: 'Montserrat', size: 12 } }, grid: { color: 'rgba(255, 255, 255, 0.1)' } }
    }
  }), [roundData.length]); 

  return <Bar data={chartData} options={chartOptions} />;
});

const PayoutChart = React.memo(() => {
  const chartData = useMemo(() => ({
    labels: ['Número Único', 'Dúzia', 'Cor/Par/Metade'],
    datasets: [{
      label: 'Multiplicador de Lucro (x)',
      data: [PAYOUTS.number, PAYOUTS.dozen, PAYOUTS.basic],
      backgroundColor: 'rgba(255, 221, 68, 0.7)',
      borderColor: 'rgba(255, 221, 68, 1)',
      borderWidth: 1
    }]
  }), []); 

  const chartOptions = useMemo(() => ({
    indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: { duration: 0 },
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'Lucro por Aposta (Multiplicador)', color: 'white', padding: { bottom: 10 }, font: { family: 'Montserrat', size: 16, weight: 'bold' } },
      tooltip: {
        callbacks: { label: (context) => `${context.raw}x a aposta` },
        titleFont: { family: 'Montserrat', size: 14, weight: 'bold' }, bodyFont: { family: 'Montserrat', size: 12 },
      }
    },
    scales: {
      x: { title: { display: true, text: 'Multiplicador (x)', color: 'white', font: { family: 'Montserrat', size: 14 } }, ticks: { color: 'white', font: { family: 'Montserrat', size: 12 } }, grid: { color: 'rgba(255, 255, 255, 0.1)' } },
      y: { ticks: { color: 'white', font: { family: 'Montserrat', size: 12 } }, grid: { display: false } }
    }
  }), []); 

  return <Bar data={chartData} options={chartOptions} />;
});

// --- COMPONENTE MODAL (ESTÁVEL E CORRIGIDO) ---
const Modal = ({ show, title, message, onClose }) => {
  return (
    <div 
      className="modal-overlay" 
      // Em vez de retornar 'null', apenas escondemos com CSS
      style={{ 
        display: show ? 'flex' : 'none',
        opacity: show ? 1 : 0,
        transition: 'opacity 0.2s ease-in-out'
      }} 
      onClick={onClose}
    >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        <p>{message}</p>
        <button onClick={onClose}>Fechar</button>
      </div>
    </div>
  );
};


// ==========================================================
// === COMPONENTE PRINCIPAL: RouletteWheel ==================
// ==========================================================

const RouletteWheel = () => {
  // --- Estados ---
  const [balance, setBalance] = useState(1000); 
  const [betCount, setBetCount] = useState(1);
  const [roundHistory, setRoundHistory] = useState([]); 
  const [selectedNumber, setSelectedNumber] = useState(null);
  const [rotation, setRotation] = useState(0); 
  const [gameState, setGameState] = useState({
    isSpinning: false,
    isSimulating: false,
  });
  const [modal, setModal] = useState({
    show: false,
    title: '',
    message: '',
  });
  
  const [bet, setBet] = useState({
    type: null,
    details: null,
    amount: 0,
  });

  // --- Funções ---
  const openModal = (title, message) => {
    setModal({ show: true, title, message });
  };
  const closeModal = () => {
    setModal({ show: false, title: '', message: '' });
  };
  
  const selectBetType = (type) => {
    setBet(prev => ({ ...prev, type: type, details: null }));
  };
  
  const handleNumberBetChange = (e) => {
    const num = parseInt(e.target.value, 10);
    setBet(prev => ({ ...prev, type: 'number', details: isNaN(num) ? null : num }));
  };

  const handleBetAmountChange = (e) => {
    const amount = parseInt(e.target.value, 10) || 0;
    setBet(prev => ({ ...prev, amount }));
  };

  const validateBet = (betToValidate) => {
    if (betToValidate.type === null) {
      openModal('Aposta Inválida', 'Por favor, selecione um tipo de aposta.');
      return false;
    }
    if (betToValidate.type === 'number' && (betToValidate.details === null || betToValidate.details < 0 || betToValidate.details > 36)) {
      openModal('Aposta Inválida', 'Por favor, insira um número válido (0-36) para a aposta.');
      return false;
    }
    if (betToValidate.amount <= 0 || betToValidate.amount > balance) {
      openModal('Aposta Inválida', 'O valor da aposta deve ser maior que zero e menor ou igual ao seu saldo.');
      return false;
    }
    return true;
  };

  const placeBet = () => {
    if (gameState.isSpinning || !validateBet(bet)) return;
    
    const newBalance = balance - bet.amount;
    setBalance(newBalance);
    setBetCount((count) => count + 1);
    
    // Passa a aposta e o novo saldo
    spinWheel(bet, newBalance); 
  };
  
  // ==========================================================
  // === LÓGICA DE GIRO (COM CORREÇÃO DE RACE CONDITION) ======
  // ==========================================================
  const spinWheel = async (currentBet, balanceAfterBet) => { 
    setGameState({ isSpinning: true, isSimulating: false });
    setSelectedNumber(null); 
    
    const totalNumbers = ROULETTE_WHEEL_ORDER.length;
    const winningIndex = Math.floor(Math.random() * totalNumbers);
    const winningNumber = ROULETTE_WHEEL_ORDER[winningIndex];
    
    const segmentAngle = 360 / totalNumbers;
    const targetAngle = -(winningIndex * segmentAngle);
    const randomOffset = (Math.random() * (segmentAngle * 0.8)) - (segmentAngle * 0.4);
    const finalRotation = rotation + 3600 + targetAngle + randomOffset;
    
    setRotation(finalRotation);
    
    await sleep(3000); 

    setSelectedNumber(winningNumber);
    const profit = getWinnings(winningNumber, currentBet);
    
    await sleep(700);
    
    if (profit > 0) {
      const totalReturn = profit + currentBet.amount;
      const finalBalance = balanceAfterBet + totalReturn;
      setBalance(finalBalance);
      // **A CORREÇÃO:** O Modal é chamado primeiro.
      openModal('Parabéns!', `Você ganhou $${profit.toFixed(2)} com o número ${winningNumber}!`);
      // A atualização do gráfico é adiada para o próximo "tick"
      setTimeout(() => setRoundHistory(prev => [...prev, profit]), 0);
    } else {
      // **A CORREÇÃO:** O Modal é chamado primeiro.
      if (balanceAfterBet === 0) {
        openModal('Fim de Jogo!', 'Você perdeu todo o seu dinheiro.');
      } else {
        openModal('Que Pena!', `Você perdeu $${currentBet.amount}. O número foi ${winningNumber}.`);
      }
      // A atualização do gráfico é adiada para o próximo "tick"
      setTimeout(() => setRoundHistory(prev => [...prev, -currentBet.amount]), 0);
    }
    
    setGameState({ isSpinning: false, isSimulating: false }); 
  };
  
  // ==========================================================
  // === LÓGICA DE SIMULAÇÃO (COM CORREÇÃO DE RACE CONDITION) ==
  // ==========================================================
  const runSimulation = () => {
    if (gameState.isSpinning || !validateBet(bet)) return;
    
    setGameState({ isSpinning: false, isSimulating: true });
    
    const simBet = { ...bet };
    let currentSimBalance = balance;
    const newProfitLossHistory = [];
    const numRounds = 1000;
    let roundsPlayed = 0;
    
    for (let i = 0; i < numRounds; i++) {
      if (currentSimBalance < simBet.amount) break;
      
      roundsPlayed++;
      currentSimBalance -= simBet.amount;
      
      const winningIndex = Math.floor(Math.random() * ROULETTE_WHEEL_ORDER.length);
      const winningNumber = ROULETTE_WHEEL_ORDER[winningIndex];
      const profit = getWinnings(winningNumber, simBet);
      
      if (profit > 0) {
        currentSimBalance += profit + simBet.amount;
        newProfitLossHistory.push(profit);
      } else {
        newProfitLossHistory.push(-simBet.amount);
      }
    }
    
    setBalance(currentSimBalance);
    // Para a simulação, podemos atualizar tudo junto, pois o Modal não é chamado.
    setRoundHistory(prev => [...prev, ...newProfitLossHistory]); 
    setBetCount(prevCount => prevCount + roundsPlayed);
    setGameState({ isSpinning: false, isSimulating: false });
  };

  // --- RENDERIZAÇÃO ---
  
  const { isSpinning, isSimulating } = gameState;
  const isUIBlocked = isSpinning || isSimulating;

  return (
    <> 
      <CasinoStyles />

      <div className="main-layout-container">
        
        {/* --- Card de Aposta (LINHA 1, COLUNA 1) --- */}
        <div className="betting-panel-container card"> 
          <div className="betting-panel">
            <h2>Faça sua Aposta</h2>
            
            <div className="betting-grid">
              <button className={`bet-button low ${bet.type === 'low' ? 'active' : ''}`} onClick={() => selectBetType('low')} disabled={isUIBlocked}>1-18</button>
              <button className={`bet-button even ${bet.type === 'even' ? 'active' : ''}`} onClick={() => selectBetType('even')} disabled={isUIBlocked}>Par</button>
              <button className={`bet-button red ${bet.type === 'red' ? 'active' : ''}`} onClick={() => selectBetType('red')} disabled={isUIBlocked}>Vermelho</button>
              <button className={`bet-button black ${bet.type === 'black' ? 'active' : ''}`} onClick={() => selectBetType('black')} disabled={isUIBlocked}>Preto</button>
              <button className={`bet-button odd ${bet.type === 'odd' ? 'active' : ''}`} onClick={() => selectBetType('odd')} disabled={isUIBlocked}>Ímpar</button>
              <button className={`bet-button high ${bet.type === 'high' ? 'active' : ''}`} onClick={() => selectBetType('high')} disabled={isUIBlocked}>19-36</button>
            </div>
            <div className="betting-grid thirds">
              <button className={`bet-button dozen ${bet.type === 'dozen1' ? 'active' : ''}`} onClick={() => selectBetType('dozen1')} disabled={isUIBlocked}>1ª Dúzia</button>
              <button className={`bet-button dozen ${bet.type === 'dozen2' ? 'active' : ''}`} onClick={() => selectBetType('dozen2')} disabled={isUIBlocked}>2ª Dúzia</button>
              <button className={`bet-button dozen ${bet.type === 'dozen3' ? 'active' : ''}`} onClick={() => selectBetType('dozen3')} disabled={isUIBlocked}>3ª Dúzia</button>
            </div>
            
            <div className="betting-individual">
              <input
                type="number"
                placeholder="Apostar em Número Único (0-36)"
                value={bet.type === 'number' && bet.details !== null ? bet.details : ''} 
                onChange={handleNumberBetChange}
                min="0"
                max="36"
                disabled={isUIBlocked}
                className={bet.type === 'number' ? 'active' : ''}
              />
            </div>
            <hr className="bet-separator" />
            
            <div className="bet-amount-section">
              <label>Valor da Aposta:</label>
              <input
                type="number"
                placeholder="Valor"
                value={bet.amount === 0 ? '' : bet.amount} 
                onChange={handleBetAmountChange}
                disabled={isUIBlocked}
              />
            </div>
            <button 
              onClick={placeBet} 
              disabled={isUIBlocked || bet.amount <= 0 || bet.type === null}
              className="action-button place-bet-button" 
            >
              {isSpinning ? 'Girando...' : 'Apostar & Girar'}
            </button>
            <button 
              onClick={runSimulation} 
              disabled={isUIBlocked || bet.amount <= 0 || bet.type === null}
              className="action-button simulate-button"
            >
              {isSimulating ? 'Simulando...' : 'Simular 1000 Rodadas'}
            </button>
          </div>
          
          <div className="balance-info">
            <h3>Saldo: ${balance.toFixed(2)}</h3>
          </div>
          <div className="result">
            {selectedNumber !== null && (
              <>O número sorteado é: <strong>{selectedNumber}</strong></>
            )}
          </div>
        </div>

        {/* --- Card da Roleta (LINHA 1, COLUNA 2) --- */}
        <div className="main-content-card card">
          <div className="roulette-svg-wrapper">
            <div className="indicator-arrow"></div> 
            <SvgRoulette rotation={rotation} />
          </div>
        </div>
        
        {/* --- Card de Regras (LINHA 2, COLUNA 1) --- */}
        <div className="game-rules-card card">
          <h2>Regras e Pagamentos</h2>
          
          <div className="payout-chart-wrapper">
            <PayoutChart />
          </div>
          
          <dl className="rules-list">
            <dt>Aposta no Zero (0)</dt>
            <dd>Ganha como um Número Único (<strong>{PAYOUTS.number}x</strong>). Todas as outras apostas (cor, par/ímpar, dúzia) perdem.</dd>
          </dl>
          
          <p>A Casa sempre ganha no longo prazo devido à proporção de pagamento.</p>
        </div>
        
        {/* --- Card do Gráfico P/L (LINHA 2, COLUNA 2) --- */}
        <div className="chart-container card">
          <ProfitLossChart roundData={roundHistory} />
        </div>

        {/* Renderiza o Modal (que agora é estável) */}
        <Modal 
          show={modal.show} 
          title={modal.title} 
          message={modal.message} 
          onClose={closeModal} 
        />
      </div> 
    </>
  );
};

export default RouletteWheel;
import React, { useState, useEffect } from 'react';
import RouletteWheel from './RouletteWheel';
import './App.css'; 

function App() {
  const [theme, setTheme] = useState('light'); // 'light' ou 'dark'

  // Este efeito aplica o tema ao HTML para que o CSS funcione
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className="App">
      <div className="header-text"> {/* MODIFICAÇÃO: Wrapper para centralizar o botão */}
        A Casa Sempre Ganha
        <button onClick={toggleTheme} className="theme-toggle-button">
          Modo {theme === 'light' ? 'Escuro' : 'Claro'}
        </button>
      </div>

      <RouletteWheel />
      
      <div className="footer">
        <h3> Feito por Alunos do SENAC: Fernando Ventura, Jonathan Marcílio e Lucas Medeira</h3>
      </div>
    </div>
  );
}

export default App;
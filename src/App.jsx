import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { auth } from './firebase';
import { useAuthState } from 'react-firebase-hooks/auth';

// IMPORTAÇÃO DAS TELAS (PÁGINAS) - CERTIFIQUE-SE QUE OS NOMES DOS ARQUIVOS ESTÃO EXATAMENTE ASSIM
import Login from './pages/Login';
import DashboardTecnico from './pages/DashboardTecnico';
import NovoPedido from './pages/NovoPedido'; 
import MinhaFrota from './pages/MinhaFrota'; 
import CheckOutFrota from './pages/CheckOutFrota';

// COMPONENTE DE PROTEÇÃO DE ROTA (REGRA DE SEGURANÇA HIGH TICKET)
const PrivateRoute = ({ children }) => {
  const [user, loading] = useAuthState(auth);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-100 border-t-[#003087] rounded-full animate-spin"></div>
      </div>
    );
  }

  // Se não estiver logado, manda para o Login do Gmail
  return user ? children : <Navigate to="/" />;
};

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-white select-none antialiased font-sans">
        <Routes>
          
          {/* 1. LOGIN (GMAIL AUTH) */}
          <Route path="/" element={<Login />} />

          {/* 2. DASHBOARD CENTRAL (A TELA QUE VOCÊ QUER VER AO LOGAR) */}
          <Route 
            path="/tecnico" 
            element={
              <PrivateRoute>
                <DashboardTecnico />
              </PrivateRoute>
            } 
          />

          {/* 3. SAÍDA DE PRODUTOS (REGISTRO DE CARGA) */}
          <Route 
            path="/novo-pedido" 
            element={
              <PrivateRoute>
                <NovoPedido />
              </PrivateRoute>
            } 
          />

          {/* 4. FROTA: SAÍDA (REGISTRO DE KM INICIAL) */}
          <Route 
            path="/minha-frota" 
            element={
              <PrivateRoute>
                <MinhaFrota />
              </PrivateRoute>
            } 
          />

          {/* 5. FROTA: RETORNO (REGISTRO DE KM FINAL) */}
          <Route 
            path="/checkout-frota" 
            element={
              <PrivateRoute>
                <CheckOutFrota />
              </PrivateRoute>
            } 
          />

          {/* REDIRECIONAMENTO DE SEGURANÇA */}
          <Route path="*" element={<Navigate to="/" />} />
          
        </Routes>
      </div>
    </Router>
  );
}

export default App;
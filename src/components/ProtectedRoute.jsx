import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const userRef = doc(db, "users", currentUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const data = userSnap.data();
          
          // TRAVA 1: Usuário precisa estar ATIVO
          if (data.ativo !== true) {
            setUser(null);
          } else {
            setUser(currentUser);
            setUserData(data);
          }
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#003087] flex items-center justify-center">
        <div className="text-white font-black italic animate-pulse">VERIFICANDO ACESSO...</div>
      </div>
    );
  }

  // Se não estiver logado, vai pro Login
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // TRAVA 2: Se não tiver a ROLE permitida, vai pro Login
  if (allowedRoles && !allowedRoles.includes(userData?.role)) {
    return <Navigate to="/" replace />;
  }

  // 🚨 TRAVA 3: O "SEQUESTRO" DO TUTORIAL (A regra das 6 telas)
  // Se tutorial não concluído e NÃO está na página de tutorial, força ir para lá
  if (userData?.tutorial_concluido === false && location.pathname !== '/tutorial') {
    return <Navigate to="/tutorial" replace />;
  }

  // 🚨 TRAVA 4: Evita que quem já fez o tutorial fique preso nele
  if (userData?.tutorial_concluido === true && location.pathname === '/tutorial') {
    return <Navigate to={userData.role === 'tecnico' ? '/tecnico' : '/dashboard'} replace />;
  }

  return children;
};

export default ProtectedRoute;
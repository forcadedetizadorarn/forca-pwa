import React, { useState } from 'react';
import { auth, googleProvider } from '../firebase'; // Ajustado para ler 'googleProvider' conforme seu firebase.js
import { signInWithPopup } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';

const Login = () => {
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const navigate = useNavigate();

  // AUTENTICAÇÃO VIA GMAIL (REGRA DA SPEC - FORÇA DEDETIZADORA)
  const handleLoginGoogle = async () => {
    setLoading(true);
    setErro('');

    try {
      // Chamada usando o 'googleProvider' que você exportou no firebase.js
      await signInWithPopup(auth, googleProvider);
      navigate('/tecnico');
    } catch (error) {
      setErro('Falha na autenticação via Gmail. Tente novamente.');
      console.error("Erro de Login:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col p-8 font-sans select-none">
      
      {/* BRANDING HIGH TICKET */}
      <div className="flex-1 flex flex-col items-center justify-center gap-6">
        <div className="w-24 h-24 bg-[#003087] rounded-[40px] flex items-center justify-center shadow-2xl shadow-blue-900/10 border-b-8 border-blue-900 animate-in zoom-in duration-500">
          <ShieldCheck size={48} className="text-white" />
        </div>
        
        <div className="text-center px-4">
          <h1 className="text-3xl font-black italic text-[#003087] uppercase leading-none tracking-tighter">
            Força
          </h1>
          <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.4em] italic mt-2">
            Gestão de Produtos & Logística
          </p>
        </div>
      </div>

      {/* ÁREA DE ACESSO (GOOGLE AUTH) */}
      <div className="flex-[1.2] flex flex-col justify-center gap-8">
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-[11px] font-black text-[#003087] uppercase italic tracking-widest opacity-40">
              Acesso Restrito a Colaboradores
            </h2>
          </div>

          {/* BOTÃO DE LOGIN GMAIL PADRONIZADO */}
          <button 
            onClick={handleLoginGoogle}
            disabled={loading}
            className="w-full bg-white border-2 border-gray-100 text-[#003087] py-6 rounded-[35px] font-black italic uppercase text-[11px] tracking-[0.1em] shadow-xl shadow-blue-50 active:scale-95 transition-all flex items-center justify-center gap-4 group hover:border-[#003087]"
          >
            {loading ? (
              <Loader2 className="animate-spin text-[#003087]" size={20} />
            ) : (
              <>
                <img 
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
                  alt="Google" 
                  className="w-5 h-5 group-hover:scale-110 transition-transform"
                />
                <span>Entrar com Gmail</span>
              </>
            )}
          </button>

          {erro && (
            <p className="text-[9px] font-black text-red-500 uppercase italic text-center animate-pulse">
              {erro}
            </p>
          )}
        </div>

        {/* RODAPÉ INSTITUCIONAL */}
        <div className="mt-12 text-center pb-4">
          <p className="text-[8px] font-black text-gray-200 uppercase tracking-widest italic leading-relaxed">
            Força Dedetizadora LTDA<br/>
            <span className="opacity-50">Autenticação Segura via Google Workspace</span>
          </p>
        </div>
      </div>

    </div>
  );
};

export default Login;
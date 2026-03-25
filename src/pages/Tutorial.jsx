import React, { useState } from 'react';
import { db, auth } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  ChevronRight, 
  PlayCircle, 
  Shield, 
  Truck, 
  Package, 
  ClipboardCheck 
} from 'lucide-react';

const Tutorial = () => {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  // 📝 CONTEÚDO DAS 6 TELAS (Conforme a SPEC da Força Dedetizadora)
  const telas = [
    { 
      title: "Bem-vindo ao Força 360°", 
      desc: "Sua nova ferramenta de gestão operacional rápida e eficiente para o time de Natal/RN.", 
      icon: <PlayCircle size={64} className="text-blue-500" /> 
    },
    { 
      title: "Segurança Total", 
      desc: "Seu acesso é monitorado. Mantenha seu login Google sempre ativo e seguro.", 
      icon: <Shield size={64} className="text-blue-600" /> 
    },
    { 
      title: "Controle de Frota", 
      desc: "Inicie seu dia registrando o KM do veículo. Sem isso, as outras funções ficam bloqueadas.", 
      icon: <Truck size={64} className="text-blue-700" /> 
    },
    { 
      title: "Gestão de Produtos", 
      desc: "Precisa de reposição? Solicite os **produtos** diretamente pelo app em poucos cliques.", 
      icon: <Package size={64} className="text-[#003087]" /> 
    },
    { 
      title: "Foco Operacional", 
      desc: "Lembre-se: este sistema é para controle de estoque e frota. Não geramos O.S. por aqui.", 
      icon: <ClipboardCheck size={64} className="text-blue-800" /> 
    },
    { 
      title: "Tudo Pronto!", 
      desc: "Clique no botão abaixo para liberar seu acesso e bons serviços!", 
      icon: <CheckCircle2 size={64} className="text-green-500" /> 
    }
  ];

  const finalizarTutorial = async () => {
    try {
      const userRef = doc(db, "users", auth.currentUser.uid);
      
      // ✅ Atualiza no Firestore para o técnico nunca mais cair aqui
      await updateDoc(userRef, { 
        tutorial_concluido: true 
      });

      // Redireciona para a Home Técnica
      navigate('/tecnico');
    } catch (error) {
      console.error("Erro ao salvar tutorial:", error);
      alert("Erro ao finalizar tutorial. Tente novamente.");
    }
  };

  return (
    <div className="min-h-screen bg-[#003087] flex flex-col items-center justify-center p-6 text-white font-sans">
      <div className="bg-white text-[#003087] w-full max-w-md rounded-[40px] p-10 shadow-2xl text-center relative border border-blue-100">
        
        {/* Ícone com animação */}
        <div className="mb-10 flex justify-center animate-pulse">
          {telas[step - 1].icon}
        </div>

        <h2 className="text-2xl font-black italic uppercase mb-4 leading-tight tracking-tighter">
          {telas[step - 1].title}
        </h2>
        
        <p className="text-gray-500 font-bold text-sm mb-12 leading-relaxed px-4">
          {telas[step - 1].desc}
        </p>

        {/* Indicador de Progresso (6 Bolinhas) */}
        <div className="flex justify-center gap-3 mb-10">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div 
              key={i} 
              className={`h-2 rounded-full transition-all duration-300 ${step === i ? 'w-10 bg-[#003087]' : 'w-2 bg-gray-200'}`} 
            />
          ))}
        </div>

        {/* Botão Dinâmico */}
        {step < 6 ? (
          <button 
            onClick={() => setStep(step + 1)}
            className="w-full bg-[#003087] hover:bg-blue-800 text-white py-5 rounded-3xl font-black uppercase italic flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-blue-100"
          >
            Próximo <ChevronRight size={20} />
          </button>
        ) : (
          <button 
            onClick={finalizarTutorial}
            className="w-full bg-green-500 hover:bg-green-600 text-white py-5 rounded-3xl font-black uppercase italic shadow-xl shadow-green-100 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <CheckCircle2 size={20} /> Concluir e Entrar
          </button>
        )}
      </div>

      {/* Identificação de Unidade */}
      <p className="mt-8 text-blue-300 text-[10px] font-black uppercase tracking-[0.3em] opacity-50 text-center">
        Força Dedetizadora · Unidade Natal/RN <br />
        Sistema de Gestão 360°
      </p>
    </div>
  );
};

export default Tutorial;
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { 
  ArrowLeft, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle,
  Info
} from 'lucide-react';

const Epis = () => {
  const navigate = useNavigate();
  const [epi, setEpi] = useState("");
  const [motivo, setMotivo] = useState("");
  const [loading, setLoading] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  const handleSolicitar = async (e) => {
    e.preventDefault();
    if (!epi || !motivo) return alert("Por favor, selecione o item e o motivo.");

    setLoading(true);
    try {
      await addDoc(collection(db, "solicitacoes_gerais"), {
        tipo: 'epis',
        epi: epi,
        motivo_solicitacao: motivo,
        tecnico_id: auth.currentUser?.uid,
        tecnico_nome: auth.currentUser?.displayName || "Técnico Natal",
        status: 'pendente',
        data_registro: serverTimestamp(),
      });

      setSucesso(true);
      setTimeout(() => navigate('/tecnico'), 2500);
    } catch (error) {
      console.error("Erro ao solicitar EPI:", error);
      alert("Erro ao enviar solicitação.");
    } finally {
      setLoading(false);
    }
  };

  if (sucesso) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-purple-100 text-purple-600 rounded-[35px] flex items-center justify-center mb-6 animate-pulse">
          <CheckCircle2 size={48} />
        </div>
        <h2 className="text-[#003087] font-black italic uppercase text-2xl mb-2">Solicitado!</h2>
        <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest italic">Retire seu equipamento com a diretoria.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-6 font-sans flex flex-col">
      
      {/* HEADER PADRONIZADO COM VOLTAR */}
      <header className="flex items-center gap-5 mb-10">
        <button 
          onClick={() => navigate('/tecnico')}
          className="p-4 bg-gray-50 text-[#003087] rounded-[22px] hover:bg-gray-100 active:scale-90 transition-all shadow-sm"
        >
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 className="text-2xl font-black italic text-[#003087] uppercase leading-none">EPIs</h1>
          <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mt-2 italic">Segurança do Trabalho · Natal/RN</p>
        </div>
      </header>

      {/* CARD DE SOLICITAÇÃO (HIGH TICKET STYLE) */}
      <form onSubmit={handleSolicitar} className="bg-purple-50/40 rounded-[45px] p-8 border-2 border-purple-100 shadow-xl shadow-purple-900/5 flex-1 max-h-[600px]">
        
        <div className="w-16 h-16 bg-purple-600 rounded-3xl flex items-center justify-center text-white mb-8 shadow-lg shadow-purple-200">
          <ShieldAlert size={32} />
        </div>

        <h2 className="text-[#003087] font-black italic uppercase text-xl mb-3 leading-tight text-nowrap">Equipamento de<br/>Proteção Individual</h2>
        <p className="text-[11px] text-gray-500 font-bold mb-8 uppercase italic leading-tight">Mantenha sua integridade técnica em cada aplicação.</p>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-purple-600 uppercase tracking-widest ml-4 mb-2 block">Selecione o Item</label>
            <select 
              className="w-full bg-white border-2 border-purple-100 rounded-[25px] p-5 font-black uppercase text-[#003087] text-sm outline-none focus:border-purple-600 appearance-none transition-all"
              value={epi}
              onChange={(e) => setEpi(e.target.value)}
              required
            >
              <option value="">Escolha o Equipamento</option>
              <option value="Máscara Facial Inteira">Máscara Facial Inteira</option>
              <option value="Filtro Químico (Par)">Filtro Químico (Par)</option>
              <option value="Macacão Impermeável">Macacão Impermeável</option>
              <option value="Luvas Nitrílicas">Luvas Nitrílicas</option>
              <option value="Protetor Auricular">Protetor Auricular</option>
              <option value="Óculos de Proteção">Óculos de Proteção</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-black text-purple-600 uppercase tracking-widest ml-4 mb-2 block">Motivo da Troca/Pedido</label>
            <select 
              className="w-full bg-white border-2 border-purple-100 rounded-[25px] p-5 font-black uppercase text-[#003087] text-sm outline-none focus:border-purple-600 appearance-none transition-all"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              required
            >
              <option value="">Selecione o Motivo</option>
              <option value="Vencimento do Filtro">Vencimento do Filtro</option>
              <option value="Desgaste Natural">Desgaste Natural</option>
              <option value="Dano Acidental">Dano Acidental</option>
              <option value="Novo Técnico">Novo Técnico</option>
            </select>
          </div>
        </div>

        <button 
          type="submit"
          disabled={loading}
          className={`w-full mt-10 py-6 rounded-[30px] font-black italic uppercase text-xs tracking-widest flex items-center justify-center gap-3 transition-all shadow-xl shadow-purple-200 ${
            loading ? 'bg-gray-200 text-gray-400' : 'bg-purple-600 text-white active:scale-95'
          }`}
        >
          {loading ? 'ENVIANDO...' : (
            <>
              Confirmar Solicitação
            </>
          )}
        </button>
      </form>

      {/* BLOCO DE REGRA DE OURO */}
      <div className="mt-8 p-6 bg-red-50 rounded-[30px] border border-red-100 flex items-start gap-4">
        <AlertTriangle size={24} className="text-red-600 shrink-0" />
        <p className="text-[9px] font-black text-red-700 uppercase leading-relaxed italic">
          É terminantemente proibido realizar a aplicação de <span className="underline">produtos</span> sem o uso completo dos EPIs exigidos por lei. Sua vida é nossa prioridade.
        </p>
      </div>

    </div>
  );
};

export default Epis;
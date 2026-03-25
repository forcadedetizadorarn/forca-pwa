import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Wrench, 
  Send, 
  AlertCircle, 
  CheckCircle2, 
  Hammer 
} from 'lucide-react';

const Ferramentas = () => {
  const navigate = useNavigate();
  const [ferramenta, setFerramenta] = useState("");
  const [motivo, setMotivo] = useState("");
  const [loading, setLoading] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  const handleSolicitar = async (e) => {
    e.preventDefault();
    if (!ferramenta || !motivo) return alert("Preencha todos os campos!");

    setLoading(true);
    try {
      await addDoc(collection(db, "solicitacoes_gerais"), {
        tipo: 'ferramentas',
        ferramenta: ferramenta,
        motivo_solicitacao: motivo,
        tecnico_id: auth.currentUser?.uid,
        tecnico_nome: auth.currentUser?.displayName || "Técnico Natal",
        status: 'pendente',
        data_registro: serverTimestamp(),
      });

      setSucesso(true);
      setTimeout(() => navigate('/tecnico'), 2500);
    } catch (error) {
      console.error("Erro ao solicitar:", error);
      alert("Falha na comunicação com o sistema.");
    } finally {
      setLoading(false);
    }
  };

  if (sucesso) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-[35px] flex items-center justify-center mb-6 animate-bounce">
          <CheckCircle2 size={48} />
        </div>
        <h2 className="text-[#003087] font-black italic uppercase text-2xl mb-2 text-nowrap">Solicitação Enviada!</h2>
        <p className="text-gray-400 font-bold text-xs uppercase tracking-widest italic">Aguarde a liberação no Dashboard.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-6 font-sans">
      
      {/* HEADER COM NAVEGAÇÃO */}
      <header className="flex items-center gap-5 mb-10">
        <button 
          onClick={() => navigate('/tecnico')}
          className="p-4 bg-gray-50 text-[#003087] rounded-[22px] hover:bg-gray-100 active:scale-90 transition-all shadow-sm"
        >
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 className="text-2xl font-black italic text-[#003087] uppercase leading-none">Ferramentas</h1>
          <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mt-2">Cautela de Ativos · Natal/RN</p>
        </div>
      </header>

      {/* CARD PRINCIPAL */}
      <form onSubmit={handleSolicitar} className="bg-orange-50/40 rounded-[45px] p-8 border-2 border-orange-100 shadow-xl shadow-orange-900/5">
        
        <div className="w-16 h-16 bg-orange-500 rounded-3xl flex items-center justify-center text-white mb-8 shadow-lg shadow-orange-200">
          <Wrench size={32} />
        </div>

        <h2 className="text-[#003087] font-black italic uppercase text-xl mb-3 leading-tight">Retirada de<br/>Equipamento</h2>
        <p className="text-[11px] text-gray-500 font-bold mb-8 uppercase italic">Registre a cautela para uso em campo.</p>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-orange-600 uppercase tracking-widest ml-4 mb-2 block">Ferramenta / Máquina</label>
            <input 
              type="text" 
              placeholder="EX: ATOMIZADOR COSTAL"
              className="w-full bg-white border-2 border-orange-100 rounded-[25px] p-5 font-black uppercase text-[#003087] text-sm outline-none focus:border-orange-500 transition-all placeholder:text-gray-200"
              value={ferramenta}
              onChange={(e) => setFerramenta(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-black text-orange-600 uppercase tracking-widest ml-4 mb-2 block">Motivo do Uso</label>
            <select 
              className="w-full bg-white border-2 border-orange-100 rounded-[25px] p-5 font-black uppercase text-[#003087] text-sm outline-none focus:border-orange-500 appearance-none transition-all"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              required
            >
              <option value="">Selecione o Motivo</option>
              <option value="Serviço Agendado">Serviço Agendado</option>
              <option value="Substituição por Quebra">Substituição por Quebra</option>
              <option value="Manutenção Preventiva">Manutenção Preventiva</option>
              <option value="Treinamento Técnico">Treinamento Técnico</option>
            </select>
          </div>
        </div>

        <button 
          type="submit"
          disabled={loading}
          className={`w-full mt-10 py-6 rounded-[30px] font-black italic uppercase text-xs tracking-widest flex items-center justify-center gap-3 transition-all shadow-xl shadow-orange-200 ${
            loading ? 'bg-gray-200 text-gray-400' : 'bg-orange-500 text-white active:scale-95'
          }`}
        >
          {loading ? 'PROCESSANDO...' : (
            <>
              <Send size={18} /> Confirmar Cautela
            </>
          )}
        </button>
      </form>

      {/* AVISO DE RESPONSABILIDADE */}
      <div className="mt-10 flex items-start gap-4 p-6 bg-gray-50 rounded-[30px] border border-gray-100">
        <AlertCircle size={24} className="text-orange-600 shrink-0" />
        <p className="text-[9px] font-bold text-gray-400 uppercase leading-relaxed italic">
          Ao confirmar, você assume a responsabilidade pela integridade do ativo. Danos por mau uso deverão ser reportados imediatamente à diretoria da <span className="text-[#003087]">Força Dedetizadora</span>.
        </p>
      </div>
    </div>
  );
};

export default Ferramentas;
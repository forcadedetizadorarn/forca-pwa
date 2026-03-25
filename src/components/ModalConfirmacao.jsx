import React, { useState } from 'react';
import { AlertTriangle, ShieldCheck, X } from 'lucide-react';

const ModalConfirmacao = ({ isOpen, onClose, onConfirm, acaoDescricao, usuarioAdmin }) => {
  const [texto, setTexto] = useState('');
  const [loading, setLoading] = useState(false);

  // Se o modal não estiver aberto, não renderiza nada
  if (!isOpen) return null;

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
      setTexto(''); // Limpa o campo após sucesso
      onClose();
    } catch (error) {
      alert("Erro ao executar ação crítica.");
    } finally {
      setLoading(false);
    }
  };

  // Regra da SPEC: Botão só habilita se digitar exatamente CONFIRMAR
  const podeConfirmar = texto === 'CONFIRMAR';

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[999] flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-md rounded-[50px] p-10 shadow-2xl border-4 border-red-50 relative overflow-hidden">
        
        {/* Cabeçalho de Alerta */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="bg-red-100 p-4 rounded-full text-red-600 mb-4 animate-pulse">
            <AlertTriangle size={40} />
          </div>
          <h2 className="text-2xl font-black uppercase italic tracking-tighter text-[#003087]">Ação Crítica</h2>
          <p className="text-[10px] font-black uppercase tracking-widest text-red-500 mt-1">Autorização Necessária</p>
        </div>

        {/* Descrição da Ação (Regra SPEC: Valores Reais) */}
        <div className="bg-gray-50 p-6 rounded-[30px] mb-8 border border-gray-100">
          <p className="text-xs font-bold text-gray-500 leading-relaxed text-center italic">
            "{acaoDescricao}"
          </p>
        </div>

        {/* Input com Trava (Regra SPEC: No Paste) */}
        <div className="space-y-3 mb-8">
          <label className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 block text-center">
            Digite <span className="text-red-600">CONFIRMAR</span> para prosseguir:
          </label>
          <input
            type="text"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onPaste={(e) => e.preventDefault()} // BLOQUEIO DE COLAR DA SPEC
            autoFocus
            className="w-full bg-gray-100 p-5 rounded-3xl border-2 border-transparent focus:border-red-500 focus:bg-white transition-all text-center font-black text-xl text-red-600 outline-none uppercase"
            placeholder="---"
          />
        </div>

        {/* Botões */}
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={onClose}
            className="py-5 rounded-3xl font-black uppercase text-[10px] tracking-widest text-gray-400 hover:bg-gray-100 transition-all"
          >
            Abortar
          </button>
          <button 
            disabled={!podeConfirmar || loading}
            onClick={handleConfirm}
            className={`py-5 rounded-3xl font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 transition-all shadow-xl ${podeConfirmar ? 'bg-red-600 text-white shadow-red-200 active:scale-95' : 'bg-gray-100 text-gray-300 cursor-not-allowed shadow-none'}`}
          >
            {loading ? 'EXECUTANDO...' : <><ShieldCheck size={18} /> Confirmar</>}
          </button>
        </div>

        {/* Rodapé de Auditoria (Regra SPEC) */}
        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-[8px] font-black text-gray-300 uppercase leading-loose">
            Solicitante: {usuarioAdmin} <br/>
            {new Date().toLocaleDateString()} às {new Date().toLocaleTimeString()} · NATAL/RN
          </p>
        </div>
      </div>
    </div>
  );
};

export default ModalConfirmacao;
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { collection, query, onSnapshot, updateDoc, doc, orderBy } from 'firebase/firestore';
import { 
  Package, 
  Wrench, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  LogOut,
  AlertTriangle,
  TrendingUp,
  Truck,
  UserCircle // Ícone para Área Técnica
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [solicitacoes, setSolicitacoes] = useState([]);
  const [abaAtiva, setAbaAtiva] = useState('produtos'); 
  const [loading, setLoading] = useState(true);
  
  // ESTADOS DO MODAL DE CONFIRMAÇÃO CRÍTICA (SPEC)
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmInput, setConfirmInput] = useState("");
  const [acaoPendente, setAcaoPendente] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "solicitacoes_gerais"), orderBy("data_registro", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const dados = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSolicitacoes(dados);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const abrirConfirmacao = (id, acao, item) => {
    setAcaoPendente({ id, acao, item });
    setConfirmInput("");
    setModalOpen(true);
  };

  const processarAcao = async () => {
    if (confirmInput !== "CONFIRMAR") return;
    try {
      const docRef = doc(db, "solicitacoes_gerais", acaoPendente.id);
      await updateDoc(docRef, {
        status: acaoPendente.acao === 'aprovar' ? 'aprovado' : 'rejeitado',
        data_processamento: new Date(),
        processado_por: auth.currentUser?.displayName || "Diretoria"
      });
      setModalOpen(false);
    } catch (error) {
      alert("Erro ao processar ação.");
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center font-black italic text-[#003087]">CARREGANDO SISTEMA...</div>;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans">
      
      {/* SIDEBAR ADMINISTRATIVA */}
      <div className="w-72 bg-[#003087] p-8 flex flex-col justify-between hidden lg:flex fixed h-full shadow-2xl">
        <div>
          <h1 className="text-white font-black italic text-2xl uppercase leading-tight mb-10">
            Força 360°<br/><span className="text-blue-300 text-[10px] tracking-[0.4em]">ADMINISTRAÇÃO</span>
          </h1>
          
          <nav className="space-y-3">
            <button 
              onClick={() => setAbaAtiva('produtos')}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl font-bold transition-all ${abaAtiva === 'produtos' ? 'bg-white text-[#003087]' : 'text-blue-100 hover:bg-blue-800'}`}
            >
              <Package size={20} /> Produtos
            </button>
            <button 
              onClick={() => setAbaAtiva('ferramentas')}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl font-bold transition-all ${abaAtiva === 'ferramentas' ? 'bg-white text-[#003087]' : 'text-blue-100 hover:bg-blue-800'}`}
            >
              <Wrench size={20} /> Ferramentas
            </button>
            <button 
              onClick={() => setAbaAtiva('epis')}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl font-bold transition-all ${abaAtiva === 'epis' ? 'bg-white text-[#003087]' : 'text-blue-100 hover:bg-blue-800'}`}
            >
              <ShieldAlert size={20} /> EPIs
            </button>

            <div className="pt-6 mt-6 border-t border-blue-800">
              <button 
                onClick={() => navigate('/tecnico')}
                className="w-full flex items-center gap-4 p-4 rounded-2xl font-black italic uppercase text-[11px] bg-blue-600 text-white hover:bg-blue-500 transition-all shadow-lg shadow-blue-900/50"
              >
                <UserCircle size={20} /> Ir para Área Técnica
              </button>
            </div>
          </nav>
        </div>

        <button onClick={() => auth.signOut()} className="flex items-center gap-3 text-red-300 font-bold hover:text-red-100 transition-all p-4">
          <LogOut size={20} /> Sair
        </button>
      </div>

      {/* ÁREA PRINCIPAL */}
      <div className="flex-1 lg:ml-72 p-8 lg:p-12">
        <header className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl font-black italic text-[#003087] uppercase leading-none text-nowrap">Dashboard Geral</h2>
            <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-3 italic">Natal/RN · Controle de Insumos e Ativos</p>
          </div>
          <div className="bg-white px-5 py-2.5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-2">
             <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
             <span className="text-[9px] font-black text-gray-400 uppercase">Tempo Real</span>
          </div>
        </header>

        {/* KPIs / RELATÓRIOS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-7 rounded-[35px] shadow-sm border border-gray-50 flex items-center justify-between">
            <div>
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Pendências</p>
              <h3 className="text-3xl font-black italic text-[#003087] leading-none">
                {solicitacoes.filter(s => s.status === 'pendente').length}
              </h3>
            </div>
            <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500"><AlertTriangle size={24} /></div>
          </div>

          <div className="bg-white p-7 rounded-[35px] shadow-sm border border-gray-50 flex items-center justify-between">
            <div>
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Aprovados</p>
              <h3 className="text-3xl font-black italic text-[#003087] leading-none">
                {solicitacoes.filter(s => s.status === 'aprovado').length}
              </h3>
            </div>
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600"><TrendingUp size={24} /></div>
          </div>

          <div className="bg-[#003087] p-7 rounded-[35px] shadow-xl flex items-center justify-between">
            <div>
              <p className="text-[9px] font-black text-blue-300 uppercase tracking-widest mb-1">Frota Ativa</p>
              <h3 className="text-2xl font-black italic text-white uppercase leading-none tracking-tighter italic">Operacional</h3>
            </div>
            <div className="w-12 h-12 bg-blue-800 rounded-2xl flex items-center justify-center text-blue-300"><Truck size={24} /></div>
          </div>
        </div>

        {/* TABELA */}
        <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">Técnico</th>
                <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">Item</th>
                <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">Status</th>
                <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest text-center">Gestão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {solicitacoes.filter(s => s.tipo === abaAtiva).map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/30 transition-all">
                  <td className="p-6">
                    <p className="font-black text-[#003087] uppercase italic text-sm">{item.tecnico_nome}</p>
                    <p className="text-[9px] text-gray-400 font-bold tracking-tighter uppercase">{item.data_registro?.toDate().toLocaleDateString()}</p>
                  </td>
                  <td className="p-6">
                    <p className="font-bold text-gray-700 text-sm capitalize">{item.nome_item || item.ferramenta || item.epi}</p>
                  </td>
                  <td className="p-6">
                    <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                      item.status === 'pendente' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="p-6 text-center">
                    {item.status === 'pendente' && (
                      <div className="flex justify-center gap-2">
                        <button onClick={() => abrirConfirmacao(item.id, 'aprovar', item.nome_item || item.ferramenta)} className="p-2 bg-green-50 text-green-600 rounded-xl hover:bg-green-600 hover:text-white transition-all"><CheckCircle2 size={18} /></button>
                        <button onClick={() => abrirConfirmacao(item.id, 'rejeitar', item.nome_item || item.ferramenta)} className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all"><XCircle size={18} /></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DE CONFIRMAÇÃO (SPEC) */}
      {modalOpen && (
        <div className="fixed inset-0 bg-[#003087]/50 backdrop-blur-md z-[100] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-[45px] p-10 shadow-2xl border-4 border-gray-50 text-center animate-in zoom-in-95">
            <h3 className="text-[#003087] font-black italic uppercase text-xl mb-2 italic">Ação Crítica</h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase mb-8 italic">Confirme para validar a saída do item</p>
            <p className="text-[11px] font-bold text-gray-500 mb-2 uppercase italic">Digite <span className="text-red-600 underline">CONFIRMAR</span>:</p>
            <input 
              type="text" 
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-3xl py-4 px-6 text-center font-black text-2xl text-[#003087] outline-none mb-6"
              value={confirmInput}
              onChange={(e) => setConfirmInput(e.target.value)}
              autoFocus
            />
            <div className="flex gap-4">
              <button onClick={() => setModalOpen(false)} className="flex-1 py-4 text-[10px] font-black uppercase text-gray-400">Cancelar</button>
              <button 
                disabled={confirmInput !== "CONFIRMAR"}
                onClick={processarAcao}
                className={`flex-1 py-4 rounded-3xl text-[10px] font-black uppercase italic shadow-lg ${confirmInput === "CONFIRMAR" ? 'bg-[#003087] text-white' : 'bg-gray-100 text-gray-300'}`}
              >
                Validar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
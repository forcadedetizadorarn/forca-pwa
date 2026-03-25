import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Package, 
  Send, 
  CheckCircle2, 
  Plus, 
  Minus, 
  Trash2, 
  Calendar,
  Layers,
  ShoppingCart,
  Loader2
} from 'lucide-react';

const NovoPedido = () => {
  const navigate = useNavigate();
  const [agendaDisponivel, setAgendaDisponivel] = useState([]);
  const [rotasSelecionadas, setRotasSelecionadas] = useState([]);
  const [itensNoCarrinho, setItensNoCarrinho] = useState([]);
  const [loading, setLoading] = useState(false);
  const [buscandoAgenda, setBuscandoAgenda] = useState(true);
  const [sucesso, setSucesso] = useState(false);

  // COMBOS CONFORME A SPEC (PRODUTOS)
  const combosProdutos = [
    { nome: "Combo Desinsetização", itens: [{ nome: "Produto Líquido 1L", qtd: 1 }, { nome: "Gel Baraticida", qtd: 1 }] },
    { nome: "Combo Raticida", itens: [{ nome: "Isca Raticida", qtd: 10 }, { nome: "Porta Isca", qtd: 5 }] },
  ];

  const produtosIndividuais = ["Produto Líquido 1L", "Gel Baraticida", "Isca Raticida", "Solvente 5L", "Cupinicida"];

  useEffect(() => {
    const buscarAgenda = async () => {
      setBuscandoAgenda(true);
      // Simulação da agenda conforme seu print (Horário + Cliente)
      setTimeout(() => {
        setAgendaDisponivel([
          { id: '1', label: '08:00 - Condomínio Solar' },
          { id: '2', label: '10:30 - Restaurante Mar' },
          { id: '3', label: '14:00 - Sede Força' }
        ]);
        setBuscandoAgenda(false);
      }, 1000);
    };
    buscarAgenda();
  }, []);

  const toggleRota = (id) => {
    setRotasSelecionadas(prev => prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]);
  };

  const adicionarCombo = (combo) => {
    const novosItens = combo.itens.map(item => ({
      id: Date.now() + Math.random(),
      nome: item.nome,
      qtd: item.qtd
    }));
    setItensNoCarrinho([...itensNoCarrinho, ...novosItens]);
  };

  const handleEnviarPedido = async () => {
    if (rotasSelecionadas.length === 0 || itensNoCarrinho.length === 0) return alert("Selecione rotas e produtos!");
    setLoading(true);

    const labelsRotas = agendaDisponivel
      .filter(r => rotasSelecionadas.includes(r.id))
      .map(r => r.label);

    try {
      await addDoc(collection(db, "solicitacoes_gerais"), {
        tipo: 'produtos', // Regra Global: produtos
        rotas_vinculadas: labelsRotas,
        itens: itensNoCarrinho,
        tecnico_id: auth.currentUser?.uid,
        tecnico_nome: auth.currentUser?.displayName || "Técnico Natal",
        status: 'pendente',
        data_registro: serverTimestamp(),
      });
      setSucesso(true);
      setTimeout(() => navigate('/tecnico'), 2500);
    } catch (error) {
      alert("Erro ao sincronizar dados.");
    } finally { setLoading(false); }
  };

  if (sucesso) return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
      <CheckCircle2 size={64} className="text-[#003087] mb-4 animate-bounce" />
      <h2 className="text-[#003087] font-black italic uppercase text-2xl">Carga Vinculada!</h2>
    </div>
  );

  return (
    <div className="min-h-screen bg-white p-6 font-sans flex flex-col gap-6">
      
      {/* HEADER PADRONIZADO COM VOLTAR */}
      <header className="flex items-center gap-4">
        <button onClick={() => navigate('/tecnico')} className="p-3 bg-gray-50 text-[#003087] rounded-2xl hover:bg-gray-100 transition-all active:scale-90"><ArrowLeft size={24} /></button>
        <div>
          <h1 className="text-xl font-black italic text-[#003087] uppercase leading-none">Saída de Produtos</h1>
          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest italic mt-2">Sincronização com Google Agenda</p>
        </div>
      </header>

      {/* 1. SELECIONAR ROTAS DO DIA (CONFORME PRINT) */}
      <section className="bg-blue-50/20 p-5 rounded-[40px] border-2 border-blue-50">
        <h3 className="text-[10px] font-black text-[#003087] uppercase tracking-[0.15em] mb-4 flex items-center gap-2 italic font-bold">
          <Calendar size={14} className="text-[#003087]" /> Selecionar Rotas do Dia
        </h3>
        {buscandoAgenda ? <Loader2 className="animate-spin text-blue-200" /> : (
          <div className="flex flex-wrap gap-2">
            {agendaDisponivel.map(r => (
              <button 
                key={r.id} 
                onClick={() => toggleRota(r.id)} 
                className={`px-4 py-3 rounded-2xl text-[9px] font-black uppercase italic transition-all border-2 ${
                  rotasSelecionadas.includes(r.id) ? 'bg-[#003087] text-white border-[#003087] shadow-lg' : 'bg-white text-gray-300 border-gray-50'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 2. COMBOS E PRODUTOS INDIVIDUAIS */}
      <div className="grid grid-cols-1 gap-4">
        <section className="bg-orange-50/30 p-5 rounded-[35px] border-2 border-orange-100">
          <h3 className="text-[10px] font-black text-orange-600 uppercase tracking-widest mb-3 italic flex items-center gap-2"><Layers size={14}/> Combos Pré-Definidos</h3>
          <div className="flex flex-col gap-2">
            {combosProdutos.map(combo => (
              <button key={combo.nome} onClick={() => adicionarCombo(combo)} className="bg-white p-4 rounded-2xl border border-orange-100 text-left hover:bg-orange-500 hover:text-white transition-all">
                <p className="font-black uppercase italic text-[10px] leading-none">{combo.nome}</p>
              </button>
            ))}
          </div>
        </section>

        <section className="bg-gray-50 p-5 rounded-[35px] border-2 border-gray-100">
          <select className="w-full bg-white border-2 border-gray-100 rounded-2xl p-4 font-black uppercase text-[#003087] text-[10px] outline-none appearance-none" onChange={(e) => { if(e.target.value) { setItensNoCarrinho([...itensNoCarrinho, { id: Date.now(), nome: e.target.value, qtd: 1 }]); e.target.value = ""; } }}>
            <option value="">+ Adicionar Produto Individual</option>
            {produtosIndividuais.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </section>
      </div>

      {/* 3. RESUMO DA LISTA DE PRODUTOS */}
      <section className="flex-1 overflow-y-auto px-1">
        <h3 className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-4 italic flex items-center gap-2"><ShoppingCart size={14}/> Lista de Produtos ({itensNoCarrinho.length})</h3>
        <div className="space-y-2">
          {itensNoCarrinho.map(item => (
            <div key={item.id} className="bg-white border border-gray-100 p-4 rounded-2xl flex items-center justify-between shadow-sm border-l-4 border-l-[#003087]">
              <p className="font-black text-[#003087] uppercase italic text-[10px]">{item.nome} (x{item.qtd})</p>
              <button onClick={() => setItensNoCarrinho(itensNoCarrinho.filter(i => i.id !== item.id))} className="text-red-200 p-2"><Trash2 size={18}/></button>
            </div>
          ))}
        </div>
      </section>

      {/* 4. BOTÃO DE ENVIO */}
      <button 
        onClick={handleEnviarPedido} 
        disabled={loading || itensNoCarrinho.length === 0 || rotasSelecionadas.length === 0} 
        className={`w-full py-6 rounded-[30px] font-black italic uppercase text-xs tracking-[0.2em] transition-all shadow-xl ${
          loading || itensNoCarrinho.length === 0 || rotasSelecionadas.length === 0 ? 'bg-gray-100 text-gray-300 grayscale' : 'bg-[#003087] text-white active:scale-95 shadow-blue-200'
        }`}
      >
        {loading ? 'SINCRONIZANDO...' : 'Vincular Pedido à Rota'}
      </button>

    </div>
  );
};

export default NovoPedido;
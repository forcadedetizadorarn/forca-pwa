import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Truck, 
  Gauge, 
  Calendar, 
  CheckCircle2, 
  Loader2,
  Navigation2
} from 'lucide-react';

const MinhaFrota = () => {
  const navigate = useNavigate();
  const [veiculos, setVeiculos] = useState([]);
  const [veiculoSelecionado, setVeiculoSelecionado] = useState("");
  const [kmSaida, setKmSaida] = useState("");
  const [agendaDoDia, setAgendaDoDia] = useState([]);
  const [rotaSelecionada, setRotaSelecionada] = useState(""); // Vínculo com a Rota
  const [loading, setLoading] = useState(false);
  const [buscandoDados, setBuscandoDados] = useState(true);
  const [sucesso, setSucesso] = useState(false);

  useEffect(() => {
    const carregarDados = async () => {
      setBuscandoDados(true);
      // Simulação fiel ao seu print (Horário + Cliente)
      setTimeout(() => {
        setVeiculos(["Fiorino 01 - ABC-1234", "Strada 02 - DEF-5678", "Saveiro 03 - GHI-9012"]);
        setAgendaDoDia([
          { id: '1', label: '08:00 - Condomínio Solar' },
          { id: '2', label: '10:30 - Restaurante Mar' },
          { id: '3', label: '14:00 - Sede Força' }
        ]);
        setBuscandoDados(false);
      }, 1000);
    };
    carregarDados();
  }, []);

  const handleVincularFrota = async () => {
    if (!veiculoSelecionado || !kmSaida || !rotaSelecionada) {
      return alert("Vincule o Veículo, KM e a Rota da Agenda!");
    }

    setLoading(true);
    try {
      await addDoc(collection(db, "registros_frota"), {
        tipo: 'saida_veiculo',
        veiculo: veiculoSelecionado,
        km_inicial: kmSaida,
        rota_vinculada: rotaSelecionada, // Cumpre a regra de vínculo com a agenda
        tecnico_id: auth.currentUser?.uid,
        tecnico_nome: auth.currentUser?.displayName || "Técnico Natal",
        data_registro: serverTimestamp(),
        status: 'em_uso'
      });

      setSucesso(true);
      setTimeout(() => navigate('/tecnico'), 2500);
    } catch (error) {
      alert("Erro ao sincronizar dados da frota.");
    } finally {
      setLoading(false);
    }
  };

  if (sucesso) return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
      <CheckCircle2 size={64} className="text-[#003087] mb-4 animate-bounce shadow-blue-100" />
      <h2 className="text-[#003087] font-black italic uppercase text-2xl leading-tight text-nowrap">Veículo<br/>Sincronizado!</h2>
    </div>
  );

  return (
    <div className="min-h-screen bg-white p-6 font-sans flex flex-col gap-6">
      
      {/* HEADER COM BOTÃO VOLTAR (REGRA DE OURO) */}
      <header className="flex items-center gap-4">
        <button onClick={() => navigate('/tecnico')} className="p-3 bg-gray-50 text-[#003087] rounded-2xl hover:bg-gray-100 transition-all active:scale-90 shadow-sm">
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 className="text-xl font-black italic text-[#003087] uppercase leading-none">Saída de Frota</h1>
          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest italic mt-2">Logística Natal/RN</p>
        </div>
      </header>

      {/* 1. SELEÇÃO DO VEÍCULO (SELECT ARREDONDADO) */}
      <section className="bg-blue-50/20 p-5 rounded-[40px] border-2 border-blue-50">
        <h3 className="text-[10px] font-black text-[#003087] uppercase tracking-widest mb-4 flex items-center gap-2 italic">
          <Truck size={16} /> Identificar Unidade
        </h3>
        <select 
          className="w-full bg-white border-2 border-gray-100 rounded-[25px] p-5 font-black uppercase text-[#003087] text-xs outline-none focus:border-[#003087] appearance-none shadow-sm"
          value={veiculoSelecionado}
          onChange={(e) => setVeiculoSelecionado(e.target.value)}
        >
          <option value="">Selecione o Veículo...</option>
          {veiculos.map(v => <option key={v} value={v}>{v}</option>)}
        </select>
      </section>

      {/* 2. KM INICIAL (ESTILO HIGH TICKET) */}
      <section className="bg-gray-50 p-6 rounded-[40px] border-2 border-gray-100">
        <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2 italic">
          <Gauge size={16} /> KM Inicial do Painel
        </h3>
        <input 
          type="number" 
          placeholder="000000"
          className="w-full bg-white border-2 border-gray-100 rounded-[25px] p-5 font-black text-[#003087] text-xl outline-none focus:border-[#003087] text-center shadow-inner"
          value={kmSaida}
          onChange={(e) => setKmSaida(e.target.value)}
        />
      </section>

      {/* 3. VÍNCULO COM A ROTA (ESTILO CHIPS CONFORME PRINT) */}
      <section className="bg-blue-50/30 p-5 rounded-[40px] border-2 border-blue-100">
        <h3 className="text-[10px] font-black text-[#003087] uppercase tracking-widest mb-4 flex items-center gap-2 italic font-bold">
          <Calendar size={16} /> Vincular Primeira Rota
        </h3>
        {buscandoDados ? <Loader2 className="animate-spin text-blue-200" /> : (
          <div className="flex flex-wrap gap-2">
            {agendaDoDia.map(r => (
              <button 
                key={r.id} 
                onClick={() => setRotaSelecionada(r.label)} 
                className={`px-4 py-3 rounded-2xl text-[9px] font-black uppercase italic transition-all border-2 ${
                  rotaSelecionada === r.label ? 'bg-[#003087] text-white border-[#003087] shadow-lg' : 'bg-white text-gray-300 border-gray-50'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="flex-1"></div>

      {/* BOTÃO DE VÍNCULO (CUMPRE A REGRA DE NÃO TER O.S) */}
      <button 
        onClick={handleVincularFrota}
        disabled={loading || !veiculoSelecionado || !kmSaida || !rotaSelecionada}
        className={`w-full py-6 rounded-[35px] font-black italic uppercase text-xs tracking-widest transition-all shadow-xl shadow-blue-900/10 ${
          loading || !veiculoSelecionado || !kmSaida || !rotaSelecionada 
          ? 'bg-gray-100 text-gray-300' 
          : 'bg-[#003087] text-white active:scale-95 shadow-blue-200'
        }`}
      >
        {loading ? 'SINCRONIZANDO...' : 'Vincular Veículo à Rota'}
      </button>

    </div>
  );
};

export default MinhaFrota;
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Flag, 
  Gauge, 
  Calendar, 
  CheckCircle2, 
  Loader2,
  MapPin,
  Clock
} from 'lucide-react';

const CheckOutFrota = () => {
  const navigate = useNavigate();
  const [ultimoRegistro, setUltimoRegistro] = useState(null);
  const [kmFinal, setKmFinal] = useState("");
  const [agendaDoDia, setAgendaDoDia] = useState([]); // Horário + Cliente conforme SPEC
  const [ultimaRota, setUltimaRota] = useState("");
  const [loading, setLoading] = useState(false);
  const [buscandoDados, setBuscandoDados] = useState(true);
  const [sucesso, setSucesso] = useState(false);

  useEffect(() => {
    const carregarDadosRetorno = async () => {
      setBuscandoDados(true);
      try {
        // Busca o último check-in para saber qual carro está com o técnico
        const q = query(
          collection(db, "registros_frota"),
          where("tecnico_id", "==", auth.currentUser?.uid),
          where("status", "==", "em_uso"),
          orderBy("data_registro", "desc"),
          limit(1)
        );
        
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          setUltimoRegistro({ id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() });
        }

        // Simulação Google Agenda conforme seu print (Horário + Cliente)
        setTimeout(() => {
          setAgendaDoDia([
            { id: '1', label: '14:00 - Sede Força' },
            { id: '2', label: '16:30 - Restaurante Mar' },
            { id: '3', label: '18:00 - Retorno Base' }
          ]);
          setBuscandoDados(false);
        }, 1000);
      } catch (error) {
        setBuscandoDados(false);
      }
    };
    carregarDadosRetorno();
  }, []);

  const handleRegistrarRetorno = async () => {
    if (!kmFinal || !ultimaRota) return alert("Informe o KM Final e a última Rota!");
    
    // Validação lógica de quilometragem
    if (ultimoRegistro && Number(kmFinal) <= Number(ultimoRegistro.km_inicial)) {
      return alert("O KM Final deve ser maior que o KM de Saída!");
    }

    setLoading(true);
    try {
      await addDoc(collection(db, "registros_frota"), {
        tipo: 'retorno_veiculo',
        veiculo: ultimoRegistro?.veiculo || "Não Identificado",
        km_final: kmFinal,
        km_percorrido: Number(kmFinal) - (ultimoRegistro?.km_inicial || 0),
        rota_encerramento: ultimaRota, // Vínculo com a última Rota da Agenda
        tecnico_id: auth.currentUser?.uid,
        tecnico_nome: auth.currentUser?.displayName || "Técnico Natal",
        data_registro: serverTimestamp(),
        status: 'finalizado'
      });

      setSucesso(true);
      setTimeout(() => navigate('/tecnico'), 2500);
    } catch (error) {
      alert("Erro ao registrar retorno.");
    } finally {
      setLoading(false);
    }
  };

  if (sucesso) return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
      <CheckCircle2 size={64} className="text-[#003087] mb-4 animate-bounce" />
      <h2 className="text-[#003087] font-black italic uppercase text-2xl leading-none">Veículo<br/>Liberado!</h2>
    </div>
  );

  return (
    <div className="min-h-screen bg-white p-6 font-sans flex flex-col gap-6">
      
      {/* HEADER PADRONIZADO COM BOTÃO VOLTAR */}
      <header className="flex items-center gap-4">
        <button onClick={() => navigate('/tecnico')} className="p-3 bg-gray-50 text-[#003087] rounded-2xl hover:bg-gray-100 transition-all active:scale-90"><ArrowLeft size={24} /></button>
        <div>
          <h1 className="text-xl font-black italic text-[#003087] uppercase leading-none">Retorno de Frota</h1>
          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest italic mt-2">Vínculo de Encerramento</p>
        </div>
      </header>

      {/* CARD DO VEÍCULO (HIGH TICKET) */}
      <section className="bg-[#003087] p-6 rounded-[40px] shadow-xl text-white border-b-8 border-blue-900">
        <div className="flex items-center gap-2 mb-2 opacity-60">
          <MapPin size={14} />
          <h3 className="text-[9px] font-black uppercase tracking-widest italic leading-none">Veículo sob posse</h3>
        </div>
        <p className="text-lg font-black uppercase italic leading-none">{ultimoRegistro?.veiculo || "Carregando..."}</p>
        <div className="mt-4 flex items-center gap-4">
          <div className="bg-blue-800/50 px-3 py-1 rounded-lg">
            <p className="text-[8px] font-bold uppercase opacity-60">Saída</p>
            <p className="text-xs font-black italic">{ultimoRegistro?.km_inicial || "---"} KM</p>
          </div>
        </div>
      </section>

      {/* REGISTRO DE KM FINAL */}
      <section className="bg-gray-50 p-6 rounded-[40px] border-2 border-gray-100">
        <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2 italic">
          <Gauge size={16} /> KM Final Atual
        </h3>
        <input 
          type="number" 
          placeholder="000000"
          className="w-full bg-white border-2 border-gray-100 rounded-[25px] p-5 font-black text-[#003087] text-xl outline-none focus:border-[#003087] text-center shadow-inner"
          value={kmFinal}
          onChange={(e) => setKmFinal(e.target.value)}
        />
      </section>

      {/* VÍNCULO COM ÚLTIMA ROTA (CONFORME PRINT) */}
      <section className="bg-blue-50/30 p-6 rounded-[40px] border-2 border-blue-50">
        <h3 className="text-[10px] font-black text-[#003087] uppercase tracking-widest mb-4 flex items-center gap-2 italic">
          <Calendar size={16} /> Último Ponto da Agenda
        </h3>
        <div className="flex flex-wrap gap-2">
          {agendaDoDia.map(r => (
            <button 
              key={r.id} 
              onClick={() => setUltimaRota(r.label)} 
              className={`px-4 py-3 rounded-2xl text-[9px] font-black uppercase italic transition-all border-2 ${
                ultimaRota === r.label ? 'bg-[#003087] text-white border-[#003087] shadow-md' : 'bg-white text-gray-300 border-gray-50'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </section>

      <div className="flex-1"></div>

      {/* BOTÃO FINAL */}
      <button 
        onClick={handleRegistrarRetorno}
        disabled={loading || !kmFinal || !ultimaRota}
        className={`w-full py-6 rounded-[35px] font-black italic uppercase text-xs tracking-widest transition-all shadow-xl ${
          loading || !kmFinal || !ultimaRota ? 'bg-gray-100 text-gray-300' : 'bg-[#003087] text-white active:scale-95 shadow-blue-200'
        }`}
      >
        {loading ? 'SINCRONIZANDO...' : 'Encerrar Rota do Dia'}
      </button>

    </div>
  );
};

export default CheckOutFrota;
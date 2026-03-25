import React, { useEffect, useState } from 'react';
import { db, auth } from '../firebase';
import { collection, getDocs, doc, updateDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Car, Gauge, Users, CheckCircle, LogOut, ShieldCheck, RefreshCw } from 'lucide-react';

const Frota = () => {
  const [veiculos, setVeiculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchVeiculos = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "veiculos"));
      // Mapeia os veículos garantindo que o campo 'tecnico_fixo' exista
      const lista = querySnapshot.docs.map(doc => ({ 
        id: doc.id, 
        tecnico_fixo: "Não Definido", // Valor padrão caso não tenha no DB
        ...doc.data() 
      }));
      setVeiculos(lista);
    } catch (error) {
      console.error("Erro ao buscar frota:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchVeiculos(); }, []);

  const handleCheckIn = async (veiculo) => {
    // Sugere o técnico fixo, mas permite trocar
    const motoristaConfirmado = prompt(
      `Veículo de: ${veiculo.tecnico_fixo}\nConfirmar ou Alterar Motorista:`, 
      veiculo.tecnico_fixo
    );

    if (motoristaConfirmado) {
      const passageiro = prompt("Nome do Passageiro/Ajudante (Se houver):", "Nenhum");

      try {
        const vRef = doc(db, "veiculos", veiculo.id);
        await updateDoc(vRef, {
          status: 'em uso',
          motorista: motoristaConfirmado,
          passageiro: passageiro || "Nenhum",
          foi_troca: motoristaConfirmado !== veiculo.tecnico_fixo // Marca se houve troca de técnico
        });

        await addDoc(collection(db, "logs_frota"), {
          veiculo: veiculo.id,
          tipo: "SAÍDA",
          motorista: motoristaConfirmado,
          tecnico_fixo: veiculo.tecnico_fixo,
          passageiro: passageiro || "Nenhum",
          km_saida: veiculo.km_atual,
          houve_substituicao: motoristaConfirmado !== veiculo.tecnico_fixo,
          data: serverTimestamp()
        });

        fetchVeiculos();
        alert(`Rota iniciada por ${motoristaConfirmado}!`);
      } catch (e) {
        alert("Erro ao processar saída.");
      }
    }
  };

  const handleCheckOut = async (veiculo) => {
    const kmFinal = prompt(`Finalizar Rota: ${veiculo.id}\nKM de Saída: ${veiculo.km_atual}\nDigite o KM FINAL:`);

    if (kmFinal && Number(kmFinal) > veiculo.km_atual) {
      try {
        const vRef = doc(db, "veiculos", veiculo.id);
        const kmPercorrido = Number(kmFinal) - veiculo.km_atual;

        await updateDoc(vRef, {
          km_atual: Number(kmFinal),
          status: 'disponivel',
          motorista: 'Nenhum',
          passageiro: 'Nenhum'
        });

        await addDoc(collection(db, "logs_frota"), {
          veiculo: veiculo.id,
          tipo: "RETORNO",
          km_final: Number(kmFinal),
          km_rodado: kmPercorrido,
          data: serverTimestamp()
        });

        fetchVeiculos();
        alert(`Veículo ${veiculo.id} liberado. Total: ${kmPercorrido}km.`);
      } catch (e) {
        alert("Erro ao processar retorno.");
      }
    } else if (kmFinal) {
      alert("KM inválido!");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-10">
      <div className="bg-[#003087] text-white p-6 rounded-b-[40px] shadow-lg mb-8">
        <button onClick={() => navigate('/tecnico')} className="flex items-center gap-2 mb-4 opacity-70 text-[10px] font-black uppercase tracking-widest">
          <ArrowLeft size={14} /> Painel Operacional
        </button>
        <h1 className="text-2xl font-black uppercase italic tracking-tighter leading-none mb-1">Controle de Frota</h1>
        <p className="text-blue-200 text-[10px] font-bold uppercase tracking-[0.2em]">Gestão de Veículos e Técnicos</p>
      </div>

      <div className="px-6 space-y-4">
        {loading ? (
          <div className="text-center p-10 font-black text-gray-300 animate-pulse uppercase italic">Sincronizando...</div>
        ) : (
          veiculos.map((v) => (
            <div key={v.id} className={`bg-white rounded-[35px] p-6 shadow-sm border-2 transition-all ${v.status === 'disponivel' ? 'border-green-100' : 'border-orange-100 shadow-orange-100'}`}>
              <div className="flex justify-between items-center mb-4">
                <div className={`p-3 rounded-2xl ${v.status === 'disponivel' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}`}>
                  <Car size={24} />
                </div>
                <div className="text-right">
                  <p className="text-[8px] font-black text-gray-300 uppercase leading-none">Status</p>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${v.status === 'disponivel' ? 'text-green-500' : 'text-orange-500'}`}>
                    {v.status === 'disponivel' ? '● Disponível' : '● Em Rota'}
                  </span>
                </div>
              </div>

              <div className="mb-6">
                <h2 className="text-xl font-black text-[#003087] uppercase tracking-tighter leading-none mb-1">{v.modelo}</h2>
                <div className="flex items-center gap-2">
                  <span className="bg-gray-100 px-2 py-1 rounded text-[10px] font-black text-gray-500 tracking-wider uppercase">{v.id}</span>
                  <div className="flex items-center gap-1 text-[9px] font-bold text-blue-400 uppercase italic">
                    <ShieldCheck size={12} /> Fixo: {v.tecnico_fixo}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-gray-50 p-4 rounded-3xl">
                  <p className="text-[8px] font-black text-gray-400 uppercase mb-1">KM Atual</p>
                  <div className="flex items-center gap-2">
                    <Gauge size={16} className="text-[#003087]" />
                    <p className="text-sm font-black text-[#003087]">{v.km_atual}</p>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-3xl">
                  <p className="text-[8px] font-black text-gray-400 uppercase mb-1">Operador Atual</p>
                  <div className="flex items-center gap-2">
                    <Users size={16} className="text-[#003087]" />
                    <p className="text-[10px] font-bold text-[#003087] truncate">
                      {v.status === 'disponivel' ? '--' : v.motorista}
                    </p>
                  </div>
                </div>
              </div>

              {v.status === 'disponivel' ? (
                <button 
                  onClick={() => handleCheckIn(v)}
                  className="w-full bg-[#003087] text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 active:scale-95 transition-all"
                >
                  <CheckCircle size={18} /> Iniciar Rota
                </button>
              ) : (
                <button 
                  onClick={() => handleCheckOut(v)}
                  className="w-full bg-orange-500 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 active:scale-95 transition-all"
                >
                  <RefreshCw size={18} /> Registrar Chegada
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Frota;
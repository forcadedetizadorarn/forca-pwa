import React from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { 
  Package, 
  Truck, 
  LogOut, 
  ChevronRight, 
  User,
  LayoutDashboard
} from 'lucide-react';

const DashboardTecnico = () => {
  const navigate = useNavigate();
  const usuario = auth.currentUser?.displayName || "Técnico Natal";

  const menuItems = [
    { 
      titulo: "Saída de Produtos", 
      sub: "Vincular carga à rota", 
      rota: "/novo-pedido", 
      icon: <Package size={24} />,
      cor: "bg-blue-50 text-[#003087]" 
    },
    { 
      titulo: "Minha Frota (Saída)", 
      sub: "Registrar KM Inicial", 
      rota: "/minha-frota", 
      icon: <Truck size={24} />,
      cor: "bg-orange-50 text-orange-600" 
    },
    { 
      titulo: "Check-out Frota", 
      sub: "KM Final e Retorno", 
      rota: "/checkout-frota", 
      icon: <LayoutDashboard size={24} />,
      cor: "bg-green-50 text-green-600" 
    }
  ];

  return (
    <div className="min-h-screen bg-white p-6 font-sans flex flex-col gap-8">
      
      {/* HEADER DO TÉCNICO */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[#003087] rounded-2xl flex items-center justify-center text-white shadow-lg">
            <User size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic">Bem-vindo,</p>
            <h2 className="text-lg font-black text-[#003087] uppercase italic leading-none">{usuario}</h2>
          </div>
        </div>
        <button 
          onClick={() => auth.signOut()} 
          className="p-3 bg-gray-50 text-red-400 rounded-2xl hover:bg-red-50 transition-all"
        >
          <LogOut size={20} />
        </button>
      </header>

      {/* STATUS DO DIA (ESTILO CHIP CONFORME PRINT) */}
      <section className="bg-blue-50/20 p-5 rounded-[40px] border-2 border-blue-50">
        <h3 className="text-[10px] font-black text-[#003087] uppercase tracking-widest mb-4 italic">Resumo Logístico</h3>
        <div className="flex flex-wrap gap-2">
          <span className="px-4 py-2 bg-white rounded-full text-[9px] font-black uppercase italic text-gray-400 border border-gray-100">
            Aguardando Vínculo
          </span>
          <span className="px-4 py-2 bg-white rounded-full text-[9px] font-black uppercase italic text-gray-400 border border-gray-100">
            Frota: Off-line
          </span>
        </div>
      </section>

      {/* MENU DE AÇÕES (ESPEC: LOGÍSTICA & CONSULTA) */}
      <nav className="flex flex-col gap-3">
        {menuItems.map((item, index) => (
          <button
            key={index}
            onClick={() => navigate(item.rota)}
            className="flex items-center justify-between p-5 bg-white border-2 border-gray-50 rounded-[30px] hover:border-[#003087] transition-all group active:scale-95 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-2xl ${item.cor} transition-colors group-hover:bg-[#003087] group-hover:text-white`}>
                {item.icon}
              </div>
              <div className="text-left">
                <p className="text-xs font-black text-[#003087] uppercase italic leading-none">{item.titulo}</p>
                <p className="text-[9px] font-bold text-gray-300 uppercase mt-1 italic">{item.sub}</p>
              </div>
            </div>
            <ChevronRight size={20} className="text-gray-200 group-hover:text-[#003087]" />
          </button>
        ))}
      </nav>

      <div className="flex-1"></div>

      {/* RODAPÉ INSTITUCIONAL */}
      <footer className="text-center pb-4">
        <p className="text-[8px] font-black text-gray-200 uppercase tracking-[0.3em] italic">
          Força Dedetizadora · Gestão Operacional
        </p>
      </footer>

    </div>
  );
};

export default DashboardTecnico;
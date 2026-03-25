import React from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { 
  Package, 
  Truck, 
  Wrench, 
  ShieldAlert, 
  LogOut, 
  LayoutDashboard,
  ChevronRight
} from 'lucide-react';

const HomeTecnico = () => {
  const navigate = useNavigate();
  const user = auth.currentUser;

  const menuItems = [
    { 
      title: 'Solicitar Produtos', 
      icon: <Package size={32} />, 
      path: '/novo-pedido', 
      color: 'bg-blue-600',
      desc: 'Reposição de estoque'
    },
    { 
      title: 'Minha Frota', 
      icon: <Truck size={32} />, 
      path: '/frota', 
      color: 'bg-green-600',
      desc: 'KM e Manutenção'
    },
    { 
      title: 'Ferramentas', 
      icon: <Wrench size={32} />, 
      path: '/ferramentas', 
      color: 'bg-orange-500',
      desc: 'Cautela de Ativos'
    },
    { 
      title: 'EPIs', 
      icon: <ShieldAlert size={32} />, 
      path: '/epis', 
      color: 'bg-purple-600',
      desc: 'Segurança e Saúde'
    },
  ];

  return (
    <div className="min-h-screen bg-white p-6 font-sans flex flex-col">
      
      {/* HEADER DE BOAS-VINDAS */}
      <header className="flex justify-between items-start mb-8">
        <div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Operacional Natal/RN</p>
          <h1 className="text-2xl font-black italic text-[#003087] uppercase leading-tight">
            Olá, <br/>{user?.displayName || 'Técnico'}
          </h1>
        </div>
        <button 
          onClick={() => auth.signOut()}
          className="p-3 bg-red-50 text-red-600 rounded-2xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
        >
          <LogOut size={20} />
        </button>
      </header>

      {/* NOVO: BOTÃO DE VOLTAR AO DASHBOARD (EXCLUSIVO DIRETORIA) */}
      <button 
        onClick={() => navigate('/dashboard')}
        className="mb-8 w-full bg-[#003087] p-5 rounded-[25px] flex items-center justify-between group hover:shadow-xl transition-all shadow-blue-900/10"
      >
        <div className="flex items-center gap-4">
          <div className="bg-blue-500/20 p-2 rounded-xl text-white">
            <LayoutDashboard size={20} />
          </div>
          <div className="text-left">
            <p className="text-white font-black italic uppercase text-xs tracking-wider">Painel Gestor</p>
            <p className="text-blue-200 text-[9px] font-bold uppercase">Voltar ao Dashboard Administrativo</p>
          </div>
        </div>
        <ChevronRight size={20} className="text-blue-300 group-hover:translate-x-1 transition-transform" />
      </button>

      {/* GRID DE SERVIÇOS */}
      <div className="grid grid-cols-1 gap-4 flex-1">
        {menuItems.map((item, index) => (
          <button
            key={index}
            onClick={() => navigate(item.path)}
            className="flex items-center gap-5 p-6 rounded-[35px] bg-gray-50 border-2 border-transparent hover:border-gray-100 hover:bg-white transition-all shadow-sm active:scale-[0.98]"
          >
            <div className={`w-16 h-16 ${item.color} rounded-3xl flex items-center justify-center text-white shadow-lg`}>
              {item.icon}
            </div>
            <div className="text-left">
              <h3 className="font-black italic text-[#003087] uppercase text-sm tracking-tight">
                {item.title}
              </h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase italic mt-1">
                {item.desc}
              </p>
            </div>
            <div className="ml-auto text-gray-200">
              <ChevronRight size={24} />
            </div>
          </button>
        ))}
      </div>

      {/* RODAPÉ DE SEGURANÇA */}
      <footer className="mt-8 py-6 border-t border-gray-100 text-center">
        <p className="text-[9px] font-black text-gray-300 uppercase tracking-[0.3em]">
          Força Dedetizadora · Unidade Operacional
        </p>
      </footer>
    </div>
  );
};

export default HomeTecnico;
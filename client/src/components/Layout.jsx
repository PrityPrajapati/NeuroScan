import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, UploadCloud, BarChart3, Activity, Bell, Search, ChevronRight } from 'lucide-react';

const Layout = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Overview Dashboard', icon: LayoutDashboard },
    { path: '/patients', label: 'Patient Directory', icon: Users },
    { path: '/upload', label: 'Scan Portal', icon: UploadCloud },
    { path: '/reports', label: 'Visual Reports', icon: BarChart3 },
  ];

  return (
    <div className="flex h-screen bg-[#f3f7fa] font-sans antialiased text-slate-800">
      {/* Sidebar */}
      <aside className="w-68 bg-gradient-to-b from-[#0b1329] to-[#122244] text-white flex flex-col relative z-20 shadow-2xl shadow-slate-900/40">
        {/* Glow Element */}
        <div className="absolute top-0 left-0 w-full h-80 bg-blue-500/10 blur-3xl pointer-events-none rounded-full -translate-y-24"></div>

        {/* Brand Header */}
        <div className="h-20 flex items-center px-6 border-b border-white/5 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30 mr-3">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-200">
              NeuroScan
            </h1>
            <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">Brain Imaging Cloud</p>
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 px-4 py-8 space-y-1.5 relative z-10">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-300 group ${
                  isActive 
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold shadow-lg shadow-blue-500/20 scale-[1.02]' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center">
                  <Icon className={`w-5 h-5 mr-3 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-cyan-400'}`} />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
                {isActive && <ChevronRight className="w-4 h-4 text-white/70" />}
              </Link>
            );
          })}
        </nav>
        
        {/* User Card */}
        <div className="p-4 m-4 bg-white/5 border border-white/5 rounded-2xl relative z-10 backdrop-blur-sm">
          <div className="flex items-center">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white font-extrabold shadow-md border border-white/20">
                SJ
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#122244]"></span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-bold text-slate-100">Dr. Sarah Jenkins</p>
              <p className="text-[11px] text-slate-400 font-medium">Chief Neurologist</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Glass Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-100/80 flex items-center justify-between px-8 z-10 sticky top-0">
          <div className="flex items-center space-x-2">
            <span className="h-6 w-1 rounded-full bg-blue-600"></span>
            <h2 className="text-lg font-black text-slate-800 tracking-tight capitalize">
              {location.pathname === '/' ? 'System Overview' : location.pathname.substring(1).replace('-', ' ')}
            </h2>
          </div>
          
          <div className="flex items-center space-x-6">
            {/* Search Bar */}
            <div className="relative hidden md:block w-64">
              <input 
                type="text" 
                placeholder="Search scans, patients..."
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all duration-300"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>

            {/* Notification Bell */}
            <button className="p-2.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all relative border border-slate-100">
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse"></span>
              <Bell className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Content Container */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;

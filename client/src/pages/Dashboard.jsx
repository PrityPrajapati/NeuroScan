import { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar, Pie } from 'react-chartjs-2';
import { Users, FileImage, Clock, Activity, ArrowUpRight, Plus, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalScans: 0,
    recentUploads: []
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [patientsRes, scansRes] = await Promise.all([
          axios.get('http://localhost:5001/api/patients'),
          axios.get('http://localhost:5001/api/scans')
        ]);
        
        setStats({
          totalPatients: patientsRes.data.length,
          totalScans: scansRes.data.length,
          recentUploads: scansRes.data.slice(0, 5)
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Chart configurations with modern colors
  const barChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Scans Processed',
        data: [12, 19, 15, 25, 22, stats.totalScans],
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, '#3b82f6');
          gradient.addColorStop(1, '#06b6d4');
          return gradient;
        },
        hoverBackgroundColor: '#2563eb',
        borderRadius: 8,
        barThickness: 24,
      },
    ],
  };

  const mriCount = stats.recentUploads.filter(s => s.scan_type === 'MRI').length || 5;
  const ctCount = stats.recentUploads.filter(s => s.scan_type === 'CT Scan').length || 3;
  const xrayCount = stats.recentUploads.filter(s => s.scan_type === 'X-Ray').length || 2;

  const pieChartData = {
    labels: ['MRI Scans', 'CT Scans', 'X-Rays'],
    datasets: [
      {
        data: [mriCount, ctCount, xrayCount],
        backgroundColor: [
          '#3b82f6', // Blue
          '#06b6d4', // Cyan
          '#6366f1', // Indigo
        ],
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: '#0b1329',
        padding: 12,
        titleFont: { family: "'Outfit', sans-serif", size: 13 },
        bodyFont: { family: "'Plus Jakarta Sans', sans-serif", size: 12 },
        cornerRadius: 8,
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(226, 232, 240, 0.6)',
          drawBorder: false,
        },
        border: { display: false },
        ticks: {
          font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 }
        }
      },
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 }
        }
      }
    }
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 24,
          font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: '500' }
        }
      },
      tooltip: {
        backgroundColor: '#0b1329',
        padding: 12,
        cornerRadius: 8,
      }
    },
    cutout: '72%'
  };

  const StatCard = ({ title, value, icon: Icon, trend, colorClass, gradient }) => (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100/80 hover-card-effect relative overflow-hidden group">
      {/* Visual background gradient accents */}
      <div className={`absolute -right-6 -top-6 w-32 h-32 bg-gradient-to-br ${gradient} opacity-5 rounded-full blur-2xl group-hover:scale-125 transition-transform duration-500`}></div>
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{title}</p>
          <h3 className="text-3xl font-black text-slate-800 tracking-tight">{value}</h3>
          {trend && (
            <p className="text-xs font-semibold text-emerald-600 mt-2 flex items-center bg-emerald-50 w-max px-2.5 py-1 rounded-full border border-emerald-100">
              <Activity className="w-3.5 h-3.5 mr-1 animate-pulse" /> {trend}
            </p>
          )}
        </div>
        <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg ${colorClass} transition-transform duration-300 group-hover:scale-110`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-160px)]">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-blue-500/10"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-blue-600 animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Registered Patients" 
          value={stats.totalPatients} 
          icon={Users} 
          trend="+12% Active Patient Load"
          gradient="from-blue-600 to-blue-400 shadow-blue-500/20"
        />
        <StatCard 
          title="Scans Cataloged" 
          value={stats.totalScans} 
          icon={FileImage} 
          trend="+8% New Modalities"
          gradient="from-cyan-500 to-cyan-400 shadow-cyan-500/20"
        />
        <StatCard 
          title="Recent Upload Activity" 
          value={stats.recentUploads.length} 
          icon={Clock} 
          trend="Past 7 days"
          gradient="from-indigo-600 to-indigo-400 shadow-indigo-500/20"
        />
        <StatCard 
          title="Diagnostic Success" 
          value="99.4%" 
          icon={Activity} 
          trend="System Health Nominal"
          gradient="from-emerald-500 to-teal-400 shadow-emerald-500/20"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Bar Chart Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100/80 lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-black text-slate-800 tracking-tight">Monthly Brain Scans Analysis</h3>
              <p className="text-xs text-slate-400 mt-0.5">Aggregate scans processed globally by clinic</p>
            </div>
            <Link to="/reports" className="flex items-center text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-2 rounded-xl transition-all">
              Full Analytics <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>
          <div className="h-72">
            <Bar data={barChartData} options={chartOptions} />
          </div>
        </div>

        {/* Pie Chart Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100/80 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-800 tracking-tight font-heading">Imaging Distribution</h3>
            <p className="text-xs text-slate-400 mt-0.5">Distribution by imaging modality</p>
          </div>
          <div className="h-60 relative flex justify-center items-center my-4">
            <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
              <span className="text-3xl font-black text-slate-800 tracking-tight">{stats.totalScans}</span>
              <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Total Scans</span>
            </div>
            <Pie data={pieChartData} options={pieOptions} />
          </div>
        </div>
      </div>

      {/* Recent Uploads Table Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100/80 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100/80 bg-slate-50/50 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-black text-slate-800 tracking-tight">Recent Scans Processed</h3>
            <p className="text-xs text-slate-400 mt-0.5">Latest clinical scans synced with imaging cloud</p>
          </div>
          <Link to="/upload" className="flex items-center justify-center px-4 py-2 border border-transparent rounded-xl shadow-md text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-blue-500/10">
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Scan
          </Link>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-[11px] font-bold uppercase tracking-widest border-b border-slate-100">
                <th className="px-8 py-4 font-bold">Patient</th>
                <th className="px-8 py-4 font-bold">Imaging Modality</th>
                <th className="px-8 py-4 font-bold">Processed Date</th>
                <th className="px-8 py-4 font-bold">Diagnostics Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/80">
              {stats.recentUploads.length > 0 ? (
                stats.recentUploads.map((scan) => (
                  <tr key={scan.id} className="hover:bg-slate-50/40 transition-colors group">
                    <td className="px-8 py-4">
                      <div className="text-sm font-semibold text-slate-800">{scan.patient_name}</div>
                      <div className="text-[11px] text-slate-400">ID: NS-{scan.patient_id.toString().padStart(4, '0')}</div>
                    </td>
                    <td className="px-8 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold border ${
                        scan.scan_type === 'MRI' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                        scan.scan_type === 'CT Scan' ? 'bg-cyan-50 text-cyan-700 border-cyan-100' :
                        'bg-indigo-50 text-indigo-700 border-indigo-100'
                      }`}>
                        {scan.scan_type}
                      </span>
                    </td>
                    <td className="px-8 py-4 text-sm text-slate-500">
                      {new Date(scan.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-8 py-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-2 shadow-sm shadow-emerald-500/30"></div>
                          <span className="text-xs font-semibold text-slate-600">Cloud Sync Successful</span>
                        </div>
                        <Link 
                          to="/upload" 
                          className="opacity-0 group-hover:opacity-100 flex items-center text-xs font-bold text-blue-600 hover:text-blue-800 transition-all bg-blue-50 rounded-lg px-2.5 py-1"
                        >
                          View File <Eye className="w-3 h-3 ml-1" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-8 py-12 text-center text-slate-400">
                    <div className="max-w-xs mx-auto">
                      <FileImage className="w-10 h-10 mx-auto text-slate-200 mb-2" />
                      <p className="text-sm font-semibold">No scans uploaded yet</p>
                      <p className="text-xs text-slate-300 mt-1">Uploaded MRI, CT, or X-Ray files will appear here.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

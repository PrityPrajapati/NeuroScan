import { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar, Line } from 'react-chartjs-2';
import { Download, Calendar, Filter, Activity, FileSpreadsheet, TrendingUp } from 'lucide-react';

const Reports = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalScans: 0,
    recentUploads: []
  });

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
          recentUploads: scansRes.data.slice(0, 10)
        });
      } catch (error) {
        console.error('Error fetching report data:', error);
      }
    };
    fetchDashboardData();
  }, []);

  const mriCount = stats.recentUploads.filter(s => s.scan_type === 'MRI').length || 10;
  const ctCount = stats.recentUploads.filter(s => s.scan_type === 'CT Scan').length || 5;
  const xrayCount = stats.recentUploads.filter(s => s.scan_type === 'X-Ray').length || 8;

  const barChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'MRI Scans',
        data: [5, 9, 6, 12, 10, mriCount],
        backgroundColor: '#3b82f6',
        borderRadius: 6,
      },
      {
        label: 'CT Scans',
        data: [3, 5, 4, 8, 6, ctCount],
        backgroundColor: '#06b6d4',
        borderRadius: 6,
      },
      {
        label: 'X-Rays',
        data: [8, 12, 10, 15, 14, xrayCount],
        backgroundColor: '#6366f1',
        borderRadius: 6,
      }
    ],
  };

  const lineChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'New Patient Registrations',
        data: [15, 22, 18, 30, 25, stats.totalPatients],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
        fill: true,
        tension: 0.4,
        borderWidth: 3,
        pointBackgroundColor: '#10b981',
      }
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: '500' }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(226, 232, 240, 0.6)', drawBorder: false },
        border: { display: false },
        ticks: { font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 } }
      },
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 } }
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-3xl shadow-sm border border-slate-100/80">
        <div className="flex items-center space-x-4 w-full sm:w-auto">
          <div className="flex items-center bg-slate-50 border border-slate-200/80 px-3.5 py-2 rounded-xl">
            <Calendar className="w-4 h-4 text-slate-400 mr-2" />
            <select className="bg-transparent text-sm font-semibold text-slate-600 outline-none cursor-pointer">
              <option>Last 6 Months</option>
              <option>This Year</option>
              <option>All Time</option>
            </select>
          </div>
          <button className="flex items-center text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors bg-slate-50 border border-slate-200/80 px-3.5 py-2 rounded-xl">
            <Filter className="w-4 h-4 mr-2 text-slate-400" /> Filters
          </button>
        </div>
        <button className="flex items-center justify-center px-5 py-2.5 border border-slate-200 shadow-md text-sm font-bold rounded-xl text-slate-700 bg-white hover:bg-slate-50 transition-all hover:scale-[1.02] shadow-slate-100">
          <Download className="w-4 h-4 mr-2 text-slate-500" />
          Export Clinical Summary (PDF)
        </button>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100/80 flex flex-col justify-between hover-card-effect">
          <div>
            <h3 className="text-lg font-black text-slate-800 tracking-tight">Scan Volume by Modality</h3>
            <p className="text-xs text-slate-400 mt-0.5">Comparative diagnostic load analysis</p>
          </div>
          <div className="h-80 mt-6">
            <Bar data={barChartData} options={chartOptions} />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100/80 flex flex-col justify-between hover-card-effect">
          <div>
            <h3 className="text-lg font-black text-slate-800 tracking-tight flex items-center">
              Patient Acquisition Trends
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Growth velocity of active clinical accounts</p>
          </div>
          <div className="h-80 mt-6">
            <Line data={lineChartData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Executive Summary Card */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100/80 hover-card-effect">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-800 tracking-tight">Executive System Statistics</h3>
            <p className="text-xs text-slate-400">Condensed performance indices for Dr. Jenkins</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50/20 border border-blue-100/60 shadow-sm relative overflow-hidden group">
            <div className="absolute right-4 bottom-4 text-blue-200/50 group-hover:scale-110 transition-transform"><Activity className="w-12 h-12" /></div>
            <p className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-1">Total System Scans</p>
            <p className="text-3xl font-black text-blue-900 tracking-tight">{stats.totalScans}</p>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50/20 border border-emerald-100/60 shadow-sm relative overflow-hidden group">
            <div className="absolute right-4 bottom-4 text-emerald-200/50 group-hover:scale-110 transition-transform"><FileSpreadsheet className="w-12 h-12" /></div>
            <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-1">Registered Patients</p>
            <p className="text-3xl font-black text-emerald-900 tracking-tight">{stats.totalPatients}</p>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-50 to-fuchsia-50/20 border border-purple-100/60 shadow-sm relative overflow-hidden group">
            <div className="absolute right-4 bottom-4 text-purple-200/50 group-hover:scale-110 transition-transform"><TrendingUp className="w-12 h-12" /></div>
            <p className="text-xs font-bold text-purple-500 uppercase tracking-widest mb-1">Avg Scans / Patient</p>
            <p className="text-3xl font-black text-purple-900 tracking-tight">
              {stats.totalPatients ? (stats.totalScans / stats.totalPatients).toFixed(1) : 0}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;

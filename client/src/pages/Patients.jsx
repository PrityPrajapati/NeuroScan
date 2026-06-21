import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Plus, Edit2, Trash2, X, User, ShieldAlert, Phone, Calendar, ClipboardList } from 'lucide-react';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    age: '',
    gender: 'Male',
    disease: '',
    phone: ''
  });

  const fetchPatients = async () => {
    try {
      const res = await axios.get('http://localhost:5001/api/patients');
      setPatients(res.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.id) {
        await axios.put(`http://localhost:5001/api/patients/${formData.id}`, formData);
      } else {
        await axios.post('http://localhost:5001/api/patients', formData);
      }
      setIsModalOpen(false);
      resetForm();
      fetchPatients();
    } catch (error) {
      console.error('Error saving patient:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this patient record?')) {
      try {
        await axios.delete(`http://localhost:5001/api/patients/${id}`);
        fetchPatients();
      } catch (error) {
        console.error('Error deleting patient:', error);
      }
    }
  };

  const openEditModal = (patient) => {
    setFormData(patient);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({ id: null, name: '', age: '', gender: 'Male', disease: '', phone: '' });
  };

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.disease && p.disease.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (p.phone && p.phone.includes(searchTerm))
  );

  return (
    <div className="space-y-8">
      {/* Search and Action Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-3xl border border-slate-100/80 shadow-sm">
        <div className="relative flex-1 w-full max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4.5 w-4.5 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white text-sm transition-all duration-300"
            placeholder="Search directory by name, diagnosis, phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="flex items-center justify-center px-5 py-2.5 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-blue-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Patient Record
        </button>
      </div>

      {/* Directory Table Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100/80 overflow-hidden hover-card-effect">
        {loading ? (
          <div className="p-12 flex justify-center">
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 rounded-full border-4 border-blue-500/10"></div>
              <div className="absolute inset-0 rounded-full border-4 border-t-blue-600 animate-spin"></div>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200/80">
              <thead className="bg-slate-50/50">
                <tr className="text-slate-400 text-[11px] font-bold uppercase tracking-widest">
                  <th scope="col" className="px-8 py-4 text-left font-bold">Patient Details</th>
                  <th scope="col" className="px-8 py-4 text-left font-bold">Demographics</th>
                  <th scope="col" className="px-8 py-4 text-left font-bold">Clinical Diagnosis</th>
                  <th scope="col" className="px-8 py-4 text-left font-bold">Contact Number</th>
                  <th scope="col" className="px-8 py-4 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100/80">
                {filteredPatients.length > 0 ? (
                  filteredPatients.map((patient) => (
                    <tr key={patient.id} className="hover:bg-slate-50/40 transition-colors group">
                      <td className="px-8 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 flex-shrink-0 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm shadow-sm">
                            {patient.name.charAt(0)}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-bold text-slate-800">{patient.name}</div>
                            <div className="text-[10px] text-slate-400 font-medium">ID: NS-{patient.id.toString().padStart(4, '0')}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-slate-700">{patient.age} yrs</div>
                        <div className="text-xs text-slate-400 font-medium">{patient.gender}</div>
                      </td>
                      <td className="px-8 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-purple-50 text-purple-700 border border-purple-100">
                          {patient.disease || 'Pending Diagnostics'}
                        </span>
                      </td>
                      <td className="px-8 py-4 whitespace-nowrap text-sm text-slate-500 font-medium">
                        {patient.phone || <span className="italic text-slate-300 text-xs">Not recorded</span>}
                      </td>
                      <td className="px-8 py-4 whitespace-nowrap text-right text-sm font-semibold">
                        <button 
                          onClick={() => openEditModal(patient)}
                          className="text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-colors mr-1 cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(patient.id)}
                          className="text-rose-500 hover:text-rose-700 p-2 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-8 py-16 text-center">
                      <div className="max-w-xs mx-auto">
                        <User className="mx-auto h-12 w-12 text-slate-200 mb-3" />
                        <h3 className="text-base font-bold text-slate-800">No Patient Records found</h3>
                        <p className="mt-1 text-xs text-slate-400">Try adjusting your filters or record a new patient profile.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" aria-hidden="true" onClick={() => setIsModalOpen(false)}></div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            
            {/* Modal Body */}
            <div className="relative z-10 inline-block align-bottom bg-white rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full">
              <div className="bg-white px-6 pt-6 pb-6 border-b border-slate-100">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center space-x-2.5">
                    <div className="p-2 bg-blue-50 rounded-xl text-blue-600">
                      <ClipboardList className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-black text-slate-800 tracking-tight" id="modal-title">
                      {formData.id ? 'Edit Patient Profile' : 'Register New Patient'}
                    </h3>
                  </div>
                  <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-500 transition-colors rounded-full p-1.5 hover:bg-slate-100 cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Full Patient Name *</label>
                    <input 
                      type="text" 
                      name="name" 
                      required 
                      value={formData.name} 
                      onChange={handleInputChange} 
                      className="w-full px-4 py-3 border border-slate-200 bg-slate-50 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white text-sm transition-all" 
                      placeholder="e.g., Ayush Gupta" 
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Age</label>
                      <input 
                        type="number" 
                        name="age" 
                        value={formData.age} 
                        onChange={handleInputChange} 
                        className="w-full px-4 py-3 border border-slate-200 bg-slate-50 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white text-sm transition-all" 
                        placeholder="e.g., 25" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Gender</label>
                      <select 
                        name="gender" 
                        value={formData.gender} 
                        onChange={handleInputChange} 
                        className="w-full px-4 py-3 border border-slate-200 bg-slate-50 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white text-sm transition-all cursor-pointer"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Diagnosis / Pathology</label>
                    <input 
                      type="text" 
                      name="disease" 
                      value={formData.disease} 
                      onChange={handleInputChange} 
                      className="w-full px-4 py-3 border border-slate-200 bg-slate-50 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white text-sm transition-all" 
                      placeholder="e.g., Tension Headache, Migraine" 
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Contact Number</label>
                    <input 
                      type="text" 
                      name="phone" 
                      value={formData.phone} 
                      onChange={handleInputChange} 
                      className="w-full px-4 py-3 border border-slate-200 bg-slate-50 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white text-sm transition-all" 
                      placeholder="e.g., 555-555-5555" 
                    />
                  </div>
                  
                  <div className="mt-6 pt-5 border-t border-slate-100 flex justify-end space-x-3">
                    <button 
                      type="button" 
                      onClick={() => setIsModalOpen(false)} 
                      className="px-5 py-2.5 border border-slate-200 shadow-sm text-sm font-bold rounded-xl text-slate-600 bg-white hover:bg-slate-50 focus:outline-none cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="px-5 py-2.5 border border-transparent shadow-md text-sm font-bold rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none cursor-pointer"
                    >
                      {formData.id ? 'Save Profile' : 'Register Patient'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Patients;

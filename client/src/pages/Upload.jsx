import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { UploadCloud, File, X, CheckCircle, AlertCircle, Search, FileText, ExternalLink } from 'lucide-react';

const Upload = () => {
  const [patients, setPatients] = useState([]);
  const [scans, setScans] = useState([]);
  const [formData, setFormData] = useState({
    patient_id: '',
    scan_type: 'MRI',
    description: ''
  });
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isUploading, setIsUploading] = useState(false);
  const [scanSearch, setScanSearch] = useState('');
  const inputRef = useRef(null);

  const fetchPatients = async () => {
    try {
      const res = await axios.get('http://localhost:5001/api/patients');
      setPatients(res.data);
      if (res.data.length > 0 && !formData.patient_id) {
        setFormData(prev => ({ ...prev, patient_id: res.data[0].id }));
      }
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const fetchScans = async () => {
    try {
      const res = await axios.get('http://localhost:5001/api/scans');
      setScans(res.data);
    } catch (error) {
      console.error('Error fetching scans:', error);
    }
  };

  useEffect(() => {
    fetchPatients();
    fetchScans();
  }, []);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    inputRef.current.click();
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setStatus({ type: 'error', message: 'Please select a file to upload.' });
      return;
    }
    if (!formData.patient_id) {
      setStatus({ type: 'error', message: 'Please select a patient.' });
      return;
    }

    setIsUploading(true);
    setStatus({ type: '', message: '' });

    const uploadData = new FormData();
    uploadData.append('file', file);
    uploadData.append('patient_id', formData.patient_id);
    uploadData.append('scan_type', formData.scan_type);
    uploadData.append('description', formData.description);

    try {
      await axios.post('http://localhost:5001/api/upload', uploadData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setStatus({ type: 'success', message: 'Medical scan uploaded successfully.' });
      setFile(null);
      setFormData(prev => ({ ...prev, description: '' }));
      fetchScans(); // Refresh table scans list
    } catch (error) {
      console.error('Upload error:', error);
      setStatus({ type: 'error', message: 'Failed to upload the scan. Please try again.' });
    } finally {
      setIsUploading(false);
    }
  };

  const filteredScans = scans.filter(scan => 
    scan.patient_name.toLowerCase().includes(scanSearch.toLowerCase()) ||
    scan.scan_type.toLowerCase().includes(scanSearch.toLowerCase()) ||
    (scan.description && scan.description.toLowerCase().includes(scanSearch.toLowerCase()))
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Upload Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-xl font-bold text-slate-800">Upload Medical Scan</h2>
          <p className="text-sm text-slate-500 mt-1">Upload MRI, CT Scans, or X-Rays for patient records.</p>
        </div>

        <div className="p-8">
          {status.message && (
            <div className={`mb-6 p-4 rounded-xl flex items-start ${status.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
              {status.type === 'success' ? <CheckCircle className="w-5 h-5 mr-3 mt-0.5 text-emerald-500" /> : <AlertCircle className="w-5 h-5 mr-3 mt-0.5 text-red-500" />}
              <div>
                <h4 className="text-sm font-bold">{status.type === 'success' ? 'Success' : 'Error'}</h4>
                <p className="text-sm mt-1">{status.message}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Patient Record *</label>
                <select 
                  name="patient_id" 
                  value={formData.patient_id} 
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-colors"
                >
                  <option value="" disabled>Select a patient</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (ID: NS-{p.id.toString().padStart(4, '0')})</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Scan Type *</label>
                <select 
                  name="scan_type" 
                  value={formData.scan_type} 
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-colors"
                >
                  <option value="MRI">MRI Scan</option>
                  <option value="CT Scan">CT Scan</option>
                  <option value="X-Ray">X-Ray</option>
                  <option value="PET Scan">PET Scan</option>
                  <option value="Ultrasound">Ultrasound</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Clinical Description / Notes</label>
              <textarea 
                name="description" 
                value={formData.description} 
                onChange={handleInputChange}
                rows="3" 
                placeholder="Enter any relevant clinical findings or description of the scan..."
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-colors resize-none"
              ></textarea>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Scan File *</label>
              
              {!file ? (
                <div 
                  className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50'}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={onButtonClick}
                >
                  <input 
                    ref={inputRef}
                    type="file" 
                    className="hidden" 
                    onChange={handleChange}
                    accept="image/*,.pdf,.dcm"
                  />
                  <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4 text-blue-600">
                    <UploadCloud className="w-8 h-8" />
                  </div>
                  <p className="text-slate-700 font-medium text-lg">Click or drag file to this area to upload</p>
                  <p className="text-slate-500 text-sm mt-2">Support for DICOM, JPEG, PNG, or PDF formats. Max size 50MB.</p>
                </div>
              ) : (
                <div className="border border-slate-200 rounded-2xl p-6 flex items-center justify-between bg-slate-50">
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 mr-4">
                      <File className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{file.name}</p>
                      <p className="text-xs text-slate-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => setFile(null)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-slate-100">
              <button 
                type="submit" 
                disabled={isUploading || !file}
                className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all flex justify-center items-center ${isUploading || !file ? 'bg-slate-300 cursor-not-allowed shadow-none' : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 hover:shadow-blue-500/25'}`}
              >
                {isUploading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Uploading Scan...
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-5 h-5 mr-2" />
                    Upload Scan to Secure Cloud
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Scans Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Scan Directory</h2>
            <p className="text-sm text-slate-500 mt-1">Directory of all uploaded brain imaging scans</p>
          </div>
          <div className="relative w-full sm:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              value={scanSearch}
              onChange={(e) => setScanSearch(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-shadow"
              placeholder="Search by patient, scan type..."
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Patient Name</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Scan Modality</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">File Metadata</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Upload Date</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</th>
                <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {filteredScans.length > 0 ? (
                filteredScans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-slate-900">{scan.patient_name}</div>
                      <div className="text-xs text-slate-400">ID: NS-{scan.patient_id.toString().padStart(4, '0')}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-md border ${
                        scan.scan_type === 'MRI' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                        scan.scan_type === 'CT Scan' ? 'bg-cyan-50 text-cyan-700 border-cyan-100' :
                        'bg-indigo-50 text-indigo-700 border-indigo-100'
                      }`}>
                        {scan.scan_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-slate-700">
                        <FileText className="w-4 h-4 mr-2 text-slate-400 group-hover:text-blue-500 transition-colors" />
                        <span className="truncate max-w-[150px] font-mono text-xs" title={scan.filename}>{scan.filename}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {new Date(scan.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 max-w-[200px] truncate" title={scan.description}>
                      {scan.description || <span className="italic text-slate-300">No clinical notes</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a 
                        href={`http://localhost:5001/uploads/${scan.filename}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="inline-flex items-center text-blue-600 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg text-xs transition-colors"
                      >
                        View File <ExternalLink className="w-3 h-3 ml-1.5" />
                      </a>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <FileText className="mx-auto h-12 w-12 text-slate-300 mb-3" />
                    <h3 className="text-lg font-medium text-slate-900">No medical scans found</h3>
                    <p className="mt-1 text-sm text-slate-500">Try adjusting your filters or upload a new scan file.</p>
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

export default Upload;

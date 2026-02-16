
import React, { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileUp, AlertCircle, Upload, Sparkles, BarChart3, CheckCircle2 } from 'lucide-react';
import { DatasetRow } from '../types';

// Using simple HTML file input for compatibility as requested.
interface UploadPageProps {
  onUpload: (data: DatasetRow[], filename: string) => void;
}

const UploadPage: React.FC<UploadPageProps> = ({ onUpload }) => {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!['csv', 'xlsx', 'xls'].includes(extension || '')) {
      setError("Please upload a CSV or Excel file.");
      return;
    }

    setIsParsing(true);
    setError(null);

    try {
      if (extension === 'csv') {
        const text = await file.text();
        // Dynamic import for PapaParse to keep entry lean
        const Papa = await import('papaparse');
        Papa.parse(text, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          complete: (results) => {
            onUpload(results.data as DatasetRow[], file.name);
            navigate('/dashboard');
          },
          error: (err) => {
            setError("Failed to parse CSV: " + err.message);
            setIsParsing(false);
          }
        });
      } else {
        const reader = new FileReader();
        const XLSX = await import('xlsx');
        reader.onload = (event) => {
          const bstr = event.target?.result;
          const workbook = XLSX.read(bstr, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const data = XLSX.utils.sheet_to_json(worksheet) as DatasetRow[];
          onUpload(data, file.name);
          navigate('/dashboard');
        };
        reader.readAsBinaryString(file);
      }
    } catch (err: any) {
      setError("Processing error: " + err.message);
      setIsParsing(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
            Clean & Analyze Your Data in Seconds
          </h2>
          <p className="text-lg text-slate-600">
            Upload your CSV or Excel files. We'll handle the missing values, outliers, and provide AI insights automatically.
          </p>
        </div>

        <div className="bg-white border-2 border-dashed border-slate-300 rounded-3xl p-12 text-center transition-all hover:border-indigo-400 group relative">
          <input 
            type="file" 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleFileChange}
            accept=".csv, .xlsx, .xls"
          />
          
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              {isParsing ? (
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
              ) : (
                <FileUp size={40} className="text-indigo-600" />
              )}
            </div>
            
            <h3 className="text-xl font-semibold text-slate-800 mb-2">
              {isParsing ? 'Parsing Dataset...' : 'Choose a file or drag it here'}
            </h3>
            <p className="text-slate-500 mb-8">
              Supports CSV, XLSX up to 50MB
            </p>

            {!isParsing && (
              <button className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center gap-2">
                <Upload size={18} />
                Browse Files
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-6 flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-xl border border-red-100 animate-in fade-in slide-in-from-top-2">
            <AlertCircle size={20} />
            <p className="font-medium">{error}</p>
          </div>
        )}

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <FeatureCard 
            icon={<Sparkles className="text-amber-500" />}
            title="Auto Cleaning"
            desc="Handles missing values & duplicates instantly."
          />
          <FeatureCard 
            icon={<BarChart3 className="text-blue-500" />}
            title="Rich Stats"
            desc="Instant histograms, bars & correlation maps."
          />
          <FeatureCard 
            icon={<CheckCircle2 className="text-green-500" />}
            title="AI Insights"
            desc="Gemini-powered deep data analysis."
          />
        </div>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
    <div className="mb-4">{icon}</div>
    <h4 className="font-bold text-slate-800 mb-1">{title}</h4>
    <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
  </div>
);

export default UploadPage;

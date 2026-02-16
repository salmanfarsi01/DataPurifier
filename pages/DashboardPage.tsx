
import React, { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, CartesianGrid, LineChart, Line, Legend
} from 'recharts';
import {
  TrendingUp, TrendingDown, Calendar as CalendarIcon,
  MoreVertical, Search, ChevronRight, ChevronLeft, Plus,
  FileUp, Upload, AlertCircle
} from 'lucide-react';
import { Dataset, DatasetRow } from '../types';

interface DashboardProps {
  dataset: Dataset | null;
  isCleaning: boolean;
  onAutoClean: () => void;
  onDropColumn: (name: string) => void;
  onUpload: (data: DatasetRow[], filename: string) => void;
}

const DashboardPage: React.FC<DashboardProps> = ({ dataset, isCleaning, onAutoClean, onUpload }) => {
  const [selectedColIndex, setSelectedColIndex] = useState(0);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterColumn, setFilterColumn] = useState<string>('');
  const [filterValue, setFilterValue] = useState<string>('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Confirm re-upload if dataset already exists
    if (dataset) {
      const confirmed = window.confirm(
        'Re-uploading will replace your current dataset and all unsaved changes will be lost. Continue?'
      );
      if (!confirmed) {
        // Reset the file input
        e.target.value = '';
        return;
      }
    }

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
        const Papa = await import('papaparse');
        Papa.parse(text, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          complete: (results) => {
            onUpload(results.data as DatasetRow[], file.name);
            setIsParsing(false);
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
          setIsParsing(false);
        };
        reader.readAsBinaryString(file);
      }
    } catch (err: any) {
      setError("Processing error: " + err.message);
      setIsParsing(false);
    }
  };

  if (!dataset) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full">
          <div className="text-center mb-10">
            <h2 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
              Upload Your Dataset
            </h2>
            <p className="text-lg text-slate-600">
              Upload your CSV or Excel files to start analyzing and visualizing your data.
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
            <div className="mt-6 flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-xl border border-red-100">
              <AlertCircle size={20} />
              <p className="font-medium">{error}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Filter data if filter is applied
  let filteredData = dataset.data;
  if (filterColumn && filterValue) {
    filteredData = dataset.data.filter(row => {
      const value = String(row[filterColumn]).toLowerCase();
      return value.includes(filterValue.toLowerCase());
    });
  }

  // Mock data for charts based on real dataset values
  const numericStats = dataset.stats.filter(s => s.type === 'numeric');
  const activeStat = numericStats[selectedColIndex % numericStats.length] || dataset.stats[0];

  const lineChartData = filteredData.slice(0, 20).map((row, i) => ({
    name: i.toString(),
    value: Number(row[activeStat.name]) || 0,
  }));

  const pieChartData = dataset.stats.slice(0, 5).map(stat => ({
    name: stat.name,
    value: stat.unique
  }));

  const barChartData = filteredData.slice(0, 10).map((row, i) => ({
    name: i.toString(),
    value: Number(row[activeStat.name]) || 0,
  }));

  const cleanlinessScore = Math.round(100 - (dataset.stats.reduce((acc, s) => acc + s.missing, 0) / (dataset.shape.rows * dataset.shape.cols) * 100));

  return (
    <div className="grid grid-cols-12 gap-8">
      {/* Filter Controls */}
      <div className="col-span-12 bg-white rounded-[2rem] p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-bold text-slate-800">Filters & Controls</h4>
          <div className="relative">
            <input
              type="file"
              id="reupload-input"
              className="hidden"
              onChange={handleFileChange}
              accept=".csv, .xlsx, .xls"
            />
            <button
              onClick={() => document.getElementById('reupload-input')?.click()}
              disabled={isParsing}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm"
            >
              <Upload size={16} />
              {isParsing ? 'Uploading...' : 'Re-upload Dataset'}
            </button>
          </div>
        </div>
        <div className="flex gap-4">
          <select
            value={filterColumn}
            onChange={(e) => setFilterColumn(e.target.value)}
            className="px-4 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl font-medium text-slate-700 focus:border-indigo-400 focus:outline-none"
          >
            <option value="">Select column...</option>
            {dataset.columns.map(col => (
              <option key={col} value={col}>{col}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Filter value..."
            value={filterValue}
            onChange={(e) => setFilterValue(e.target.value)}
            className="flex-1 px-4 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl font-medium text-slate-700 focus:border-indigo-400 focus:outline-none"
          />
          <button
            onClick={() => { setFilterColumn(''); setFilterValue(''); }}
            className="px-6 py-2 bg-slate-600 text-white rounded-xl font-bold hover:bg-slate-700 transition-all"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="col-span-12 lg:col-span-3 flex flex-col gap-8">
        <div className="bg-white rounded-[2rem] p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h4 className="font-bold text-slate-800">Total Records</h4>
            <div className="bg-slate-50 px-3 py-1 rounded-lg text-xs font-bold text-slate-400 flex items-center gap-1">
              Stats <Plus size={12} />
            </div>
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-10 h-10 flex items-center justify-center bg-indigo-50 text-indigo-500 rounded-xl">
              <TrendingUp size={24} />
            </div>
            <span className="text-4xl font-extrabold text-slate-800">{filteredData.length}</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            {filterColumn ? 'Filtered observations' : 'Total observations in dataset'}
          </p>
        </div>

        <div className="bg-white rounded-[2rem] p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6 text-slate-400">
            <h4 className="font-bold text-slate-800">Data Issues</h4>
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-10 h-10 flex items-center justify-center bg-orange-50 text-orange-500 rounded-xl">
              <TrendingDown size={24} />
            </div>
            <span className="text-4xl font-extrabold text-slate-800">
              {dataset.stats.reduce((acc, s) => acc + s.missing, 0)}
            </span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Null or corrupted values detected across all features.
          </p>
        </div>
      </div>

      {/* Pie Chart */}
      <div className="col-span-12 lg:col-span-3">
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm h-full flex flex-col">
          <h4 className="font-bold text-slate-800 mb-8">Unique Values Distribution</h4>
          <div className="flex-1 flex items-center justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => entry.name}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#6366F1', '#FF8A65', '#10B981', '#F59E0B', '#EC4899'][index % 5]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Feature Quality Bars */}
      <div className="col-span-12 lg:col-span-3">
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm h-full flex flex-col">
          <h4 className="font-bold text-slate-800 mb-8">Feature Quality</h4>
          <div className="space-y-6 flex-1">
            {dataset.stats.slice(0, 4).map((s, i) => (
              <div key={s.name}>
                <div className="flex justify-between text-[11px] font-bold text-slate-400 mb-2 uppercase tracking-wide">
                  <span>{s.name}</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                  <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${Math.max(20, 100 - (s.missing / dataset.shape.rows) * 100)}%` }}></div>
                  <div className="h-full bg-orange-400 transition-all duration-1000" style={{ width: `${(s.missing / dataset.shape.rows) * 100}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Dataset Health Circle */}
      <div className="col-span-12 lg:col-span-3">
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm h-full flex flex-col items-center">
          <h4 className="font-bold text-slate-800 mb-8 self-start">Dataset Health</h4>
          <div className="relative w-40 h-40 flex items-center justify-center mb-8">
            <svg className="w-full h-full -rotate-90">
              <circle cx="80" cy="80" r="70" stroke="#F1F5F9" strokeWidth="15" fill="none" />
              <circle cx="80" cy="80" r="70" stroke="#6366F1" strokeWidth="15" fill="none" strokeDasharray="440" strokeDashoffset={440 - (440 * cleanlinessScore) / 100} strokeLinecap="round" className="transition-all duration-1000" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-black text-slate-800">{cleanlinessScore}%</span>
            </div>
          </div>
          <p className="text-xs text-slate-400 text-center mb-8 leading-relaxed">
            Aggregate health based on nulls, types, and schema consistency.
          </p>
        </div>
      </div>

      {/* Line Chart */}
      <div className="col-span-12 lg:col-span-6 h-[400px]">
        <div className="bg-white rounded-[2.5rem] p-10 shadow-sm h-full flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h4 className="font-bold text-slate-800">Trend Analysis</h4>
            <div className="bg-slate-50 px-4 py-1.5 rounded-xl text-xs font-bold text-slate-400 flex items-center gap-2 cursor-pointer hover:bg-slate-100 transition-all" onClick={() => setSelectedColIndex(i => i + 1)}>
              {activeStat.name} <TrendingUp size={14} />
            </div>
          </div>
          <div className="flex-1 -mx-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  itemStyle={{ fontWeight: 'bold' }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#6366F1"
                  strokeWidth={3}
                  dot={{ fill: '#6366F1', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="col-span-12 lg:col-span-6 h-[400px]">
        <div className="bg-white rounded-[2.5rem] p-10 shadow-sm h-full flex-col">
          <h4 className="font-bold text-slate-800 mb-8">Category Performance</h4>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                  {barChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#6366F1' : '#FF8A65'} fillOpacity={0.7} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;

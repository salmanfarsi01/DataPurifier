
import React, { useState } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Lightbulb, 
  Download, 
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Info
} from 'lucide-react';
import { Dataset, AIInsight } from '../types';

interface ReportProps {
  dataset: Dataset | null;
  aiInsights: AIInsight | null;
  onGenerateAI: () => void;
}

const ReportPage: React.FC<ReportProps> = ({ dataset, aiInsights, onGenerateAI }) => {
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    await onGenerateAI();
    setLoading(false);
  };

  if (!dataset) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
        <p>No dataset found. Please upload a file first.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-50 p-8 overflow-y-auto custom-scrollbar">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-12">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">AI Intelligence</span>
            </div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">Evaluative Data Report</h2>
            <p className="text-slate-500 font-medium">Deep statistical interpretation of strengths and weaknesses</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={handleGenerate}
              disabled={loading}
              className="flex items-center gap-2 bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-bold shadow-xl shadow-slate-200 hover:scale-105 transition-all disabled:opacity-50"
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-white border-t-transparent animate-spin rounded-full"></div>
              ) : aiInsights ? (
                <RotateCcw size={18} />
              ) : (
                <Sparkles size={18} />
              )}
              {loading ? 'Synthesizing...' : aiInsights ? 'Run Fresh Analysis' : 'Generate Full Report'}
            </button>
          </div>
        </div>

        {!aiInsights && !loading && (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-[3rem] p-24 text-center">
            <div className="w-24 h-24 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner">
              <Info size={40} className="text-slate-400" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-800 mb-4">No analysis generated yet</h3>
            <p className="text-slate-500 max-w-lg mx-auto mb-10 leading-relaxed text-lg">
              Our AI engine will scan your dataset for patterns, biases, and data quality issues. Get a clear view of what's working and what needs fixing.
            </p>
            <button 
              onClick={handleGenerate}
              className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black text-lg shadow-2xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
            >
              Start AI Interpretation
            </button>
          </div>
        )}

        {loading && (
          <div className="space-y-8 animate-pulse">
            <div className="h-48 bg-white rounded-[2rem] border border-slate-200"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="h-96 bg-white rounded-[2rem] border border-slate-200"></div>
              <div className="h-96 bg-white rounded-[2rem] border border-slate-200"></div>
            </div>
          </div>
        )}

        {aiInsights && !loading && (
          <div className="space-y-10">
            {/* Overview Card */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm animate-in fade-in slide-in-from-bottom-6 duration-500">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                <CheckCircle2 size={24} className="text-emerald-500" />
                The Executive Summary
              </h3>
              <p className="text-slate-600 leading-relaxed text-xl font-medium">
                {aiInsights.overview}
              </p>
            </div>

            {/* The Good vs The Bad */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              {/* THE GOOD SIDE */}
              <div className="bg-white p-8 rounded-[2.5rem] border border-emerald-100 shadow-sm hover:shadow-emerald-50 transition-shadow animate-in fade-in slide-in-from-left-8 duration-700">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
                    <ThumbsUp size={24} className="text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-slate-900 tracking-tight">The Good Side</h4>
                    <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Strengths & High Quality</p>
                  </div>
                </div>
                <div className="space-y-4">
                  {aiInsights.goodSide.map((item, i) => (
                    <div key={i} className="group p-5 rounded-2xl bg-emerald-50/40 border border-emerald-100/50 hover:bg-emerald-50 transition-all flex gap-4">
                      <div className="mt-1"><CheckCircle2 size={16} className="text-emerald-500" /></div>
                      <p className="text-slate-700 font-medium leading-relaxed">{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* THE BAD SIDE */}
              <div className="bg-white p-8 rounded-[2.5rem] border border-rose-100 shadow-sm hover:shadow-rose-50 transition-shadow animate-in fade-in slide-in-from-right-8 duration-700">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center">
                    <ThumbsDown size={24} className="text-rose-600" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-slate-900 tracking-tight">The Bad Side</h4>
                    <p className="text-xs font-bold text-rose-600 uppercase tracking-widest">Issues & Biases</p>
                  </div>
                </div>
                <div className="space-y-4">
                  {aiInsights.badSide.map((item, i) => (
                    <div key={i} className="group p-5 rounded-2xl bg-rose-50/40 border border-rose-100/50 hover:bg-rose-50 transition-all flex gap-4">
                      <div className="mt-1"><AlertCircle size={16} className="text-rose-500" /></div>
                      <p className="text-slate-700 font-medium leading-relaxed">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Key Insights & Patterns */}
            <div className="bg-indigo-600 p-12 rounded-[3rem] shadow-2xl shadow-indigo-200 animate-in fade-in slide-in-from-bottom-8 duration-1000">
              <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-3">
                <Lightbulb size={28} className="text-amber-300" />
                Statistical Discoveries
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {aiInsights.keyInsights.map((insight, i) => (
                  <div key={i} className="bg-white/10 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 hover:bg-white/20 transition-all">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                      <span className="text-[10px] font-black text-indigo-100 uppercase tracking-widest">Discovery #{i+1}</span>
                    </div>
                    <p className="text-white font-medium leading-relaxed">{insight}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations Section */}
            <div className="bg-slate-900 p-12 rounded-[3rem] animate-in zoom-in-95 duration-700">
               <h3 className="text-2xl font-black text-white mb-10 text-center">Data Science Roadmap</h3>
               <div className="flex flex-col gap-6 max-w-3xl mx-auto">
                 {aiInsights.suggestedSteps.map((step, i) => (
                   <div key={i} className="flex items-center gap-6 group">
                     <div className="w-12 h-12 rounded-full bg-indigo-500 flex items-center justify-center shrink-0 text-white font-black text-xl shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
                       {i + 1}
                     </div>
                     <div className="flex-1 bg-white/5 border border-white/10 p-5 rounded-2xl group-hover:border-white/30 transition-all">
                       <p className="text-slate-300 font-medium">{step}</p>
                     </div>
                   </div>
                 ))}
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportPage;

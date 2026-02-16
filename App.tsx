
import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import {
  Database,
  LayoutDashboard,
  Wrench,
  Settings,
  User,
  LogOut,
  Bell,
  Search,
  MessageSquare,
  Star,
  Save,
  Lightbulb
} from 'lucide-react';
import { Dataset, DatasetRow, AIInsight, SavedWork } from './types';
import { calculateStats } from './utils/dataProcessor';
import { getAIInsights } from './services/geminiService';
import { saveWork } from './services/storageService';

import DashboardPage from './pages/DashboardPage';
import WorkshopPage from './pages/WorkshopPage';
import InsightsPage from './pages/InsightsPage';
import AuthPage from './pages/AuthPage';
import RecentSaves from './components/RecentSaves';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [isCleaning, setIsCleaning] = useState(false);
  const [aiInsights, setAiInsights] = useState<AIInsight | null>(null);

  // History for undo/redo
  const [historyStack, setHistoryStack] = useState<Dataset[]>([]);
  const [currentHistoryIndex, setCurrentHistoryIndex] = useState(-1);

  // Recent saves modal
  const [showRecentSaves, setShowRecentSaves] = useState(false);

  const handleFileUpload = (data: DatasetRow[], filename: string) => {
    const columns = Object.keys(data[0] || {});
    const stats = calculateStats(data, columns);
    const newDataset = {
      filename,
      data,
      columns,
      stats,
      shape: { rows: data.length, cols: columns.length }
    };
    setDataset(newDataset);
    // Initialize history
    setHistoryStack([newDataset]);
    setCurrentHistoryIndex(0);
  };

  const handleDatasetUpdate = (newDataset: Dataset) => {
    // Add to history stack
    const newHistory = historyStack.slice(0, currentHistoryIndex + 1);
    newHistory.push(newDataset);

    // Limit history to 20 operations to prevent memory issues
    if (newHistory.length > 20) {
      newHistory.shift();
    } else {
      setCurrentHistoryIndex(currentHistoryIndex + 1);
    }

    setHistoryStack(newHistory);
    setDataset(newDataset);
  };

  const handleUndo = () => {
    if (currentHistoryIndex > 0) {
      const newIndex = currentHistoryIndex - 1;
      setCurrentHistoryIndex(newIndex);
      setDataset(historyStack[newIndex]);
    }
  };

  const handleRedo = () => {
    if (currentHistoryIndex < historyStack.length - 1) {
      const newIndex = currentHistoryIndex + 1;
      setCurrentHistoryIndex(newIndex);
      setDataset(historyStack[newIndex]);
    }
  };

  const handleSaveWork = () => {
    if (!dataset) return;

    const name = prompt('Enter a name for this saved work:');
    if (!name) return;

    const savedWork: SavedWork = {
      id: Date.now().toString(),
      name,
      dataset,
      timestamp: Date.now(),
      isStarred: false
    };

    saveWork(savedWork);
    alert('Work saved successfully!');
  };

  const handleLoadWork = (work: SavedWork) => {
    setDataset(work.dataset);
    setHistoryStack([work.dataset]);
    setCurrentHistoryIndex(0);
    setAiInsights(null);
  };

  const handleGenerateAI = async () => {
    if (!dataset) return;
    const insights = await getAIInsights(dataset);
    setAiInsights(insights);
  };

  if (!isLoggedIn) {
    return <AuthPage onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <Router>
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar Nav */}
        <nav className="w-20 bg-[#4F46E5] flex flex-col items-center py-8 justify-between shrink-0">
          <div className="flex flex-col items-center gap-10 w-full">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-white">
              <Database size={24} />
            </div>

            <div className="flex flex-col items-center gap-6">
              <NavItem to="/" icon={<LayoutDashboard size={22} />} />
              <NavItem to="/workshop" icon={<Wrench size={22} />} />
              <NavItem to="/insights" icon={<Lightbulb size={22} />} />
              <NavItem to="#" icon={<MessageSquare size={22} />} />
              <button
                onClick={() => setShowRecentSaves(true)}
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all"
              >
                <Star size={22} />
              </button>
              {dataset && (
                <button
                  onClick={handleSaveWork}
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all"
                  title="Save current work"
                >
                  <Save size={22} />
                </button>
              )}
              <NavItem to="#" icon={<Settings size={22} />} />
            </div>
          </div>

          <button
            onClick={() => setIsLoggedIn(false)}
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all"
          >
            <LogOut size={22} />
          </button>
        </nav>

        {/* Main Content */}
        <div className="flex-1 flex flex-col bg-[#F0F2FF] overflow-hidden">
          {/* Header */}
          <header className="h-20 flex items-center justify-between px-10 shrink-0">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-bold text-slate-800">
                {dataset ? dataset.filename : 'Ready to analyze'}
              </h2>
            </div>

            <div className="flex items-center gap-8">
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search insights..."
                  className="bg-white rounded-full py-2.5 pl-12 pr-6 text-sm border-none shadow-sm w-64 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                />
              </div>
              <button className="text-slate-400 hover:text-indigo-600 transition-all">
                <Bell size={20} />
              </button>
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center border-2 border-white shadow-sm cursor-pointer">
                <User size={18} className="text-indigo-600" />
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto custom-scrollbar px-10 pb-10">
            <Routes>
              <Route path="/" element={
                <DashboardPage
                  dataset={dataset}
                  isCleaning={isCleaning}
                  onAutoClean={() => { }}
                  onDropColumn={() => { }}
                  onUpload={handleFileUpload}
                />
              } />
              <Route path="/workshop" element={
                <WorkshopPage
                  dataset={dataset}
                  onDatasetUpdate={handleDatasetUpdate}
                  onUndo={handleUndo}
                  onRedo={handleRedo}
                  canUndo={currentHistoryIndex > 0}
                  canRedo={currentHistoryIndex < historyStack.length - 1}
                />
              } />
              <Route path="/insights" element={<InsightsPage dataset={dataset} />} />
            </Routes>
          </main>
        </div>
      </div>

      {/* Recent Saves Modal */}
      <RecentSaves
        isOpen={showRecentSaves}
        onClose={() => setShowRecentSaves(false)}
        onLoadWork={handleLoadWork}
      />
    </Router>
  );
};

const NavItem = ({ to, icon }: { to: string, icon: React.ReactNode }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link
      to={to}
      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isActive ? 'bg-white text-indigo-600 shadow-xl shadow-indigo-900/20' : 'text-white/60 hover:text-white hover:bg-white/10'}`}
    >
      {icon}
    </Link>
  );
};

export default App;

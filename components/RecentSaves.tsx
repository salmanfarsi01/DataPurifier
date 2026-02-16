
import React, { useState, useEffect } from 'react';
import { X, Star, Trash2, Clock, Search, Download } from 'lucide-react';
import { SavedWork } from '../types';
import { getAllSavedWorks, deleteSavedWork, toggleStar } from '../services/storageService';

interface RecentSavesProps {
    isOpen: boolean;
    onClose: () => void;
    onLoadWork: (work: SavedWork) => void;
}

const RecentSaves: React.FC<RecentSavesProps> = ({ isOpen, onClose, onLoadWork }) => {
    const [savedWorks, setSavedWorks] = useState<SavedWork[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'recent' | 'starred' | 'name'>('recent');

    useEffect(() => {
        if (isOpen) {
            loadSavedWorks();
        }
    }, [isOpen]);

    const loadSavedWorks = () => {
        const works = getAllSavedWorks();
        setSavedWorks(works);
    };

    const handleToggleStar = (id: string) => {
        toggleStar(id);
        loadSavedWorks();
    };

    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this saved work?')) {
            deleteSavedWork(id);
            loadSavedWorks();
        }
    };

    const handleLoad = (work: SavedWork) => {
        onLoadWork(work);
        onClose();
    };

    const filteredWorks = savedWorks
        .filter(work => work.name.toLowerCase().includes(searchQuery.toLowerCase()))
        .sort((a, b) => {
            if (sortBy === 'starred') {
                if (a.isStarred !== b.isStarred) return a.isStarred ? -1 : 1;
                return b.timestamp - a.timestamp;
            } else if (sortBy === 'name') {
                return a.name.localeCompare(b.name);
            }
            return b.timestamp - a.timestamp;
        });

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-3xl max-h-[80vh] flex flex-col">
                {/* Header */}
                <div className="p-8 border-b border-slate-200">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-3xl font-extrabold text-slate-900">Recent Saves</h2>
                            <p className="text-slate-500 mt-1">Load your previously saved work sessions</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-12 h-12 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-all"
                        >
                            <X size={24} className="text-slate-600" />
                        </button>
                    </div>

                    {/* Search and Sort */}
                    <div className="flex gap-4">
                        <div className="flex-1 relative">
                            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search saved works..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl font-medium text-slate-700 focus:border-indigo-400 focus:outline-none transition-all"
                            />
                        </div>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as 'recent' | 'starred' | 'name')}
                            className="px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl font-medium text-slate-700 focus:border-indigo-400 focus:outline-none transition-all"
                        >
                            <option value="recent">Most Recent</option>
                            <option value="starred">Starred First</option>
                            <option value="name">Name (A-Z)</option>
                        </select>
                    </div>
                </div>

                {/* Saved Works List */}
                <div className="flex-1 overflow-y-auto p-8 space-y-4">
                    {filteredWorks.length === 0 ? (
                        <div className="text-center py-16">
                            <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Download size={40} className="text-slate-300" />
                            </div>
                            <p className="text-slate-400 font-medium">
                                {searchQuery ? 'No saved works match your search' : 'No saved works yet'}
                            </p>
                        </div>
                    ) : (
                        filteredWorks.map(work => (
                            <div
                                key={work.id}
                                className="bg-slate-50 rounded-2xl p-6 hover:bg-slate-100 transition-all group"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-lg font-bold text-slate-900">{work.name}</h3>
                                            <button
                                                onClick={() => handleToggleStar(work.id)}
                                                className="transition-all"
                                            >
                                                <Star
                                                    size={20}
                                                    className={work.isStarred ? 'fill-amber-400 text-amber-400' : 'text-slate-300 hover:text-amber-400'}
                                                />
                                            </button>
                                        </div>
                                        <div className="flex items-center gap-4 text-sm text-slate-500">
                                            <span className="flex items-center gap-1">
                                                <Clock size={14} />
                                                {new Date(work.timestamp).toLocaleString()}
                                            </span>
                                            <span>
                                                {work.dataset.shape.rows} rows × {work.dataset.shape.cols} cols
                                            </span>
                                            <span className="font-medium text-slate-600">
                                                {work.dataset.filename}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleLoad(work)}
                                            className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all text-sm"
                                        >
                                            Load
                                        </button>
                                        <button
                                            onClick={() => handleDelete(work.id)}
                                            className="px-3 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default RecentSaves;

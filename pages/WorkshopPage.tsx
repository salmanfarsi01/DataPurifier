
import React, { useState } from 'react';
import {
    Wrench,
    Undo2,
    Redo2,
    Trash2,
    TrendingUp,
    Calendar,
    Database,
    AlertCircle,
    CheckCircle2,
    Droplet,
    Copy
} from 'lucide-react';
import { Dataset, DatasetRow, DateFormat } from '../types';
import {
    removeNullRows,
    fillWithMean,
    fillWithMedian,
    removeDuplicates,
    fixDataTypes,
    standardizeDateFormats,
    calculateStats,
    convertColumnType
} from '../utils/dataProcessor';

interface WorkshopPageProps {
    dataset: Dataset | null;
    onDatasetUpdate: (dataset: Dataset) => void;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
}

const WorkshopPage: React.FC<WorkshopPageProps> = ({
    dataset,
    onDatasetUpdate,
    onUndo,
    onRedo,
    canUndo,
    canRedo
}) => {
    const [selectedColumn, setSelectedColumn] = useState<string>('');
    const [dateColumn, setDateColumn] = useState<string>('');
    const [dateFormat, setDateFormat] = useState<DateFormat>(DateFormat.ISO);
    const [typeColumn, setTypeColumn] = useState<string>('');
    const [targetType, setTargetType] = useState<'numeric' | 'text' | 'date'>('numeric');
    const [processing, setProcessing] = useState(false);

    if (!dataset) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-4">
                <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center shadow-sm">
                    <Wrench size={48} className="text-slate-200" />
                </div>
                <p className="font-medium">Please upload a dataset to start cleaning.</p>
            </div>
        );
    }

    const applyOperation = async (operation: () => DatasetRow[]) => {
        setProcessing(true);
        await new Promise(r => setTimeout(r, 300)); // Simulate processing

        const newData = operation();
        const columns = Object.keys(newData[0] || {});
        const stats = calculateStats(newData, columns);

        onDatasetUpdate({
            ...dataset,
            data: newData,
            columns,
            stats,
            shape: { rows: newData.length, cols: columns.length }
        });

        setProcessing(false);
    };

    const handleRemoveNulls = () => {
        if (!selectedColumn) {
            alert('Please select a column first');
            return;
        }
        applyOperation(() => removeNullRows(dataset.data, selectedColumn));
    };

    const handleFillMean = () => {
        if (!selectedColumn) {
            alert('Please select a column first');
            return;
        }
        const colStat = dataset.stats.find(s => s.name === selectedColumn);
        if (colStat?.type !== 'numeric') {
            alert('Mean can only be calculated for numeric columns');
            return;
        }
        applyOperation(() => fillWithMean(dataset.data, selectedColumn));
    };

    const handleFillMedian = () => {
        if (!selectedColumn) {
            alert('Please select a column first');
            return;
        }
        const colStat = dataset.stats.find(s => s.name === selectedColumn);
        if (colStat?.type !== 'numeric') {
            alert('Median can only be calculated for numeric columns');
            return;
        }
        applyOperation(() => fillWithMedian(dataset.data, selectedColumn));
    };

    const handleRemoveDuplicates = () => {
        applyOperation(() => removeDuplicates(dataset.data));
    };

    const handleFixTypes = () => {
        applyOperation(() => fixDataTypes(dataset.data));
    };

    const handleStandardizeDates = () => {
        if (!dateColumn) {
            alert('Please select a date column first');
            return;
        }
        applyOperation(() => standardizeDateFormats(dataset.data, dateColumn, dateFormat));
    };

    const handleConvertType = () => {
        if (!typeColumn) {
            alert('Please select a column first');
            return;
        }
        applyOperation(() => convertColumnType(dataset.data, typeColumn, targetType));
    };

    const numericColumns = dataset.stats.filter(s => s.type === 'numeric');
    const dateColumns = dataset.stats.filter(s => s.type === 'date');
    const totalNulls = dataset.stats.reduce((acc, s) => acc + s.missing, 0);

    return (
        <div className="space-y-8">
            {/* Header with Undo/Redo */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Data Workshop</h2>
                    <p className="text-slate-500 mt-1">Clean and transform your dataset with precision</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={onUndo}
                        disabled={!canUndo || processing}
                        className="flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-slate-200 rounded-xl font-bold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <Undo2 size={18} />
                        Undo
                    </button>
                    <button
                        onClick={onRedo}
                        disabled={!canRedo || processing}
                        className="flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-slate-200 rounded-xl font-bold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <Redo2 size={18} />
                        Redo
                    </button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard
                    icon={<Database className="text-indigo-500" />}
                    label="Total Rows"
                    value={dataset.shape.rows.toLocaleString()}
                    bgColor="bg-indigo-50"
                />
                <StatCard
                    icon={<TrendingUp className="text-emerald-500" />}
                    label="Total Columns"
                    value={dataset.shape.cols.toString()}
                    bgColor="bg-emerald-50"
                />
                <StatCard
                    icon={<AlertCircle className="text-orange-500" />}
                    label="Missing Values"
                    value={totalNulls.toLocaleString()}
                    bgColor="bg-orange-50"
                />
                <StatCard
                    icon={<Copy className="text-blue-500" />}
                    label="Data Quality"
                    value={`${Math.round(100 - (totalNulls / (dataset.shape.rows * dataset.shape.cols) * 100))}%`}
                    bgColor="bg-blue-50"
                />
            </div>

            {/* Operations Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Null Value Handling */}
                <OperationCard
                    title="Handle Null Values"
                    icon={<Droplet className="text-blue-500" />}
                    description="Remove or fill missing values in your dataset"
                >
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Select Column</label>
                            <select
                                value={selectedColumn}
                                onChange={(e) => setSelectedColumn(e.target.value)}
                                className="w-full px-4 py-2.5 bg-white border-2 border-slate-200 rounded-xl font-medium text-slate-700 focus:border-indigo-400 focus:outline-none transition-all"
                            >
                                <option value="">Choose a column...</option>
                                {dataset.columns.map(col => {
                                    const stat = dataset.stats.find(s => s.name === col);
                                    return (
                                        <option key={col} value={col}>
                                            {col} ({stat?.missing || 0} nulls)
                                        </option>
                                    );
                                })}
                            </select>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <button
                                onClick={handleRemoveNulls}
                                disabled={processing || !selectedColumn}
                                className="px-4 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                            >
                                Remove Rows
                            </button>
                            <button
                                onClick={handleFillMean}
                                disabled={processing || !selectedColumn}
                                className="px-4 py-3 bg-blue-500 text-white rounded-xl font-bold hover:bg-blue-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                            >
                                Fill Mean
                            </button>
                            <button
                                onClick={handleFillMedian}
                                disabled={processing || !selectedColumn}
                                className="px-4 py-3 bg-indigo-500 text-white rounded-xl font-bold hover:bg-indigo-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                            >
                                Fill Median
                            </button>
                        </div>
                    </div>
                </OperationCard>

                {/* Remove Duplicates */}
                <OperationCard
                    title="Remove Duplicates"
                    icon={<Copy className="text-purple-500" />}
                    description="Eliminate duplicate rows from your dataset"
                >
                    <div className="space-y-4">
                        <p className="text-sm text-slate-600">
                            This will remove all duplicate rows based on exact matches across all columns.
                        </p>
                        <button
                            onClick={handleRemoveDuplicates}
                            disabled={processing}
                            className="w-full px-6 py-3 bg-purple-500 text-white rounded-xl font-bold hover:bg-purple-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            <Trash2 size={18} />
                            Remove Duplicates
                        </button>
                    </div>
                </OperationCard>

                {/* Fix Data Types */}
                <OperationCard
                    title="Fix Data Types"
                    icon={<Database className="text-emerald-500" />}
                    description="Auto-detect and correct data types"
                >
                    <div className="space-y-4">
                        <p className="text-sm text-slate-600">
                            Automatically convert string numbers to numeric types and standardize date formats.
                        </p>
                        <button
                            onClick={handleFixTypes}
                            disabled={processing}
                            className="w-full px-6 py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            <CheckCircle2 size={18} />
                            Fix Types
                        </button>
                    </div>
                </OperationCard>

                {/* Standardize Dates */}
                <OperationCard
                    title="Standardize Date Formats"
                    icon={<Calendar className="text-amber-500" />}
                    description="Convert dates to a consistent format"
                >
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Date Column</label>
                            <select
                                value={dateColumn}
                                onChange={(e) => setDateColumn(e.target.value)}
                                className="w-full px-4 py-2.5 bg-white border-2 border-slate-200 rounded-xl font-medium text-slate-700 focus:border-indigo-400 focus:outline-none transition-all"
                            >
                                <option value="">Choose a column...</option>
                                {dateColumns.map(col => (
                                    <option key={col.name} value={col.name}>{col.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Target Format</label>
                            <select
                                value={dateFormat}
                                onChange={(e) => setDateFormat(e.target.value as DateFormat)}
                                className="w-full px-4 py-2.5 bg-white border-2 border-slate-200 rounded-xl font-medium text-slate-700 focus:border-indigo-400 focus:outline-none transition-all"
                            >
                                <option value={DateFormat.ISO}>ISO (YYYY-MM-DD)</option>
                                <option value={DateFormat.US}>US (MM/DD/YYYY)</option>
                                <option value={DateFormat.EU}>EU (DD/MM/YYYY)</option>
                            </select>
                        </div>

                        <button
                            onClick={handleStandardizeDates}
                            disabled={processing || !dateColumn}
                            className="w-full px-6 py-3 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            Standardize Dates
                        </button>
                    </div>
                </OperationCard>

                {/* Manual Type Conversion */}
                <OperationCard
                    title="Convert Column Type"
                    icon={<Database className="text-cyan-500" />}
                    description="Manually convert a column to a specific data type"
                >
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Select Column</label>
                            <select
                                value={typeColumn}
                                onChange={(e) => setTypeColumn(e.target.value)}
                                className="w-full px-4 py-2.5 bg-white border-2 border-slate-200 rounded-xl font-medium text-slate-700 focus:border-indigo-400 focus:outline-none transition-all"
                            >
                                <option value="">Choose a column...</option>
                                {dataset.columns.map(col => {
                                    const stat = dataset.stats.find(s => s.name === col);
                                    return (
                                        <option key={col} value={col}>
                                            {col} (current: {stat?.type || 'unknown'})
                                        </option>
                                    );
                                })}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Target Type</label>
                            <select
                                value={targetType}
                                onChange={(e) => setTargetType(e.target.value as 'numeric' | 'text' | 'date')}
                                className="w-full px-4 py-2.5 bg-white border-2 border-slate-200 rounded-xl font-medium text-slate-700 focus:border-indigo-400 focus:outline-none transition-all"
                            >
                                <option value="numeric">Numeric</option>
                                <option value="text">Text</option>
                                <option value="date">Date (ISO format)</option>
                            </select>
                        </div>

                        <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg">
                            <strong>Note:</strong> Invalid conversions will keep original values. For example, converting "abc" to numeric will keep "abc".
                        </p>

                        <button
                            onClick={handleConvertType}
                            disabled={processing || !typeColumn}
                            className="w-full px-6 py-3 bg-cyan-500 text-white rounded-xl font-bold hover:bg-cyan-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            <CheckCircle2 size={18} />
                            Convert Type
                        </button>
                    </div>
                </OperationCard>
            </div>

            {/* Data Preview */}
            <div className="bg-white rounded-[2rem] p-8 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900 mb-6">Data Preview</h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b-2 border-slate-200">
                                {dataset.columns.map(col => (
                                    <th key={col} className="px-4 py-3 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                                        {col}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {dataset.data.slice(0, 20).map((row, idx) => (
                                <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                    {dataset.columns.map(col => (
                                        <td key={col} className="px-4 py-3 text-sm text-slate-600">
                                            {row[col] === null || row[col] === undefined || row[col] === '' ? (
                                                <span className="text-orange-400 italic">null</span>
                                            ) : (
                                                String(row[col])
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {dataset.data.length > 20 && (
                    <p className="text-sm text-slate-400 mt-4 text-center">
                        Showing 20 of {dataset.data.length} rows
                    </p>
                )}
            </div>
        </div>
    );
};

const StatCard = ({ icon, label, value, bgColor }: { icon: React.ReactNode, label: string, value: string, bgColor: string }) => (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className={`w-12 h-12 ${bgColor} rounded-xl flex items-center justify-center mb-4`}>
            {icon}
        </div>
        <div className="text-3xl font-extrabold text-slate-900 mb-1">{value}</div>
        <div className="text-sm font-medium text-slate-500">{label}</div>
    </div>
);

const OperationCard = ({ title, icon, description, children }: {
    title: string,
    icon: React.ReactNode,
    description: string,
    children: React.ReactNode
}) => (
    <div className="bg-white rounded-[2rem] p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center">
                {icon}
            </div>
            <div>
                <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                <p className="text-xs text-slate-500">{description}</p>
            </div>
        </div>
        {children}
    </div>
);

export default WorkshopPage;

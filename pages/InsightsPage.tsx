
import React, { useMemo } from 'react';
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
    TrendingUp, TrendingDown, DollarSign, Package, MapPin,
    ShoppingCart, Lightbulb, AlertCircle, BarChart3
} from 'lucide-react';
import { Dataset } from '../types';
import {
    detectColumns,
    calculateMetrics,
    getTopItems,
    calculateTimeSeries,
    determineTimePeriod
} from '../services/insightsService';

interface InsightsPageProps {
    dataset: Dataset | null;
}

const COLORS = ['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#14B8A6'];

const InsightsPage: React.FC<InsightsPageProps> = ({ dataset }) => {
    const insights = useMemo(() => {
        if (!dataset) return null;

        const columns = detectColumns(dataset);
        const metrics = calculateMetrics(dataset.data, columns);

        let timeSeries = null;
        let topProducts = null;
        let topLocations = null;
        let categoryDistribution = null;

        // Time series analysis
        if (columns.date && (columns.sales || columns.revenue)) {
            const valueCol = columns.sales || columns.revenue!;
            const period = determineTimePeriod(dataset.data, columns.date);
            timeSeries = calculateTimeSeries(dataset.data, columns.date, valueCol, period);
        }

        // Top products
        if (columns.product && (columns.sales || columns.revenue)) {
            const valueCol = columns.sales || columns.revenue!;
            topProducts = getTopItems(dataset.data, columns.product, valueCol, 10);
        }

        // Top locations
        if (columns.location && (columns.sales || columns.revenue)) {
            const valueCol = columns.sales || columns.revenue!;
            topLocations = getTopItems(dataset.data, columns.location, valueCol, 5);
        }

        // Category distribution
        if (columns.category && (columns.sales || columns.revenue)) {
            const valueCol = columns.sales || columns.revenue!;
            categoryDistribution = getTopItems(dataset.data, columns.category, valueCol, 6);
        }

        return {
            columns,
            metrics,
            timeSeries,
            topProducts,
            topLocations,
            categoryDistribution
        };
    }, [dataset]);

    if (!dataset) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-4">
                <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center shadow-sm">
                    <Lightbulb size={48} className="text-slate-200" />
                </div>
                <p className="font-medium">Upload a dataset to see automatic insights</p>
            </div>
        );
    }

    if (!insights) return null;

    const { columns, metrics, timeSeries, topProducts, topLocations, categoryDistribution } = insights;

    const hasDateAnalysis = timeSeries && timeSeries.length > 0;
    const hasProductAnalysis = topProducts && topProducts.length > 0;
    const hasLocationAnalysis = topLocations && topLocations.length > 0;
    const hasCategoryAnalysis = categoryDistribution && categoryDistribution.length > 0;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Automatic Insights</h2>
                <p className="text-slate-500 mt-1">AI-powered analysis of your dataset</p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {columns.sales && (
                    <MetricCard
                        icon={<DollarSign className="text-emerald-500" />}
                        label="Total Sales"
                        value={`$${metrics.totalSales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        bgColor="bg-emerald-50"
                        trend={metrics.totalSales > 0 ? 'up' : 'neutral'}
                    />
                )}

                {columns.revenue && (
                    <MetricCard
                        icon={<TrendingUp className="text-blue-500" />}
                        label="Total Revenue"
                        value={`$${metrics.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        bgColor="bg-blue-50"
                        trend={metrics.totalRevenue > 0 ? 'up' : 'neutral'}
                    />
                )}

                {columns.profit && (
                    <MetricCard
                        icon={<TrendingUp className="text-purple-500" />}
                        label="Total Profit"
                        value={`$${metrics.totalProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        bgColor="bg-purple-50"
                        trend={metrics.totalProfit > 0 ? 'up' : metrics.totalProfit < 0 ? 'down' : 'neutral'}
                    />
                )}

                {columns.quantity && (
                    <MetricCard
                        icon={<Package className="text-orange-500" />}
                        label="Total Quantity"
                        value={metrics.totalQuantity.toLocaleString()}
                        bgColor="bg-orange-50"
                    />
                )}

                {metrics.averageOrderValue > 0 && (
                    <MetricCard
                        icon={<ShoppingCart className="text-indigo-500" />}
                        label="Avg Order Value"
                        value={`$${metrics.averageOrderValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        bgColor="bg-indigo-50"
                    />
                )}

                {metrics.profitMargin > 0 && (
                    <MetricCard
                        icon={<BarChart3 className="text-cyan-500" />}
                        label="Profit Margin"
                        value={`${metrics.profitMargin.toFixed(1)}%`}
                        bgColor="bg-cyan-50"
                        trend={metrics.profitMargin > 20 ? 'up' : metrics.profitMargin < 10 ? 'down' : 'neutral'}
                    />
                )}

                <MetricCard
                    icon={<Package className="text-slate-500" />}
                    label="Total Records"
                    value={metrics.recordCount.toLocaleString()}
                    bgColor="bg-slate-50"
                />
            </div>

            {/* Time Series Chart */}
            {hasDateAnalysis && (
                <div className="bg-white rounded-[2rem] p-8 shadow-sm">
                    <h3 className="text-xl font-bold text-slate-900 mb-6">Sales Trend Over Time</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={timeSeries}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                            <XAxis
                                dataKey="period"
                                stroke="#64748B"
                                style={{ fontSize: '12px' }}
                            />
                            <YAxis
                                stroke="#64748B"
                                style={{ fontSize: '12px' }}
                                tickFormatter={(value) => `$${value.toLocaleString()}`}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#FFF',
                                    border: '2px solid #E2E8F0',
                                    borderRadius: '12px',
                                    padding: '12px'
                                }}
                                formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Sales']}
                            />
                            <Line
                                type="monotone"
                                dataKey="value"
                                stroke="#6366F1"
                                strokeWidth={3}
                                dot={{ fill: '#6366F1', r: 4 }}
                                activeDot={{ r: 6 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Top Products */}
                {hasProductAnalysis && (
                    <div className="bg-white rounded-[2rem] p-8 shadow-sm">
                        <h3 className="text-xl font-bold text-slate-900 mb-6">Top 10 Products</h3>
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={topProducts} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                                <XAxis
                                    type="number"
                                    stroke="#64748B"
                                    style={{ fontSize: '12px' }}
                                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    stroke="#64748B"
                                    style={{ fontSize: '11px' }}
                                    width={120}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#FFF',
                                        border: '2px solid #E2E8F0',
                                        borderRadius: '12px',
                                        padding: '12px'
                                    }}
                                    formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Sales']}
                                />
                                <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                                    {topProducts.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Top Locations */}
                {hasLocationAnalysis && (
                    <div className="bg-white rounded-[2rem] p-8 shadow-sm">
                        <h3 className="text-xl font-bold text-slate-900 mb-6">Sales by Location</h3>
                        <ResponsiveContainer width="100%" height={400}>
                            <PieChart>
                                <Pie
                                    data={topLocations}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percentage }) => `${name} (${percentage.toFixed(1)}%)`}
                                    outerRadius={120}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {topLocations.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#FFF',
                                        border: '2px solid #E2E8F0',
                                        borderRadius: '12px',
                                        padding: '12px'
                                    }}
                                    formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Sales']}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Category Distribution */}
                {hasCategoryAnalysis && (
                    <div className="bg-white rounded-[2rem] p-8 shadow-sm">
                        <h3 className="text-xl font-bold text-slate-900 mb-6">Sales by Category</h3>
                        <ResponsiveContainer width="100%" height={400}>
                            <PieChart>
                                <Pie
                                    data={categoryDistribution}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percentage }) => `${name} (${percentage.toFixed(1)}%)`}
                                    outerRadius={120}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {categoryDistribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#FFF',
                                        border: '2px solid #E2E8F0',
                                        borderRadius: '12px',
                                        padding: '12px'
                                    }}
                                    formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Sales']}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>

            {/* No Insights Warning */}
            {!hasDateAnalysis && !hasProductAnalysis && !hasLocationAnalysis && (
                <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6 flex items-start gap-4">
                    <AlertCircle className="text-amber-500 flex-shrink-0 mt-1" size={24} />
                    <div>
                        <h4 className="font-bold text-amber-900 mb-2">Limited Insights Available</h4>
                        <p className="text-sm text-amber-700">
                            We couldn't detect common business columns (dates, products, locations, sales) in your dataset.
                            For better insights, ensure your data includes columns like: date, product, sales, revenue, quantity, region, etc.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

const MetricCard = ({
    icon,
    label,
    value,
    bgColor,
    trend
}: {
    icon: React.ReactNode,
    label: string,
    value: string,
    bgColor: string,
    trend?: 'up' | 'down' | 'neutral'
}) => (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 ${bgColor} rounded-xl flex items-center justify-center`}>
                {icon}
            </div>
            {trend === 'up' && <TrendingUp className="text-emerald-500" size={20} />}
            {trend === 'down' && <TrendingDown className="text-red-500" size={20} />}
        </div>
        <div className="text-3xl font-extrabold text-slate-900 mb-1">{value}</div>
        <div className="text-sm font-medium text-slate-500">{label}</div>
    </div>
);

export default InsightsPage;

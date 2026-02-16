import { Dataset, DatasetRow } from '../types';

export interface DetectedColumns {
    date?: string;
    product?: string;
    location?: string;
    sales?: string;
    revenue?: string;
    profit?: string;
    quantity?: string;
    category?: string;
}

export interface Metrics {
    totalSales: number;
    totalRevenue: number;
    totalProfit: number;
    totalQuantity: number;
    averageOrderValue: number;
    profitMargin: number;
    recordCount: number;
}

export interface TopItem {
    name: string;
    value: number;
    percentage: number;
}

export interface TimeSeriesData {
    period: string;
    value: number;
    date: Date;
}

export const detectColumns = (dataset: Dataset): DetectedColumns => {
    const columns = dataset.columns;
    const stats = dataset.stats;

    const detected: DetectedColumns = {};

    // Detect date column
    const dateKeywords = ['date', 'time', 'day', 'month', 'year', 'created', 'updated', 'order'];
    detected.date = columns.find(col =>
        dateKeywords.some(kw => col.toLowerCase().includes(kw)) &&
        stats.find(s => s.name === col)?.type === 'date'
    );

    // Detect product column
    const productKeywords = ['product', 'item', 'sku', 'name', 'description', 'title'];
    detected.product = columns.find(col =>
        productKeywords.some(kw => col.toLowerCase().includes(kw)) &&
        stats.find(s => s.name === col)?.type === 'categorical'
    );

    // Detect location column
    const locationKeywords = ['region', 'area', 'city', 'country', 'location', 'state', 'territory'];
    detected.location = columns.find(col =>
        locationKeywords.some(kw => col.toLowerCase().includes(kw))
    );

    // Detect sales column
    const salesKeywords = ['sales', 'amount', 'total', 'price', 'value'];
    detected.sales = columns.find(col =>
        salesKeywords.some(kw => col.toLowerCase().includes(kw)) &&
        stats.find(s => s.name === col)?.type === 'numeric'
    );

    // Detect revenue column (different from sales)
    const revenueKeywords = ['revenue', 'income', 'earnings'];
    detected.revenue = columns.find(col =>
        revenueKeywords.some(kw => col.toLowerCase().includes(kw)) &&
        stats.find(s => s.name === col)?.type === 'numeric'
    );

    // Detect profit column
    const profitKeywords = ['profit', 'margin', 'net'];
    detected.profit = columns.find(col =>
        profitKeywords.some(kw => col.toLowerCase().includes(kw)) &&
        stats.find(s => s.name === col)?.type === 'numeric'
    );

    // Detect quantity column
    const quantityKeywords = ['quantity', 'qty', 'units', 'count', 'volume'];
    detected.quantity = columns.find(col =>
        quantityKeywords.some(kw => col.toLowerCase().includes(kw)) &&
        stats.find(s => s.name === col)?.type === 'numeric'
    );

    // Detect category column
    const categoryKeywords = ['category', 'type', 'class', 'group', 'segment'];
    detected.category = columns.find(col =>
        categoryKeywords.some(kw => col.toLowerCase().includes(kw))
    );

    return detected;
};

export const calculateMetrics = (data: DatasetRow[], columns: DetectedColumns): Metrics => {
    const metrics: Metrics = {
        totalSales: 0,
        totalRevenue: 0,
        totalProfit: 0,
        totalQuantity: 0,
        averageOrderValue: 0,
        profitMargin: 0,
        recordCount: data.length
    };

    if (columns.sales) {
        metrics.totalSales = data.reduce((sum, row) => sum + (Number(row[columns.sales!]) || 0), 0);
    }

    if (columns.revenue) {
        metrics.totalRevenue = data.reduce((sum, row) => sum + (Number(row[columns.revenue!]) || 0), 0);
    } else if (columns.sales) {
        metrics.totalRevenue = metrics.totalSales;
    }

    if (columns.profit) {
        metrics.totalProfit = data.reduce((sum, row) => sum + (Number(row[columns.profit!]) || 0), 0);
    }

    if (columns.quantity) {
        metrics.totalQuantity = data.reduce((sum, row) => sum + (Number(row[columns.quantity!]) || 0), 0);
    }

    if (metrics.totalSales > 0) {
        metrics.averageOrderValue = metrics.totalSales / data.length;
    }

    if (metrics.totalRevenue > 0 && metrics.totalProfit > 0) {
        metrics.profitMargin = (metrics.totalProfit / metrics.totalRevenue) * 100;
    }

    return metrics;
};

export const getTopItems = (
    data: DatasetRow[],
    groupCol: string,
    valueCol: string,
    limit: number = 10
): TopItem[] => {
    const grouped = new Map<string, number>();

    data.forEach(row => {
        const key = String(row[groupCol] || 'Unknown');
        const value = Number(row[valueCol]) || 0;
        grouped.set(key, (grouped.get(key) || 0) + value);
    });

    const total = Array.from(grouped.values()).reduce((sum, val) => sum + val, 0);

    const items: TopItem[] = Array.from(grouped.entries())
        .map(([name, value]) => ({
            name,
            value,
            percentage: total > 0 ? (value / total) * 100 : 0
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, limit);

    return items;
};

export const calculateTimeSeries = (
    data: DatasetRow[],
    dateCol: string,
    valueCol: string,
    period: 'daily' | 'weekly' | 'monthly' = 'daily'
): TimeSeriesData[] => {
    const grouped = new Map<string, number>();

    data.forEach(row => {
        const dateValue = row[dateCol];
        if (!dateValue) return;

        const date = new Date(dateValue);
        if (isNaN(date.getTime())) return;

        let key: string;
        if (period === 'daily') {
            key = date.toISOString().split('T')[0];
        } else if (period === 'weekly') {
            const weekStart = new Date(date);
            weekStart.setDate(date.getDate() - date.getDay());
            key = weekStart.toISOString().split('T')[0];
        } else {
            key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        }

        const value = Number(row[valueCol]) || 0;
        grouped.set(key, (grouped.get(key) || 0) + value);
    });

    const series: TimeSeriesData[] = Array.from(grouped.entries())
        .map(([period, value]) => ({
            period,
            value,
            date: new Date(period)
        }))
        .sort((a, b) => a.date.getTime() - b.date.getTime());

    return series;
};

export const determineTimePeriod = (data: DatasetRow[], dateCol: string): 'daily' | 'weekly' | 'monthly' => {
    const dates = data
        .map(row => new Date(row[dateCol]))
        .filter(date => !isNaN(date.getTime()))
        .sort((a, b) => a.getTime() - b.getTime());

    if (dates.length < 2) return 'daily';

    const minDate = dates[0];
    const maxDate = dates[dates.length - 1];
    const daysDiff = (maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24);

    if (daysDiff <= 31) return 'daily';
    if (daysDiff <= 365) return 'weekly';
    return 'monthly';
};

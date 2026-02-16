
import { DatasetRow, ColumnStats, CleanStrategy } from '../types';

export const getColumnType = (values: any[]): 'numeric' | 'categorical' | 'date' | 'unknown' => {
  const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== '');
  if (nonNullValues.length === 0) return 'unknown';

  const isNumeric = nonNullValues.every(v => !isNaN(Number(v)) && typeof v !== 'boolean');
  if (isNumeric) return 'numeric';

  const isDate = nonNullValues.every(v => !isNaN(Date.parse(v)));
  if (isDate) return 'date';

  return 'categorical';
};

export const calculateStats = (data: DatasetRow[], columns: string[]): ColumnStats[] => {
  return columns.map(col => {
    const values = data.map(row => row[col]);
    const type = getColumnType(values);
    const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== '');
    const numericValues = nonNullValues.map(v => Number(v)).filter(v => !isNaN(v));

    const stats: ColumnStats = {
      name: col,
      type,
      missing: data.length - nonNullValues.length,
      unique: new Set(nonNullValues).size,
    };

    if (type === 'numeric' && numericValues.length > 0) {
      const sum = numericValues.reduce((a, b) => a + b, 0);
      const mean = sum / numericValues.length;
      const sorted = [...numericValues].sort((a, b) => a - b);
      const median = sorted.length % 2 === 0
        ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
        : sorted[Math.floor(sorted.length / 2)];

      const variance = numericValues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / numericValues.length;
      const stdDev = Math.sqrt(variance);

      stats.mean = Number(mean.toFixed(2));
      stats.median = Number(median.toFixed(2));
      stats.stdDev = Number(stdDev.toFixed(2));
      stats.min = sorted[0];
      stats.max = sorted[sorted.length - 1];
    }

    return stats;
  });
};

export const autoClean = (data: DatasetRow[]): DatasetRow[] => {
  // 1. Remove duplicates
  const seen = new Set();
  const uniqueData = data.filter(row => {
    const serialized = JSON.stringify(row);
    if (seen.has(serialized)) return false;
    seen.add(serialized);
    return true;
  });

  // 2. Missing values - simplistic auto-handling
  const columns = Object.keys(uniqueData[0] || {});
  const stats = calculateStats(uniqueData, columns);

  return uniqueData.map(row => {
    const newRow = { ...row };
    columns.forEach(col => {
      if (newRow[col] === null || newRow[col] === undefined || newRow[col] === '') {
        const colStat = stats.find(s => s.name === col);
        if (colStat?.type === 'numeric') {
          newRow[col] = colStat.median || 0;
        } else {
          // Mode fallback
          newRow[col] = 'N/A';
        }
      }
    });
    return newRow;
  });
};

export const normalizeColumnNames = (columns: string[]): string[] => {
  return columns.map(col =>
    col.toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^\w]/g, '')
  );
};

// Fix: Refactored detectOutliers to use forEach instead of reduce to resolve ambiguous TypeScript inference errors where DatasetRow was being confused with the accumulator type.
export const detectOutliers = (data: DatasetRow[], col: string): number[] => {
  const values = data.map(r => Number(r[col])).filter(v => !isNaN(v)).sort((a, b) => a - b);
  if (values.length < 4) return [];

  const q1 = values[Math.floor(values.length * 0.25)];
  const q3 = values[Math.floor(values.length * 0.75)];
  const iqr = q3 - q1;
  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;

  const results: number[] = [];
  data.forEach((row, idx) => {
    const val = Number(row[col]);
    if (!isNaN(val) && (val < lowerBound || val > upperBound)) {
      results.push(idx);
    }
  });
  return results;
};

// Workshop Operations

export const removeNullRows = (data: DatasetRow[], column?: string): DatasetRow[] => {
  if (column) {
    return data.filter(row => {
      const value = row[column];
      return value !== null && value !== undefined && value !== '';
    });
  }
  // Remove rows with any null values
  return data.filter(row => {
    return Object.values(row).every(value => value !== null && value !== undefined && value !== '');
  });
};

export const fillWithMean = (data: DatasetRow[], column: string): DatasetRow[] => {
  const values = data.map(row => Number(row[column])).filter(v => !isNaN(v));
  if (values.length === 0) return data;

  const mean = values.reduce((a, b) => a + b, 0) / values.length;

  return data.map(row => {
    const value = row[column];
    if (value === null || value === undefined || value === '' || isNaN(Number(value))) {
      return { ...row, [column]: Number(mean.toFixed(2)) };
    }
    return row;
  });
};

export const fillWithMedian = (data: DatasetRow[], column: string): DatasetRow[] => {
  const values = data.map(row => Number(row[column])).filter(v => !isNaN(v)).sort((a, b) => a - b);
  if (values.length === 0) return data;

  const median = values.length % 2 === 0
    ? (values[values.length / 2 - 1] + values[values.length / 2]) / 2
    : values[Math.floor(values.length / 2)];

  return data.map(row => {
    const value = row[column];
    if (value === null || value === undefined || value === '' || isNaN(Number(value))) {
      return { ...row, [column]: Number(median.toFixed(2)) };
    }
    return row;
  });
};

export const removeDuplicates = (data: DatasetRow[]): DatasetRow[] => {
  const seen = new Set<string>();
  return data.filter(row => {
    const serialized = JSON.stringify(row);
    if (seen.has(serialized)) return false;
    seen.add(serialized);
    return true;
  });
};

export const fixDataTypes = (data: DatasetRow[]): DatasetRow[] => {
  if (data.length === 0) return data;

  const columns = Object.keys(data[0]);
  const columnTypes = columns.map(col => ({
    name: col,
    type: getColumnType(data.map(row => row[col]))
  }));

  return data.map(row => {
    const newRow = { ...row };
    columnTypes.forEach(({ name, type }) => {
      const value = newRow[name];
      if (value === null || value === undefined || value === '') return;

      if (type === 'numeric' && typeof value === 'string') {
        const num = Number(value);
        if (!isNaN(num)) newRow[name] = num;
      } else if (type === 'date' && typeof value === 'string') {
        const date = new Date(value);
        if (!isNaN(date.getTime())) newRow[name] = date.toISOString();
      }
    });
    return newRow;
  });
};

export const standardizeDateFormats = (data: DatasetRow[], column: string, targetFormat: 'ISO' | 'US' | 'EU'): DatasetRow[] => {
  return data.map(row => {
    const value = row[column];
    if (!value) return row;

    const date = new Date(value);
    if (isNaN(date.getTime())) return row;

    let formatted: string;
    switch (targetFormat) {
      case 'ISO':
        formatted = date.toISOString().split('T')[0];
        break;
      case 'US':
        formatted = `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
        break;
      case 'EU':
        formatted = `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
        break;
      default:
        formatted = date.toISOString();
    }

    return { ...row, [column]: formatted };
  });
};

export const convertColumnType = (data: DatasetRow[], column: string, targetType: 'numeric' | 'text' | 'date'): DatasetRow[] => {
  return data.map(row => {
    const value = row[column];
    if (value === null || value === undefined || value === '') return row;

    let convertedValue: any = value;

    switch (targetType) {
      case 'numeric':
        const num = Number(value);
        if (!isNaN(num)) {
          convertedValue = num;
        }
        break;

      case 'text':
        convertedValue = String(value);
        break;

      case 'date':
        const date = new Date(value);
        if (!isNaN(date.getTime())) {
          convertedValue = date.toISOString();
        }
        break;
    }

    return { ...row, [column]: convertedValue };
  });
};


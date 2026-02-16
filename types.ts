
export interface DatasetRow {
  [key: string]: any;
}

export interface ColumnStats {
  name: string;
  type: 'numeric' | 'categorical' | 'date' | 'unknown';
  missing: number;
  unique: number;
  mean?: number;
  median?: number;
  stdDev?: number;
  min?: number;
  max?: number;
}

export interface Dataset {
  filename: string;
  data: DatasetRow[];
  columns: string[];
  stats: ColumnStats[];
  shape: { rows: number; cols: number };
}

export interface AIInsight {
  overview: string;
  goodSide: string[]; // Positive trends/high-quality data
  badSide: string[];  // Quality issues/biases/risks
  keyInsights: string[];
  suggestedSteps: string[];
}

export enum CleanStrategy {
  MEDIAN = 'median',
  MEAN = 'mean',
  MODE = 'mode',
  DROP = 'drop'
}

export interface SavedWork {
  id: string;
  name: string;
  dataset: Dataset;
  timestamp: number;
  isStarred: boolean;
}

export interface WorkshopOperation {
  type: 'removeNulls' | 'fillMean' | 'fillMedian' | 'removeDuplicates' | 'fixTypes' | 'standardizeDates';
  column?: string;
  previousState: Dataset;
}

export enum NullHandlingStrategy {
  REMOVE_ROWS = 'removeRows',
  FILL_MEAN = 'fillMean',
  FILL_MEDIAN = 'fillMedian',
}

export enum DateFormat {
  ISO = 'ISO',
  US = 'US',
  EU = 'EU',
}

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

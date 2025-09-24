import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

// Chart data types
export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface ChartProps {
  data: ChartDataPoint[];
  title?: string;
  description?: string;
  height?: number;
  className?: string;
  animated?: boolean;
  interactive?: boolean;
  theme?: 'primary' | 'secondary' | 'university';
}

// Color schemes for university branding
const colorSchemes = {
  primary: [
    'hsl(var(--primary))',
    'hsl(var(--primary) / 0.8)',
    'hsl(var(--primary) / 0.6)',
    'hsl(var(--primary) / 0.4)',
    'hsl(var(--primary) / 0.2)',
  ],
  secondary: [
    'hsl(var(--secondary))',
    'hsl(var(--muted))',
    'hsl(var(--accent))',
    'hsl(var(--border))',
    'hsl(var(--muted-foreground))',
  ],
  university: [
    'hsl(var(--university-primary))',
    'hsl(var(--university-accent))',
    'hsl(var(--university-secondary))',
    'hsl(var(--primary))',
    'hsl(var(--secondary))',
  ],
};

// Bar Chart Component
export const BarChart: React.FC<ChartProps> = ({
  data,
  title,
  description,
  height = 300,
  className,
  interactive = true,
  theme = 'university',
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const colors = colorSchemes[theme];
  
  const maxValue = Math.max(...data.map(d => d.value));
  const normalizedData = data.map((item, index) => ({
    ...item,
    normalizedValue: (item.value / maxValue) * 0.8, // 80% of container height
    color: item.color || colors[index % colors.length],
  }));

  return (
    <Card className={cn('glass-card hover-lift', className)}>
      <CardHeader>
        {title && <CardTitle className="text-gradient">{title}</CardTitle>}
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="relative" style={{ height: `${height}px` }}>
          <div className="flex items-end justify-center h-full space-x-2 px-4">
            {normalizedData.map((item, index) => (
              <div key={item.label} className="flex flex-col items-center flex-1 max-w-16">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${item.normalizedValue * height}px` }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  className={cn(
                    'w-full rounded-t-md cursor-pointer transition-all duration-200',
                    interactive && 'hover:brightness-110 hover:shadow-lg'
                  )}
                  style={{ backgroundColor: item.color }}
                  onMouseEnter={() => interactive && setHoveredIndex(index)}
                  onMouseLeave={() => interactive && setHoveredIndex(null)}
                />
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 + 0.3 }}
                  className="mt-2 text-center"
                >
                  <div className="text-xs font-medium text-foreground truncate">
                    {item.label}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {item.value.toLocaleString()}
                  </div>
                </motion.div>
              </div>
            ))}
          </div>

          {/* Hover tooltip */}
          <AnimatePresence>
            {hoveredIndex !== null && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute top-4 right-4 bg-popover border border-border rounded-lg p-3 shadow-lg z-10"
              >
                <div className="text-sm font-medium">
                  {normalizedData[hoveredIndex]?.label}
                </div>
                <div className="text-xl font-bold text-primary">
                  {normalizedData[hoveredIndex]?.value.toLocaleString()}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
};

// Pie Chart Component (simplified)
export const PieChart: React.FC<ChartProps> = ({
  data,
  title,
  description,
  className,
  theme = 'university',
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const colors = colorSchemes[theme];
  
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  const segments = data.map((item, index) => {
    const percentage = (item.value / total) * 100;
    return {
      ...item,
      percentage,
      color: item.color || colors[index % colors.length],
    };
  });

  return (
    <Card className={cn('glass-card hover-lift', className)}>
      <CardHeader>
        {title && <CardTitle className="text-gradient">{title}</CardTitle>}
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {segments.map((segment, index) => (
            <motion.div
              key={segment.label}
              className={cn(
                'flex items-center justify-between p-3 rounded-lg transition-all duration-200',
                'hover:bg-muted/50 cursor-pointer',
                hoveredIndex === index && 'bg-muted shadow-sm scale-105'
              )}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{ backgroundColor: segment.color }}
                />
                <div>
                  <div className="font-medium">{segment.label}</div>
                  <div className="text-sm text-muted-foreground">
                    {segment.percentage.toFixed(1)}%
                  </div>
                </div>
              </div>
              <div className="text-lg font-bold">
                {segment.value.toLocaleString()}
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

// DataTable Component with interactive features
export interface DataTableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: any) => React.ReactNode;
}

export interface DataTableProps {
  data: Record<string, any>[];
  columns: DataTableColumn[];
  title?: string;
  description?: string;
  className?: string;
  searchable?: boolean;
  sortable?: boolean;
  paginated?: boolean;
  pageSize?: number;
}

export const DataTable: React.FC<DataTableProps> = ({
  data,
  columns,
  title,
  description,
  className,
  searchable = true,
  sortable = true,
  paginated = true,
  pageSize = 10,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortColumn, setSortColumn] = useState<string>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);

  // Filter data based on search term
  const filteredData = searchTerm
    ? data.filter(row =>
        Object.values(row).some(value =>
          value?.toString().toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    : data;

  // Sort data
  const sortedData = sortColumn
    ? [...filteredData].sort((a, b) => {
        const aValue = a[sortColumn];
        const bValue = b[sortColumn];
        const multiplier = sortDirection === 'asc' ? 1 : -1;
        
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return (aValue - bValue) * multiplier;
        }
        
        return aValue?.toString().localeCompare(bValue?.toString()) * multiplier;
      })
    : filteredData;

  // Paginate data
  const totalPages = Math.ceil(sortedData.length / pageSize);
  const paginatedData = paginated
    ? sortedData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : sortedData;

  const handleSort = (columnKey: string) => {
    if (!sortable) return;
    
    if (sortColumn === columnKey) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
  };

  return (
    <Card className={cn('glass-card', className)}>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            {title && <CardTitle className="text-gradient">{title}</CardTitle>}
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          
          {searchable && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-64"
            >
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
              />
            </motion.div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-border">
              <tr>
                {columns.map((column, index) => (
                  <motion.th
                    key={column.key}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={cn(
                      'px-6 py-3 text-left text-sm font-medium text-muted-foreground',
                      column.sortable && sortable && 'cursor-pointer hover:text-foreground transition-colors',
                      sortColumn === column.key && 'text-primary'
                    )}
                    onClick={() => column.sortable && handleSort(column.key)}
                  >
                    <div className="flex items-center gap-1">
                      {column.label}
                      {column.sortable && sortable && sortColumn === column.key && (
                        <motion.span
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                        >
                          {sortDirection === 'asc' ? '↑' : '↓'}
                        </motion.span>
                      )}
                    </div>
                  </motion.th>
                ))}
              </tr>
            </thead>
            
            <tbody>
              {paginatedData.map((row, rowIndex) => (
                <motion.tr
                  key={rowIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: rowIndex * 0.02 }}
                  className="border-b border-border hover:bg-muted/30 transition-colors"
                >
                  {columns.map((column) => (
                    <td key={column.key} className="px-6 py-4 text-sm">
                      {column.render
                        ? column.render(row[column.key], row)
                        : row[column.key]?.toString() || '—'
                      }
                    </td>
                  ))}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {paginated && totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-between px-6 py-4 border-t border-border"
          >
            <div className="text-sm text-muted-foreground">
              Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, sortedData.length)} of {sortedData.length} results
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm border border-border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-muted transition-colors"
              >
                Previous
              </button>
              
              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={cn(
                        'px-3 py-1 text-sm border border-border rounded transition-colors',
                        currentPage === page
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-muted'
                      )}
                    >
                      {page}
                    </button>
                  );
                })}
              </div>
              
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-sm border border-border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-muted transition-colors"
              >
                Next
              </button>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
};

export { BarChart as Chart };
export default BarChart;
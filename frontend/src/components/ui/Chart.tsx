import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSpring, useTransition, animated as SpringAnimated } from '@react-spring/web';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

// Chart data types
export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
  metadata?: Record<string, any>;
}

export interface ChartProps {
  data: ChartDataPoint[];
  title?: string;
  description?: string;
  type?: 'bar' | 'line' | 'pie' | 'area';
  height?: number;
  width?: number;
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
  animated = true,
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

  // Spring animations for bars
  const barTransitions = useTransition(normalizedData, {
    from: { height: 0, opacity: 0 },
    enter: (item, index) => ({ 
      height: item.normalizedValue * height, 
      opacity: 1,
      delay: animated ? index * 100 : 0,
    }),
    update: (item) => ({ height: item.normalizedValue * height }),
    config: { tension: 280, friction: 60 },
  });

  // Hover effects
  const containerSpring = useSpring({
    transform: hoveredIndex !== null ? 'scale(1.02)' : 'scale(1)',
    config: { tension: 300, friction: 30 },
  });

  return (
    <Card className={cn('glass-card hover-lift', className)}>
      <CardHeader>
        {title && <CardTitle className="text-gradient">{title}</CardTitle>}
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <SpringAnimated.div
          style={{
            ...containerSpring,
            height: `${height}px`
          }}
          className="relative"
        >
          <div className="flex items-end justify-center h-full space-x-2 px-4">
            {barTransitions((style, item, _, index) => (
              <div key={item.label} className="flex flex-col items-center flex-1 max-w-16">
                <SpringAnimated.div
                  className={cn(
                    'w-full rounded-t-md cursor-pointer transition-all duration-200',
                    interactive && 'hover:brightness-110 hover:shadow-lg'
                  )}
                  onMouseEnter={() => interactive && setHoveredIndex(index)}
                  onMouseLeave={() => interactive && setHoveredIndex(null)}
                  style={{
                    backgroundColor: item.color,
                    boxShadow: hoveredIndex === index ? `0 4px 20px ${item.color}40` : 'none',
                    ...style,
                  }}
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
        </SpringAnimated.div>
      </CardContent>
    </Card>
  );
};

// Pie Chart Component
export const PieChart: React.FC<ChartProps> = ({
  data,
  title,
  description,
  width = 200,
  height = 200,
  className,
  animated = true,
  interactive = true,
  theme = 'university',
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const colors = colorSchemes[theme];
  
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let cumulativeAngle = 0;

  const segments = data.map((item, index) => {
    const percentage = (item.value / total) * 100;
    const angle = (item.value / total) * 360;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + angle;
    cumulativeAngle += angle;

    return {
      ...item,
      percentage,
      startAngle,
      endAngle,
      color: item.color || colors[index % colors.length],
    };
  });

  const radius = Math.min(width, height) / 2 - 10;
  const centerX = width / 2;
  const centerY = height / 2;

  // Function to create SVG path for pie segment
  const createPath = (startAngle: number, endAngle: number, outerRadius: number) => {
    const startAngleRad = (startAngle - 90) * (Math.PI / 180);
    const endAngleRad = (endAngle - 90) * (Math.PI / 180);
    
    const x1 = centerX + outerRadius * Math.cos(startAngleRad);
    const y1 = centerY + outerRadius * Math.sin(startAngleRad);
    const x2 = centerX + outerRadius * Math.cos(endAngleRad);
    const y2 = centerY + outerRadius * Math.sin(endAngleRad);
    
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    
    return `M ${centerX} ${centerY} L ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
  };

  return (
    <Card className={cn('glass-card hover-lift', className)}>
      <CardHeader>
        {title && <CardTitle className="text-gradient">{title}</CardTitle>}
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="flex flex-col lg:flex-row items-center gap-6">
          <motion.div
            initial={animated ? { scale: 0, rotate: -180 } : {}}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, type: 'spring' }}
          >
            <svg width={width} height={height} className="drop-shadow-lg">
              {segments.map((segment, index) => {
                const currentRadius = hoveredIndex === index ? radius + 5 : radius;
                
                return (
                  <motion.path
                    key={segment.label}
                    d={createPath(segment.startAngle, segment.endAngle, currentRadius)}
                    fill={segment.color}
                    stroke="white"
                    strokeWidth="2"
                    className={cn(
                      'transition-all duration-200',
                      interactive && 'cursor-pointer hover:brightness-110'
                    )}
                    onMouseEnter={() => interactive && setHoveredIndex(index)}
                    onMouseLeave={() => interactive && setHoveredIndex(null)}
                    style={{
                      filter: hoveredIndex === index ? `drop-shadow(0 4px 8px ${segment.color}60)` : 'none',
                    }}
                    initial={animated ? { pathLength: 0 } : {}}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                  />
                );
              })}
            </svg>
          </motion.div>

          {/* Legend */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-2"
          >
            {segments.map((segment, index) => (
              <motion.div
                key={segment.label}
                className={cn(
                  'flex items-center gap-3 p-2 rounded-md transition-all duration-200',
                  interactive && 'cursor-pointer hover:bg-muted/50',
                  hoveredIndex === index && 'bg-muted shadow-sm'
                )}
                onMouseEnter={() => interactive && setHoveredIndex(index)}
                onMouseLeave={() => interactive && setHoveredIndex(null)}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
              >
                <div
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{ backgroundColor: segment.color }}
                />
                <div className="flex-1">
                  <div className="text-sm font-medium">{segment.label}</div>
                  <div className="text-xs text-muted-foreground">
                    {segment.value.toLocaleString()} ({segment.percentage.toFixed(1)}%)
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </CardContent>
    </Card>
  );
};

// Line Chart Component
export const LineChart: React.FC<ChartProps> = ({
  data,
  title,
  description,
  height = 300,
  className,
  animated = true,
  interactive = true,
  theme = 'university',
}) => {
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const colors = colorSchemes[theme];
  
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const valueRange = maxValue - minValue;
  
  const normalizedData = data.map((item) => {
    const normalizedValue = valueRange === 0 ? 0.5 : (item.value - minValue) / valueRange;
    return {
      ...item,
      normalizedValue: 1 - normalizedValue, // Invert for SVG coordinates
      color: item.color || colors[0],
    };
  });

  const width = 400;
  const padding = 40;
  const chartWidth = width - 2 * padding;
  const chartHeight = height - 2 * padding;

  // Create path for line
  const pathData = normalizedData
    .map((point, index) => {
      const x = padding + (index / (normalizedData.length - 1)) * chartWidth;
      const y = padding + point.normalizedValue * chartHeight;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');

  // Create area path
  const areaData = pathData + 
    ` L ${padding + chartWidth} ${padding + chartHeight} L ${padding} ${padding + chartHeight} Z`;

  return (
    <Card className={cn('glass-card hover-lift', className)}>
      <CardHeader>
        {title && <CardTitle className="text-gradient">{title}</CardTitle>}
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative"
        >
          <svg width={width} height={height} className="overflow-visible">
            {/* Grid lines */}
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="hsl(var(--border))"
                  strokeWidth="0.5"
                  opacity="0.3"
                />
              </pattern>
            </defs>
            
            <rect
              x={padding}
              y={padding}
              width={chartWidth}
              height={chartHeight}
              fill="url(#grid)"
            />

            {/* Area fill */}
            <motion.path
              d={areaData}
              fill={`url(#gradient-${theme})`}
              opacity="0.1"
              initial={animated ? { pathLength: 0 } : {}}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
            />

            {/* Line */}
            <motion.path
              d={pathData}
              fill="none"
              stroke={colors[0]}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={animated ? { pathLength: 0 } : {}}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, ease: 'easeInOut' }}
              className="filter drop-shadow-sm"
            />

            {/* Data points */}
            {normalizedData.map((point, index) => {
              const x = padding + (index / (normalizedData.length - 1)) * chartWidth;
              const y = padding + point.normalizedValue * chartHeight;
              
              return (
                <motion.circle
                  key={point.label}
                  cx={x}
                  cy={y}
                  r={hoveredPoint === index ? 8 : 5}
                  fill={colors[0]}
                  stroke="white"
                  strokeWidth="2"
                  className={cn(
                    'transition-all duration-200',
                    interactive && 'cursor-pointer hover:drop-shadow-lg'
                  )}
                  onMouseEnter={() => interactive && setHoveredPoint(index)}
                  onMouseLeave={() => interactive && setHoveredPoint(null)}
                  initial={animated ? { scale: 0 } : {}}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1.2 + index * 0.1 }}
                  whileHover={{ scale: 1.2 }}
                />
              );
            })}

            {/* Gradient definitions */}
            <defs>
              <linearGradient id={`gradient-${theme}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={colors[0]} stopOpacity="0.3" />
                <stop offset="100%" stopColor={colors[0]} stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>

          {/* Hover tooltip */}
          <AnimatePresence>
            {hoveredPoint !== null && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute bg-popover border border-border rounded-lg p-3 shadow-lg z-10 pointer-events-none"
                style={{
                  left: padding + (hoveredPoint / (normalizedData.length - 1)) * chartWidth,
                  top: padding + normalizedData[hoveredPoint].normalizedValue * chartHeight - 60,
                  transform: 'translateX(-50%)',
                }}
              >
                <div className="text-sm font-medium">
                  {normalizedData[hoveredPoint]?.label}
                </div>
                <div className="text-lg font-bold text-primary">
                  {normalizedData[hoveredPoint]?.value.toLocaleString()}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </CardContent>
    </Card>
  );
};

export { BarChart as Chart };
export default BarChart;
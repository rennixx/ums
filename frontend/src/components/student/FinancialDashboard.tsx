import React, { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useStudentStore } from '@/stores/studentStore'
import { mockAPI } from '@/lib/queryClient'
import { cn } from '@/lib/utils'
import { 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts'

// Types
interface FinancialRecord {
  id: string
  type: 'tuition' | 'fees' | 'housing' | 'meal_plan' | 'books' | 'misc'
  description: string
  amount: number
  dueDate: string
  status: 'paid' | 'pending' | 'overdue' | 'partial'
  paymentDate?: string
  semester: string
  installments?: {
    id: string
    amount: number
    dueDate: string
    status: 'paid' | 'pending' | 'overdue'
  }[]
}

// Utility functions
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

const getTypeIcon = (type: string): string => {
  switch (type) {
    case 'tuition': return '🎓'
    case 'fees': return '📋'
    case 'housing': return '🏠'
    case 'meal_plan': return '🍽️'
    case 'books': return '📚'
    case 'misc': return '📝'
    default: return '💰'
  }
}

// Animated Counter Component
interface AnimatedCounterProps {
  value: number
  duration?: number
  prefix?: string
  suffix?: string
}

const AnimatedCounter: React.FC<AnimatedCounterProps> = ({ 
  value, 
  duration = 2, 
  prefix = '', 
  suffix = '' 
}) => {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let start = 0
    const end = value
    const increment = end / (duration * 60)
    
    const timer = setInterval(() => {
      start += increment
      if (start >= end) {
        setCount(end)
        clearInterval(timer)
      } else {
        setCount(start)
      }
    }, 1000 / 60)

    return () => clearInterval(timer)
  }, [value, duration])

  return (
    <span>
      {prefix}{formatCurrency(count)}{suffix}
    </span>
  )
}

// Payment Card Component
interface PaymentCardProps {
  record: FinancialRecord
  onPayment: (recordId: string, amount: number) => void
  isProcessing: boolean
}

const PaymentCard: React.FC<PaymentCardProps> = ({ record, onPayment, isProcessing }) => {
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState(record.amount)
  const [isAnimating, setIsAnimating] = useState(false)

  const handlePayment = async () => {
    setIsAnimating(true)
    await onPayment(record.id, paymentAmount)
    setShowPaymentForm(false)
    setIsAnimating(false)
  }

  const getProgressPercentage = () => {
    if (record.status === 'paid') return 100
    if (record.status === 'partial' && record.installments) {
      const paidInstallments = record.installments.filter(i => i.status === 'paid')
      return (paidInstallments.length / record.installments.length) * 100
    }
    return 0
  }

  const remainingAmount = record.status === 'partial' && record.installments
    ? record.installments.filter(i => i.status !== 'paid').reduce((sum, i) => sum + i.amount, 0)
    : record.amount

  return (
    <motion.div
      className="relative group"
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, type: "spring", bounce: 0.3 }}
      whileHover={{ scale: 1.02 }}
      layout
    >
      {/* Payment Success Animation */}
      <AnimatePresence>
        {isAnimating && (
          <motion.div
            className="absolute inset-0 bg-green-500/20 rounded-2xl border-2 border-green-500 z-20 flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.2 }}
            transition={{ duration: 1 }}
          >
            <motion.div
              className="text-6xl"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", bounce: 0.6, delay: 0.2 }}
            >
              ✅
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={cn(
        'p-6 rounded-2xl backdrop-blur-xl border transition-all duration-500',
        'bg-gradient-to-br from-background/80 to-background/40',
        'border-border/20 shadow-xl',
        'group-hover:border-primary/30 group-hover:shadow-2xl'
      )}>
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{getTypeIcon(record.type)}</span>
            <div>
              <h3 className="font-bold text-lg text-foreground">
                {record.description}
              </h3>
              <p className="text-sm text-muted-foreground">
                {record.semester} • Due: {new Date(record.dueDate).toLocaleDateString()}
              </p>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-2xl font-bold text-foreground">
              {formatCurrency(record.amount)}
            </div>
            <div className={cn(
              "text-sm font-semibold px-2 py-1 rounded-full",
              record.status === 'paid' && 'bg-green-500/20 text-green-600',
              record.status === 'pending' && 'bg-yellow-500/20 text-yellow-600',
              record.status === 'overdue' && 'bg-red-500/20 text-red-600',
              record.status === 'partial' && 'bg-blue-500/20 text-blue-600'
            )}>
              {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Payment Progress</span>
            <span className="font-semibold">{getProgressPercentage().toFixed(0)}%</span>
          </div>
          
          <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
            <motion.div
              className={cn(
                "h-full rounded-full transition-all duration-1000",
                record.status === 'paid' ? 'bg-green-500' :
                record.status === 'partial' ? 'bg-blue-500' :
                record.status === 'overdue' ? 'bg-red-500' :
                'bg-yellow-500'
              )}
              initial={{ width: 0 }}
              animate={{ width: `${getProgressPercentage()}%` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Installments */}
        {record.installments && record.installments.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-semibold text-foreground mb-2">Installments</h4>
            <div className="grid grid-cols-2 gap-2">
              {record.installments.map((installment, index) => (
                <motion.div
                  key={installment.id}
                  className={cn(
                    "p-2 rounded-lg text-xs border",
                    installment.status === 'paid' && 'bg-green-500/10 border-green-500/20',
                    installment.status === 'pending' && 'bg-yellow-500/10 border-yellow-500/20',
                    installment.status === 'overdue' && 'bg-red-500/10 border-red-500/20'
                  )}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <div className="font-semibold">{formatCurrency(installment.amount)}</div>
                  <div className="text-muted-foreground">
                    Due: {new Date(installment.dueDate).toLocaleDateString()}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {record.status !== 'paid' && (
          <div className="space-y-3">
            {!showPaymentForm ? (
              <motion.button
                className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-semibold transition-all"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowPaymentForm(true)}
              >
                💳 Make Payment
              </motion.button>
            ) : (
              <motion.div
                className="space-y-3 p-4 bg-muted/50 rounded-lg"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 block">
                    Payment Amount
                  </label>
                  <input
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(Number(e.target.value))}
                    max={remainingAmount}
                    className="w-full px-3 py-2 rounded-lg bg-background border border-border/50 focus:border-primary/50 focus:outline-none"
                    placeholder="Enter amount"
                  />
                  <div className="text-xs text-muted-foreground mt-1">
                    Remaining: {formatCurrency(remainingAmount)}
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <motion.button
                    className="flex-1 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition-all disabled:opacity-50"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handlePayment}
                    disabled={isProcessing || paymentAmount <= 0 || paymentAmount > remainingAmount}
                  >
                    {isProcessing ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Processing...
                      </div>
                    ) : (
                      'Confirm Payment'
                    )}
                  </motion.button>
                  <motion.button
                    className="px-4 py-2 bg-muted hover:bg-muted/80 text-foreground rounded-lg transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowPaymentForm(false)}
                  >
                    Cancel
                  </motion.button>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* Paid Indicator */}
        {record.status === 'paid' && (
          <motion.div
            className="flex items-center justify-center gap-2 py-3 bg-green-500/10 text-green-600 rounded-lg"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", bounce: 0.6 }}
          >
            <span className="text-lg">✓</span>
            <span className="font-semibold">Payment Complete</span>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

// Financial Overview Component
interface FinancialOverviewProps {
  records: FinancialRecord[]
}

const FinancialOverview: React.FC<FinancialOverviewProps> = ({ records }) => {
  const financialStats = useMemo(() => {
    const totalAmount = records.reduce((sum, record) => sum + record.amount, 0)
    const paidAmount = records
      .filter(record => record.status === 'paid')
      .reduce((sum, record) => sum + record.amount, 0)
    const pendingAmount = records
      .filter(record => record.status === 'pending')
      .reduce((sum, record) => sum + record.amount, 0)
    const overdueAmount = records
      .filter(record => record.status === 'overdue')
      .reduce((sum, record) => sum + record.amount, 0)
    
    return {
      totalAmount,
      paidAmount,
      pendingAmount,
      overdueAmount,
      remainingAmount: totalAmount - paidAmount
    }
  }, [records])

  // Prepare chart data
  const pieData = [
    { name: 'Paid', value: financialStats.paidAmount, color: '#10b981' },
    { name: 'Pending', value: financialStats.pendingAmount, color: '#f59e0b' },
    { name: 'Overdue', value: financialStats.overdueAmount, color: '#ef4444' },
  ].filter(item => item.value > 0)

  const barData = records.reduce((acc, record) => {
    const existing = acc.find(item => item.type === record.type)
    if (existing) {
      existing.amount += record.amount
    } else {
      acc.push({
        type: record.type.replace('_', ' '),
        amount: record.amount,
        icon: getTypeIcon(record.type)
      })
    }
    return acc
  }, [] as any[])

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-blue-600 text-sm font-semibold mb-1">Total Amount</div>
          <div className="text-2xl font-bold text-foreground">
            <AnimatedCounter value={financialStats.totalAmount} />
          </div>
        </motion.div>

        <motion.div
          className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="text-green-600 text-sm font-semibold mb-1">Paid</div>
          <div className="text-2xl font-bold text-foreground">
            <AnimatedCounter value={financialStats.paidAmount} />
          </div>
        </motion.div>

        <motion.div
          className="p-4 rounded-xl bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border border-yellow-500/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="text-yellow-600 text-sm font-semibold mb-1">Pending</div>
          <div className="text-2xl font-bold text-foreground">
            <AnimatedCounter value={financialStats.pendingAmount} />
          </div>
        </motion.div>

        <motion.div
          className="p-4 rounded-xl bg-gradient-to-br from-red-500/10 to-red-600/5 border border-red-500/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <div className="text-red-600 text-sm font-semibold mb-1">Overdue</div>
          <div className="text-2xl font-bold text-foreground">
            <AnimatedCounter value={financialStats.overdueAmount} />
          </div>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Status Pie Chart */}
        <motion.div
          className="p-6 rounded-2xl backdrop-blur-xl border border-border/20 bg-background/60"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <h3 className="text-lg font-semibold text-foreground mb-4">Payment Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: any) => [formatCurrency(value), 'Amount']}
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Expense Breakdown Bar Chart */}
        <motion.div
          className="p-6 rounded-2xl backdrop-blur-xl border border-border/20 bg-background/60"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <h3 className="text-lg font-semibold text-foreground mb-4">Expense Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="type" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickFormatter={(value) => formatCurrency(value)}
              />
              <Tooltip 
                formatter={(value: any) => [formatCurrency(value), 'Amount']}
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Bar 
                dataKey="amount" 
                fill="hsl(var(--primary))"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  )
}

// Main Financial Dashboard Component
export const FinancialDashboard: React.FC = () => {
  const [selectedSemester, setSelectedSemester] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  
  const { addNotification } = useStudentStore()
  const queryClient = useQueryClient()

  // Queries
  const { data: financialRecords = [], isLoading } = useQuery({
    queryKey: ['financial-records'],
    queryFn: mockAPI.getFinancialRecords,
  })

  // Mutations
  const paymentMutation = useMutation({
    mutationFn: ({ recordId, amount }: { recordId: string, amount: number }) => 
      mockAPI.makePayment(recordId, amount),
    onSuccess: () => {
      addNotification({
        type: 'success',
        title: 'Payment Successful!',
        message: 'Your payment has been processed successfully.',
        timestamp: new Date().toISOString(),
        read: false,
      })
      queryClient.invalidateQueries({ queryKey: ['financial-records'] })
    },
    onError: () => {
      addNotification({
        type: 'error',
        title: 'Payment Failed',
        message: 'There was an error processing your payment.',
        timestamp: new Date().toISOString(),
        read: false,
      })
    },
  })

  // Filter records
  const filteredRecords = useMemo(() => {
    return financialRecords.filter((record: FinancialRecord) => {
      const matchesSemester = selectedSemester === 'all' || record.semester === selectedSemester
      const matchesStatus = filterStatus === 'all' || record.status === filterStatus
      return matchesSemester && matchesStatus
    })
  }, [financialRecords, selectedSemester, filterStatus])

  const semesters = ['all', ...new Set(financialRecords.map((record: FinancialRecord) => record.semester))]
  const statuses = ['all', 'pending', 'paid', 'overdue', 'partial']

  const handlePayment = async (recordId: string, amount: number) => {
    paymentMutation.mutate({ recordId, amount })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="w-16 h-16 mx-auto mb-4 relative">
            <div className="w-full h-full border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            <div className="absolute inset-2 border-4 border-secondary/30 border-b-secondary rounded-full animate-spin" 
                 style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
          </div>
          <h2 className="text-xl font-semibold text-foreground">Loading financial data...</h2>
          <p className="text-muted-foreground">Calculating your financial overview</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent mb-4">
            Financial Dashboard 💰
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Manage your finances with detailed insights and easy payment options
          </p>
        </motion.div>

        {/* Controls */}
        <motion.div
          className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Semester:</span>
              <select
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
                className="px-3 py-2 rounded-lg bg-background/50 backdrop-blur-sm border border-border/50 focus:border-primary/50 focus:outline-none"
              >
                {semesters.map((semester) => (
                  <option key={semester} value={semester}>
                    {semester === 'all' ? 'All Semesters' : semester}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Status:</span>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 rounded-lg bg-background/50 backdrop-blur-sm border border-border/50 focus:border-primary/50 focus:outline-none"
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status === 'all' ? 'All Statuses' : status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        {/* Financial Overview */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <FinancialOverview records={filteredRecords} />
        </motion.div>

        {/* Payment Cards */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <AnimatePresence mode="popLayout">
            {filteredRecords.map((record: FinancialRecord) => (
              <PaymentCard
                key={record.id}
                record={record}
                onPayment={handlePayment}
                isProcessing={paymentMutation.isPending}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Empty State */}
        {filteredRecords.length === 0 && (
          <motion.div
            className="text-center py-16"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-6xl mb-4">💳</div>
            <h3 className="text-2xl font-semibold mb-2">No financial records found</h3>
            <p className="text-muted-foreground">
              No financial records match your current filters
            </p>
          </motion.div>
        )}
      </div>
    </div>
  )
}
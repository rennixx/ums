import { motion } from 'framer-motion';
import { BarChart, PieChart, DataTable } from '@/components/ui/DataVisualization';
import { Card } from '@/components/ui/card';

// Sample data for university analytics
const enrollmentData = [
  { label: 'Engineering', value: 2847, color: 'hsl(var(--university-primary))' },
  { label: 'Business', value: 2156, color: 'hsl(var(--university-accent))' },
  { label: 'Sciences', value: 1923, color: 'hsl(var(--primary))' },
  { label: 'Liberal Arts', value: 1654, color: 'hsl(var(--secondary))' },
  { label: 'Medicine', value: 987, color: 'hsl(var(--muted))' },
];

const semesterGrades = [
  { label: 'A', value: 1245 },
  { label: 'B', value: 2156 },
  { label: 'C', value: 1876 },
  { label: 'D', value: 543 },
  { label: 'F', value: 234 },
];

const studentData = [
  {
    id: 'ST001',
    name: 'John Doe',
    email: 'john.doe@university.edu',
    department: 'Engineering',
    gpa: 3.85,
    credits: 128,
    status: 'Active',
    enrollmentDate: '2021-08-15',
  },
  {
    id: 'ST002',
    name: 'Jane Smith',
    email: 'jane.smith@university.edu',
    department: 'Business',
    gpa: 3.92,
    credits: 135,
    status: 'Active',
    enrollmentDate: '2020-08-20',
  },
  {
    id: 'ST003',
    name: 'Mike Johnson',
    email: 'mike.johnson@university.edu',
    department: 'Sciences',
    gpa: 3.67,
    credits: 98,
    status: 'Active',
    enrollmentDate: '2022-01-10',
  },
  {
    id: 'ST004',
    name: 'Sarah Wilson',
    email: 'sarah.wilson@university.edu',
    department: 'Liberal Arts',
    gpa: 3.78,
    credits: 112,
    status: 'Active',
    enrollmentDate: '2021-08-15',
  },
  {
    id: 'ST005',
    name: 'David Brown',
    email: 'david.brown@university.edu',
    department: 'Medicine',
    gpa: 3.95,
    credits: 156,
    status: 'Graduated',
    enrollmentDate: '2019-08-25',
  },
];

const tableColumns = [
  { key: 'id', label: 'Student ID', sortable: true },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'department', label: 'Department', sortable: true },
  { 
    key: 'gpa', 
    label: 'GPA', 
    sortable: true,
    render: (value: number) => (
      <span className={`font-medium ${value >= 3.5 ? 'text-green-600' : value >= 3.0 ? 'text-yellow-600' : 'text-red-600'}`}>
        {value.toFixed(2)}
      </span>
    )
  },
  { key: 'credits', label: 'Credits', sortable: true },
  { 
    key: 'status', 
    label: 'Status', 
    sortable: true,
    render: (value: string) => (
      <span className={`px-2 py-1 rounded text-xs font-medium ${
        value === 'Active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
        value === 'Graduated' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
        'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
      }`}>
        {value}
      </span>
    )
  },
];

export const DataVisualizationDemo = () => {
  return (
    <div className="p-6 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <h1 className="text-4xl font-bold text-gradient">
          Data Visualization & Analytics
        </h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Interactive charts, tables, and analytics powered by cutting-edge animations and premium visual effects.
          Experience smooth transitions, 3D hover effects, and real-time data insights.
        </p>
      </motion.div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <BarChart
            data={enrollmentData}
            title="Student Enrollment by Department"
            description="Active student enrollment across university departments"
            height={350}
            theme="university"
            interactive={true}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <PieChart
            data={semesterGrades}
            title="Grade Distribution"
            description="Current semester grade distribution"
            theme="primary"
          />
        </motion.div>
      </div>

      {/* Data Table Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <DataTable
          data={studentData}
          columns={tableColumns}
          title="Student Management System"
          description="Interactive student data table with search, sort, and pagination"
          searchable={true}
          sortable={true}
          paginated={true}
          pageSize={5}
        />
      </motion.div>

      {/* Features Showcase */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12"
      >
        <Card className="glass-card hover-glow text-center p-6">
          <div className="text-3xl mb-3">📊</div>
          <h3 className="font-semibold mb-2">Interactive Charts</h3>
          <p className="text-sm text-muted-foreground">
            Hover effects, tooltips, and smooth animations for engaging data exploration
          </p>
        </Card>

        <Card className="glass-card hover-glow text-center p-6">
          <div className="text-3xl mb-3">🔍</div>
          <h3 className="font-semibold mb-2">Smart Search</h3>
          <p className="text-sm text-muted-foreground">
            Real-time search across all data fields with instant filtering
          </p>
        </Card>

        <Card className="glass-card hover-glow text-center p-6">
          <div className="text-3xl mb-3">📈</div>
          <h3 className="font-semibold mb-2">Dynamic Sorting</h3>
          <p className="text-sm text-muted-foreground">
            Multi-column sorting with visual indicators and smooth transitions
          </p>
        </Card>

        <Card className="glass-card hover-glow text-center p-6">
          <div className="text-3xl mb-3">🎨</div>
          <h3 className="font-semibold mb-2">Premium Design</h3>
          <p className="text-sm text-muted-foreground">
            University-branded color schemes with glass morphism effects
          </p>
        </Card>
      </motion.div>

      {/* Performance Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <Card className="glass-card text-center p-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1.2, type: 'spring' }}
            className="text-4xl font-bold text-primary mb-2"
          >
            98%
          </motion.div>
          <h3 className="font-semibold mb-1">Performance Score</h3>
          <p className="text-sm text-muted-foreground">
            Optimized rendering with GPU acceleration
          </p>
        </Card>

        <Card className="glass-card text-center p-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1.4, type: 'spring' }}
            className="text-4xl font-bold text-university-accent mb-2"
          >
            {"<60ms"}
          </motion.div>
          <h3 className="font-semibold mb-1">Animation Latency</h3>
          <p className="text-sm text-muted-foreground">
            Buttery smooth 60fps animations
          </p>
        </Card>

        <Card className="glass-card text-center p-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1.6, type: 'spring' }}
            className="text-4xl font-bold text-secondary mb-2"
          >
            A+
          </motion.div>
          <h3 className="font-semibold mb-1">Accessibility</h3>
          <p className="text-sm text-muted-foreground">
            WCAG 2.1 AA compliant with full keyboard navigation
          </p>
        </Card>
      </motion.div>
    </div>
  );
};
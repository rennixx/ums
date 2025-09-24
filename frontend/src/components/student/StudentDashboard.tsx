import React, { useRef, useMemo } from 'react'
import { motion, useTransform, useScroll } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { useStudentStore } from '@/stores/studentStore'
import { mockAPI } from '@/lib/queryClient'
import { cn } from '@/lib/utils'

// Animated Counter Component
interface AnimatedCounterProps {
  from: number
  to: number
  duration?: number
  className?: string
}

const AnimatedCounter: React.FC<AnimatedCounterProps> = ({ 
  from, 
  to, 
  duration = 2, 
  className 
}) => {
  const [count, setCount] = React.useState(from)
  
  React.useEffect(() => {
    const increment = (to - from) / (duration * 60) // 60fps
    const timer = setInterval(() => {
      setCount(current => {
        const next = current + increment
        if ((increment > 0 && next >= to) || (increment < 0 && next <= to)) {
          clearInterval(timer)
          return to
        }
        return next
      })
    }, 1000 / 60)
    
    return () => clearInterval(timer)
  }, [from, to, duration])
  
  return (
    <span className={className}>
      {Math.round(count * 100) / 100}
    </span>
  )
}

// Floating Particle Component
const FloatingParticle: React.FC<{ delay: number; x: number; y: number }> = ({ delay, x, y }) => {
  return (
    <motion.div
      className="absolute w-2 h-2 bg-gradient-to-r from-primary/30 to-secondary/30 rounded-full"
      style={{ left: `${x}%`, top: `${y}%` }}
      animate={{
        y: [0, -20, 0],
        opacity: [0.3, 0.8, 0.3],
        scale: [1, 1.2, 1],
      }}
      transition={{
        duration: 3,
        delay,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    />
  )
}

// Achievement Badge Component
interface AchievementBadgeProps {
  achievement: {
    id: string
    title: string
    description: string
    icon: string
    rarity: 'common' | 'rare' | 'epic' | 'legendary'
  }
}

const AchievementBadge: React.FC<AchievementBadgeProps> = ({ achievement }) => {
  const rarityColors = {
    common: 'from-gray-400 to-gray-600',
    rare: 'from-blue-400 to-blue-600', 
    epic: 'from-purple-400 to-purple-600',
    legendary: 'from-yellow-400 to-orange-500'
  }

  return (
    <motion.div
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      exit={{ scale: 0, rotate: 180 }}
      className={cn(
        'relative p-4 rounded-2xl bg-gradient-to-br border-2 border-white/20',
        'backdrop-blur-xl shadow-2xl',
        rarityColors[achievement.rarity]
      )}
      whileHover={{ scale: 1.05, y: -5 }}
    >
      <div className="text-center">
        <div className="text-3xl mb-2">{achievement.icon}</div>
        <h3 className="font-bold text-white text-sm">{achievement.title}</h3>
        <p className="text-white/80 text-xs mt-1">{achievement.description}</p>
      </div>
      
      {/* Glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl" />
      
      {/* Sparkle effect for legendary */}
      {achievement.rarity === 'legendary' && (
        <motion.div
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        >
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full"
              style={{
                left: '50%',
                top: '50%',
                transformOrigin: `0 ${20 + i * 5}px`,
                transform: `rotate(${i * 45}deg)`,
              }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1, 0],
              }}
              transition={{
                duration: 2,
                delay: i * 0.2,
                repeat: Infinity,
              }}
            />
          ))}
        </motion.div>
      )}
    </motion.div>
  )
}

// Quick Action Card
interface QuickActionProps {
  icon: string
  title: string
  description: string
  onClick: () => void
  gradient: string
}

const QuickActionCard: React.FC<QuickActionProps> = ({ 
  icon, 
  title, 
  description, 
  onClick, 
  gradient 
}) => {
  return (
    <motion.button
      className={cn(
        'relative p-6 rounded-2xl bg-gradient-to-br border border-white/10',
        'backdrop-blur-xl shadow-lg group cursor-pointer text-left w-full',
        gradient
      )}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
    >
      <div className="relative z-10">
        <div className="text-3xl mb-3">{icon}</div>
        <h3 className="font-bold text-white text-lg mb-1">{title}</h3>
        <p className="text-white/80 text-sm">{description}</p>
      </div>
      
      {/* Hover glow effect */}
      <motion.div
        className="absolute inset-0 bg-white/10 rounded-2xl opacity-0 group-hover:opacity-100"
        transition={{ duration: 0.3 }}
      />
      
      {/* Arrow indicator */}
      <motion.div
        className="absolute top-6 right-6 text-white/60 group-hover:text-white"
        animate={{ x: [0, 4, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        →
      </motion.div>
    </motion.button>
  )
}

// Main Dashboard Component
export const StudentDashboard: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: containerRef })
  
  const { 
    profile, 
    setProfile, 
    enrolledCourses, 
    setActiveView,
    newAchievement,
    celebrationActive 
  } = useStudentStore()

  // Queries
  const { isLoading: profileLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: mockAPI.getProfile,
  })

  React.useEffect(() => {
    mockAPI.getProfile().then(setProfile)
  }, [setProfile])

  useQuery({
    queryKey: ['courses'],
    queryFn: mockAPI.getCourses,
  })

  useQuery({
    queryKey: ['grades'],  
    queryFn: mockAPI.getGrades,
  })

  // Scroll-based animations
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -100])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])

  // Floating particles
  const particles = useMemo(() => 
    Array.from({ length: 15 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 3,
    })), []
  )

  // Sample achievements
  const recentAchievements = [
    {
      id: '1',
      title: 'Dean\'s List',
      description: 'Achieved 3.8+ GPA',
      icon: '🎓',
      rarity: 'epic' as const
    },
    {
      id: '2', 
      title: 'Perfect Attendance',
      description: '30 days streak',
      icon: '📅',
      rarity: 'rare' as const
    },
    {
      id: '3',
      title: 'Study Master',
      description: '100 hours logged',
      icon: '📚',
      rarity: 'legendary' as const
    }
  ]

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="w-16 h-16 mx-auto mb-4">
            <div className="w-full h-full border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
          <h2 className="text-xl font-semibold text-foreground">Loading your dashboard...</h2>
          <p className="text-muted-foreground">Preparing something amazing</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 relative overflow-hidden">
      {/* Floating Particles Background */}
      <div className="fixed inset-0 pointer-events-none">
        {particles.map(particle => (
          <FloatingParticle
            key={particle.id}
            delay={particle.delay}
            x={particle.x}
            y={particle.y}
          />
        ))}
      </div>

      {/* Hero Section */}
      <motion.section 
        className="relative z-10 pt-20 pb-16 px-6"
        style={{ y: heroY, opacity: heroOpacity }}
      >
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {/* Profile Avatar with Glow */}
            <motion.div
              className="relative inline-block mb-6"
              whileHover={{ scale: 1.05 }}
            >
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-secondary p-1 mx-auto">
                <img
                  src={profile?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'}
                  alt={profile?.name}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <motion.div
                className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 blur-xl -z-10"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
            </motion.div>

            <motion.h1
              className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              Welcome back, {profile?.name?.split(' ')[0]}! 👋
            </motion.h1>

            <motion.p
              className="text-xl text-muted-foreground max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              Ready to conquer your academic goals today? Let's make it amazing! ✨
            </motion.p>
          </motion.div>

          {/* Animated Stats Cards */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            {/* GPA Card */}
            <motion.div
              className="glass-card p-6 text-center relative overflow-hidden"
              whileHover={{ scale: 1.02, y: -5 }}
            >
              <div className="text-3xl mb-2">📊</div>
              <h3 className="font-semibold text-lg mb-1">Current GPA</h3>
              <div className="text-3xl font-bold bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent">
                <AnimatedCounter from={0} to={profile?.gpa || 3.85} duration={2} />
              </div>
              <p className="text-sm text-muted-foreground">Out of 4.0</p>
            </motion.div>

            {/* Credits Card */}
            <motion.div
              className="glass-card p-6 text-center relative overflow-hidden"
              whileHover={{ scale: 1.02, y: -5 }}
            >
              <div className="text-3xl mb-2">🎯</div>
              <h3 className="font-semibold text-lg mb-1">Credits</h3>
              <div className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-500 bg-clip-text text-transparent">
                <AnimatedCounter from={0} to={profile?.credits || 96} duration={2} />
                <span className="text-lg">/{profile?.totalCredits || 120}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {Math.round(((profile?.credits || 96) / (profile?.totalCredits || 120)) * 100)}% Complete
              </p>
            </motion.div>

            {/* Courses Card */}
            <motion.div
              className="glass-card p-6 text-center relative overflow-hidden"
              whileHover={{ scale: 1.02, y: -5 }}
            >
              <div className="text-3xl mb-2">📚</div>
              <h3 className="font-semibold text-lg mb-1">Courses</h3>
              <div className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
                <AnimatedCounter from={0} to={enrolledCourses.length} duration={1.5} />
              </div>
              <p className="text-sm text-muted-foreground">This Semester</p>
            </motion.div>

            {/* Achievements Card */}
            <motion.div
              className="glass-card p-6 text-center relative overflow-hidden"
              whileHover={{ scale: 1.02, y: -5 }}
            >
              <div className="text-3xl mb-2">🏆</div>
              <h3 className="font-semibold text-lg mb-1">Achievements</h3>
              <div className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                <AnimatedCounter from={0} to={recentAchievements.length} duration={1.8} />
              </div>
              <p className="text-sm text-muted-foreground">Unlocked</p>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      {/* Quick Actions Grid */}
      <section className="relative z-10 px-6 pb-16">
        <div className="max-w-7xl mx-auto">
          <motion.h2
            className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.0 }}
          >
            Quick Actions ⚡
          </motion.h2>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
          >
            <QuickActionCard
              icon="📖"
              title="Browse Courses"
              description="Discover and enroll in new courses"
              onClick={() => setActiveView('courses')}
              gradient="from-blue-500/80 to-cyan-500/80"
            />
            
            <QuickActionCard
              icon="📅"
              title="View Schedule"
              description="Check your class timetable"
              onClick={() => setActiveView('schedule')}
              gradient="from-purple-500/80 to-pink-500/80"
            />
            
            <QuickActionCard
              icon="📊"
              title="Check Grades"
              description="Review your academic progress"
              onClick={() => setActiveView('grades')}
              gradient="from-green-500/80 to-emerald-500/80"
            />
            
            <QuickActionCard
              icon="💳"
              title="Finances"
              description="Manage payments and billing"
              onClick={() => setActiveView('financial')}
              gradient="from-orange-500/80 to-red-500/80"
            />
          </motion.div>

          {/* Recent Achievements */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.4 }}
          >
            <h3 className="text-2xl font-bold text-center mb-6 bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              Recent Achievements 🏆
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recentAchievements.map((achievement, index) => (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, y: 50, rotate: -10 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  transition={{ duration: 0.6, delay: 1.6 + index * 0.2 }}
                >
                  <AchievementBadge achievement={achievement} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Celebration Animation Overlay */}
      {celebrationActive && (
        <motion.div
          className="fixed inset-0 pointer-events-none z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Confetti-like particles */}
          {[...Array(50)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-5%`,
              }}
              animate={{
                y: ['0vh', '110vh'],
                x: [0, Math.random() * 200 - 100],
                rotate: [0, 360],
                opacity: [1, 0],
              }}
              transition={{
                duration: 3,
                delay: Math.random() * 2,
                ease: "easeOut",
              }}
            />
          ))}
        </motion.div>
      )}

      {/* New Achievement Popup */}
      {newAchievement && (
        <motion.div
          className="fixed top-4 right-4 z-50"
          initial={{ opacity: 0, x: 100, scale: 0.8 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 100, scale: 0.8 }}
          transition={{ duration: 0.5, type: "spring" }}
        >
          <AchievementBadge achievement={newAchievement} />
        </motion.div>
      )}
    </div>
  )
}
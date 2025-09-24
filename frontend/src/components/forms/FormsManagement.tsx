import { motion } from 'framer-motion';
import { StudentEnrollmentForm, CourseRegistrationForm } from '@/components/forms/UniversityForms';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const FormsManagement = () => {
  return (
    <div className="p-6 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <h1 className="text-4xl font-bold text-gradient">
          University Forms
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Access all university forms with advanced validation, real-time feedback, and premium animations.
          Experience our cutting-edge form system designed for academic excellence.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="h-full glass-card hover-lift">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                </svg>
                Student Enrollment
              </CardTitle>
              <CardDescription>
                Complete student enrollment with advanced validation and real-time feedback
              </CardDescription>
            </CardHeader>
            <CardContent>
              <StudentEnrollmentForm />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="h-full glass-card hover-lift">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                Course Registration
              </CardTitle>
              <CardDescription>
                Quick course registration with smart validation and premium UX
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CourseRegistrationForm />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12"
      >
        <Card className="glass-card hover-glow text-center p-6">
          <div className="text-2xl mb-2">⚡</div>
          <h3 className="font-semibold mb-2">Real-time Validation</h3>
          <p className="text-sm text-muted-foreground">
            Instant feedback as you type with sophisticated validation rules
          </p>
        </Card>

        <Card className="glass-card hover-glow text-center p-6">
          <div className="text-2xl mb-2">🎨</div>
          <h3 className="font-semibold mb-2">Premium Animations</h3>
          <p className="text-sm text-muted-foreground">
            Smooth micro-interactions powered by React Spring and Framer Motion
          </p>
        </Card>

        <Card className="glass-card hover-glow text-center p-6">
          <div className="text-2xl mb-2">♿</div>
          <h3 className="font-semibold mb-2">Accessibility First</h3>
          <p className="text-sm text-muted-foreground">
            WCAG 2.1 AA compliant with full keyboard navigation support
          </p>
        </Card>
      </motion.div>
    </div>
  );
};
import { motion } from 'framer-motion';
import { Form, FormField, FormInput, FormTextarea, FormSubmit, FormSchema } from '@/components/ui/Form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

// Student enrollment form example
export const StudentEnrollmentForm = () => {
  const schema: FormSchema = {
    firstName: {
      required: true,
      minLength: 2,
      maxLength: 50,
    },
    lastName: {
      required: true,
      minLength: 2,
      maxLength: 50,
    },
    email: {
      required: true,
      email: true,
    },
    studentId: {
      required: true,
      pattern: /^[A-Z]{2}\d{6}$/,
      custom: (value: string) => {
        if (value && !value.match(/^[A-Z]{2}\d{6}$/)) {
          return 'Student ID must be in format: AB123456';
        }
        return null;
      },
    },
    phone: {
      required: true,
      pattern: /^\+?[\d\s\-\(\)]{10,}$/,
    },
    address: {
      required: true,
      minLength: 10,
      maxLength: 200,
    },
    emergencyContact: {
      required: true,
      minLength: 5,
      maxLength: 100,
    },
    previousEducation: {
      maxLength: 500,
    },
  };

  const initialValues = {
    firstName: '',
    lastName: '',
    email: '',
    studentId: '',
    phone: '',
    address: '',
    emergencyContact: '',
    previousEducation: '',
  };

  const handleSubmit = async (values: Record<string, any>) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log('Form submitted:', values);
    alert('Student enrollment submitted successfully!');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-2xl mx-auto p-6"
    >
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-gradient text-2xl font-bold">
            Student Enrollment
          </CardTitle>
          <CardDescription>
            Complete the form below to enroll a new student in the university system.
            All fields marked with * are required.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form
            schema={schema}
            initialValues={initialValues}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                name="firstName"
                label="First Name"
                required
                description="Enter the student's legal first name"
              >
                <FormInput
                  name="firstName"
                  placeholder="John"
                  className="hover-lift"
                />
              </FormField>

              <FormField
                name="lastName"
                label="Last Name"
                required
                description="Enter the student's legal last name"
              >
                <FormInput
                  name="lastName"
                  placeholder="Doe"
                  className="hover-lift"
                />
              </FormField>
            </div>

            <FormField
              name="email"
              label="Email Address"
              required
              description="University communications will be sent to this email"
            >
              <FormInput
                name="email"
                type="email"
                placeholder="john.doe@university.edu"
                className="hover-lift"
              />
            </FormField>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                name="studentId"
                label="Student ID"
                required
                description="Format: AB123456 (2 letters + 6 numbers)"
              >
                <FormInput
                  name="studentId"
                  placeholder="AB123456"
                  className="hover-lift font-mono"
                  style={{ textTransform: 'uppercase' }}
                />
              </FormField>

              <FormField
                name="phone"
                label="Phone Number"
                required
                description="Include country code if international"
              >
                <FormInput
                  name="phone"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  className="hover-lift"
                />
              </FormField>
            </div>

            <FormField
              name="address"
              label="Home Address"
              required
              description="Full residential address for official records"
            >
              <FormTextarea
                name="address"
                placeholder="123 Main Street, City, State, ZIP Code"
                className="hover-lift"
                rows={3}
              />
            </FormField>

            <FormField
              name="emergencyContact"
              label="Emergency Contact"
              required
              description="Name and phone number of emergency contact person"
            >
              <FormInput
                name="emergencyContact"
                placeholder="Jane Doe - +1 (555) 987-6543"
                className="hover-lift"
              />
            </FormField>

            <FormField
              name="previousEducation"
              label="Previous Education"
              description="Brief description of previous educational background (optional)"
            >
              <FormTextarea
                name="previousEducation"
                placeholder="High School Diploma from ABC High School (2020)..."
                className="hover-lift"
                rows={4}
              />
            </FormField>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex justify-end pt-6 border-t border-border"
            >
              <FormSubmit className="px-8 py-3 text-base font-semibold bg-gradient-to-r from-primary to-university-accent hover:shadow-elevated-xl transition-all duration-300">
                Submit Enrollment
              </FormSubmit>
            </motion.div>
          </Form>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// Course registration form example
export const CourseRegistrationForm = () => {
  const schema: FormSchema = {
    studentId: {
      required: true,
      pattern: /^[A-Z]{2}\d{6}$/,
    },
    courseCode: {
      required: true,
      pattern: /^[A-Z]{2,4}\d{3,4}$/,
    },
    semester: {
      required: true,
    },
    section: {
      required: true,
    },
    notes: {
      maxLength: 300,
    },
  };

  const initialValues = {
    studentId: '',
    courseCode: '',
    semester: '',
    section: '',
    notes: '',
  };

  const handleSubmit = async (values: Record<string, any>) => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log('Course registration:', values);
    alert('Course registration submitted successfully!');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="max-w-lg mx-auto p-6"
    >
      <Card className="glass-card glow">
        <CardHeader>
          <CardTitle className="text-gradient">Course Registration</CardTitle>
          <CardDescription>
            Register for a course in the current academic period.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form
            schema={schema}
            initialValues={initialValues}
            onSubmit={handleSubmit}
          >
            <FormField
              name="studentId"
              label="Student ID"
              required
            >
              <FormInput
                name="studentId"
                placeholder="AB123456"
                className="hover-lift font-mono"
              />
            </FormField>

            <FormField
              name="courseCode"
              label="Course Code"
              required
              description="Example: CS101, MATH205, ENG102"
            >
              <FormInput
                name="courseCode"
                placeholder="CS101"
                className="hover-lift font-mono"
                style={{ textTransform: 'uppercase' }}
              />
            </FormField>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                name="semester"
                label="Semester"
                required
              >
                <FormInput
                  name="semester"
                  placeholder="Fall 2024"
                  className="hover-lift"
                />
              </FormField>

              <FormField
                name="section"
                label="Section"
                required
              >
                <FormInput
                  name="section"
                  placeholder="001"
                  className="hover-lift font-mono"
                />
              </FormField>
            </div>

            <FormField
              name="notes"
              label="Additional Notes"
              description="Any special requirements or notes (optional)"
            >
              <FormTextarea
                name="notes"
                placeholder="Special accommodations, prerequisites completed..."
                className="hover-lift"
                rows={3}
              />
            </FormField>

            <FormSubmit className="w-full magnetic-btn">
              Register for Course
            </FormSubmit>
          </Form>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default StudentEnrollmentForm;
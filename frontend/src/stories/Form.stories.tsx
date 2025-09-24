import type { Meta, StoryObj } from '@storybook/react'
import { Form, FormField, FormInput, FormTextarea, FormSubmit } from '../components/ui/Form'

const meta: Meta<typeof Form> = {
  title: 'University/Forms/Form',
  component: Form,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Premium form component with React Spring animations, real-time validation, and university branding.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    onSubmit: { action: 'submitted' },
  },
}

export default meta
type Story = StoryObj<typeof meta>

export const StudentRegistration: Story = {
  render: (args) => (
    <div className="w-full max-w-2xl p-6 bg-background rounded-lg border">
      <Form {...args}>
        <div className="space-y-6">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Student Registration
            </h2>
            <p className="text-muted-foreground mt-2">Create your university account</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <FormField name="firstName" label="First Name" required>
              <FormInput 
                name="firstName" 
                placeholder="Enter your first name"
                className="premium-input"
              />
            </FormField>
            
            <FormField name="lastName" label="Last Name" required>
              <FormInput 
                name="lastName" 
                placeholder="Enter your last name"
                className="premium-input"
              />
            </FormField>
          </div>
          
          <FormField name="email" label="Email Address" required>
            <FormInput 
              name="email" 
              type="email"
              placeholder="student@university.edu"
              className="premium-input"
            />
          </FormField>
          
          <FormField name="studentId" label="Student ID" required>
            <FormInput 
              name="studentId" 
              placeholder="STU-2024-001"
              className="premium-input"
            />
          </FormField>
          
          <FormField name="bio" label="Bio">
            <FormTextarea 
              name="bio" 
              placeholder="Tell us about yourself..."
              rows={4}
              className="premium-textarea"
            />
          </FormField>
          
          <FormSubmit className="magnetic-button w-full">
            Register Student
          </FormSubmit>
        </div>
      </Form>
    </div>
  ),
  args: {
    onSubmit: (data) => console.log('Form submitted:', data),
  },
}

export const ContactForm: Story = {
  render: (args) => (
    <div className="w-full max-w-md p-6 bg-background rounded-lg border">
      <Form {...args}>
        <div className="space-y-6">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Contact Us
            </h2>
            <p className="text-muted-foreground mt-2">Get in touch with the university</p>
          </div>
          
          <FormField name="name" label="Full Name" required>
            <FormInput 
              name="name" 
              placeholder="Enter your full name"
              className="premium-input"
            />
          </FormField>
          
          <FormField name="email" label="Email Address" required>
            <FormInput 
              name="email" 
              type="email"
              placeholder="your.email@example.com"
              className="premium-input"
            />
          </FormField>
          
          <FormField name="message" label="Message" required>
            <FormTextarea 
              name="message" 
              placeholder="How can we help you?"
              rows={4}
              className="premium-textarea"
            />
          </FormField>
          
          <FormSubmit className="magnetic-button w-full bg-gradient-to-r from-primary to-secondary">
            Send Message
          </FormSubmit>
        </div>
      </Form>
    </div>
  ),
  args: {
    onSubmit: (data) => console.log('Contact form submitted:', data),
  },
}
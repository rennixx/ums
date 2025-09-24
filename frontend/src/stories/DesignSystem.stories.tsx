import type { Meta, StoryObj } from '@storybook/react'

const meta: Meta = {
  title: 'University/Design System/Premium Effects',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Premium visual effects and animations showcasing the university design system with magnetic buttons, glass morphism, and gradient effects.',
      },
    },
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof meta>

export const MagneticButtons: Story = {
  render: () => (
    <div className="p-8 bg-background min-h-screen">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Premium Button Effects
          </h1>
          <p className="text-muted-foreground mt-2">Interactive magnetic buttons with premium animations</p>
        </div>
        
        <div className="grid gap-8">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Magnetic Buttons</h2>
            <div className="flex flex-wrap gap-4">
              <button className="magnetic-button">
                Primary Action
              </button>
              <button className="magnetic-button bg-gradient-to-r from-secondary to-accent">
                Secondary Action
              </button>
              <button className="magnetic-button bg-gradient-to-r from-destructive to-destructive/80">
                Destructive Action
              </button>
              <button className="magnetic-button bg-gradient-to-r from-muted to-muted-foreground">
                Muted Action
              </button>
            </div>
          </div>
          
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Glow Effects</h2>
            <div className="flex flex-wrap gap-4">
              <button className="magnetic-button glow-primary">
                Glow Primary
              </button>
              <button className="magnetic-button glow-secondary">
                Glow Secondary
              </button>
              <button className="magnetic-button glow-accent">
                Glow Accent
              </button>
            </div>
          </div>
          
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Shimmer Effects</h2>
            <div className="flex flex-wrap gap-4">
              <button className="magnetic-button shimmer-effect bg-gradient-to-r from-primary to-secondary">
                Shimmer Button
              </button>
              <button className="magnetic-button shimmer-effect bg-gradient-to-r from-accent to-primary">
                Premium Shimmer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  ),
}

export const GlassMorphism: Story = {
  render: () => (
    <div className="p-8 bg-gradient-to-br from-primary/20 via-background to-secondary/20 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Glass Morphism Effects
          </h1>
          <p className="text-muted-foreground mt-2">Beautiful glass-like surfaces with backdrop blur</p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold mb-3">Glass Card</h3>
            <p className="text-muted-foreground">
              This card demonstrates the glass morphism effect with backdrop blur and subtle transparency.
            </p>
            <button className="magnetic-button mt-4">
              Learn More
            </button>
          </div>
          
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold mb-3">Premium Glass</h3>
            <p className="text-muted-foreground">
              Enhanced glass effect with premium borders and gradient overlays.
            </p>
            <button className="magnetic-button bg-gradient-to-r from-secondary to-accent mt-4">
              Explore Features
            </button>
          </div>
          
          <div className="glass-card p-6 md:col-span-2">
            <h3 className="text-lg font-semibold mb-3">University Dashboard</h3>
            <p className="text-muted-foreground mb-4">
              A complete glass morphism interface showcasing the university management system with premium visual effects.
            </p>
            <div className="grid grid-cols-3 gap-4">
              <div className="glass-card p-4 text-center">
                <div className="text-2xl font-bold text-primary">1,245</div>
                <div className="text-sm text-muted-foreground">Students</div>
              </div>
              <div className="glass-card p-4 text-center">
                <div className="text-2xl font-bold text-secondary">89</div>
                <div className="text-sm text-muted-foreground">Faculty</div>
              </div>
              <div className="glass-card p-4 text-center">
                <div className="text-2xl font-bold text-accent">12</div>
                <div className="text-sm text-muted-foreground">Departments</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  ),
}

export const GradientShowcase: Story = {
  render: () => (
    <div className="p-8 bg-background min-h-screen">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Premium Gradients
          </h1>
          <p className="text-muted-foreground mt-2">University-branded gradient color schemes</p>
        </div>
        
        <div className="grid gap-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Text Gradients</h2>
            <div className="space-y-2">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Primary to Secondary
              </h3>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent">
                Accent to Primary
              </h3>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">
                Secondary to Accent
              </h3>
            </div>
          </div>
          
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Background Gradients</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="h-32 rounded-lg bg-gradient-to-r from-primary to-secondary p-4 flex items-center justify-center">
                <span className="text-white font-semibold">Primary → Secondary</span>
              </div>
              <div className="h-32 rounded-lg bg-gradient-to-r from-accent to-primary p-4 flex items-center justify-center">
                <span className="text-white font-semibold">Accent → Primary</span>
              </div>
              <div className="h-32 rounded-lg bg-gradient-to-br from-primary/20 via-accent/20 to-secondary/20 p-4 flex items-center justify-center border">
                <span className="font-semibold">Subtle University</span>
              </div>
              <div className="h-32 rounded-lg bg-gradient-to-tr from-muted via-background to-accent/10 p-4 flex items-center justify-center border">
                <span className="font-semibold">Elegant Neutral</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  ),
}
/**
 * University Branding Configuration
 * 
 * This file contains all the customizable branding elements for the University Management System.
 * Universities can modify these values to match their brand identity.
 */

export interface UniversityBrandingConfig {
  // Basic Information
  name: string
  subtitle: string
  domain: string
  
  // Logo Configuration
  logo?: {
    url?: string
    alt?: string
    width?: number
    height?: number
  }
  
  // Color Scheme (CSS Custom Properties)
  colors?: {
    primary?: string
    secondary?: string
    accent?: string
    background?: string
    foreground?: string
  }
  
  // Typography
  fonts?: {
    heading?: string
    body?: string
    mono?: string
  }
  
  // Contact Information
  contact?: {
    address?: string
    phone?: string
    email?: string
    website?: string
  }
  
  // Social Links
  social?: {
    facebook?: string
    twitter?: string
    linkedin?: string
    instagram?: string
    youtube?: string
  }
}

// Default configuration - customize this for your university
export const universityConfig: UniversityBrandingConfig = {
  // Basic Information
  name: 'University Name',
  subtitle: 'Management System',
  domain: 'university.edu',
  
  // Logo Configuration
  logo: {
    // url: '/logo.png', // Uncomment and add your logo URL
    alt: 'University Logo',
    width: 40,
    height: 40,
  },
  
  // Color Scheme (HSL values without 'hsl()' wrapper)
  colors: {
    primary: '214 100% 50%',     // University Blue
    secondary: '280 100% 70%',   // University Purple  
    accent: '45 100% 50%',       // University Gold
    // background: '0 0% 100%',  // White (light mode)
    // foreground: '0 0% 0%',    // Black (light mode)
  },
  
  // Typography
  fonts: {
    heading: 'Inter, system-ui, sans-serif',
    body: 'Inter, system-ui, sans-serif',
    mono: 'JetBrains Mono, Monaco, Consolas, monospace',
  },
  
  // Contact Information
  contact: {
    address: '123 University Ave, Education City, EC 12345',
    phone: '+1 (555) 123-4567',
    email: 'admin@university.edu',
    website: 'https://www.university.edu',
  },
  
  // Social Links
  social: {
    facebook: 'https://facebook.com/university',
    twitter: 'https://twitter.com/university',
    linkedin: 'https://linkedin.com/school/university',
    instagram: 'https://instagram.com/university',
    youtube: 'https://youtube.com/university',
  },
}

// Preset configurations for popular universities
export const universityPresets: Record<string, Partial<UniversityBrandingConfig>> = {
  harvard: {
    name: 'Harvard University',
    subtitle: 'Veritas',
    domain: 'harvard.edu',
    colors: {
      primary: '0 70% 35%',    // Harvard Crimson
      secondary: '0 0% 20%',   // Dark Gray
      accent: '45 100% 50%',   // Gold
    },
  },
  
  mit: {
    name: 'Massachusetts Institute of Technology',
    subtitle: 'Mens et Manus',
    domain: 'mit.edu',
    colors: {
      primary: '0 0% 20%',     // MIT Gray
      secondary: '0 85% 50%',  // MIT Red
      accent: '45 100% 50%',   // Gold
    },
  },
  
  stanford: {
    name: 'Stanford University',
    subtitle: 'Die Luft der Freiheit weht',
    domain: 'stanford.edu',
    colors: {
      primary: '0 85% 45%',    // Cardinal Red
      secondary: '0 0% 20%',   // Dark Gray
      accent: '45 100% 50%',   // Gold
    },
  },
  
  oxford: {
    name: 'University of Oxford',
    subtitle: 'Dominus Illuminatio Mea',
    domain: 'ox.ac.uk',
    colors: {
      primary: '220 100% 25%', // Oxford Blue
      secondary: '0 0% 20%',   // Dark Gray
      accent: '45 100% 50%',   // Gold
    },
  },
  
  cambridge: {
    name: 'University of Cambridge',
    subtitle: 'Hinc lucem et pocula sacra',
    domain: 'cam.ac.uk',
    colors: {
      primary: '200 100% 35%', // Cambridge Blue
      secondary: '0 0% 20%',   // Dark Gray
      accent: '45 100% 50%',   // Gold
    },
  },
}

// Helper function to apply university branding
export const applyUniversityBranding = (config: UniversityBrandingConfig) => {
  // Apply CSS custom properties for colors
  if (config.colors) {
    const root = document.documentElement
    
    Object.entries(config.colors).forEach(([key, value]) => {
      if (value) {
        root.style.setProperty(`--${key}`, value)
      }
    })
  }
  
  // Apply fonts
  if (config.fonts) {
    const root = document.documentElement
    
    Object.entries(config.fonts).forEach(([key, value]) => {
      if (value) {
        root.style.setProperty(`--font-${key}`, value)
      }
    })
  }
  
  // Update document title
  document.title = `${config.name} - ${config.subtitle}`
  
  // Update favicon if logo is provided
  if (config.logo?.url) {
    const favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement
    if (favicon) {
      favicon.href = config.logo.url
    }
  }
}

export default universityConfig
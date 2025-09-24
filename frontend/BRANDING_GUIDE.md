# University Branding Customization Guide

This guide explains how to customize the University Management System to match your institution's branding.

## 🎨 Quick Start

### 1. Basic University Information

Edit `/src/config/university-branding.ts`:

```typescript
export const universityConfig: UniversityBrandingConfig = {
  name: 'Your University Name',
  subtitle: 'Your Motto or Department',
  domain: 'youruniversity.edu',
  // ... other settings
}
```

### 2. Add Your University Logo

1. Place your logo file in `/public/logo.png` (or any supported format)
2. Update the config:

```typescript
logo: {
  url: '/logo.png',
  alt: 'Your University Logo',
  width: 40,
  height: 40,
},
```

### 3. Customize Colors

Update your university colors using HSL values:

```typescript
colors: {
  primary: '214 100% 50%',     // Your primary color
  secondary: '280 100% 70%',   // Your secondary color  
  accent: '45 100% 50%',       // Your accent color
},
```

#### Popular University Color Schemes:

**Harvard University:**
```typescript
colors: {
  primary: '0 70% 35%',    // Harvard Crimson
  secondary: '0 0% 20%',   // Dark Gray
  accent: '45 100% 50%',   // Gold
}
```

**MIT:**
```typescript
colors: {
  primary: '0 0% 20%',     // MIT Gray
  secondary: '0 85% 50%',  // MIT Red
  accent: '45 100% 50%',   // Gold
}
```

**Stanford:**
```typescript
colors: {
  primary: '0 85% 45%',    // Cardinal Red
  secondary: '0 0% 20%',   // Dark Gray
  accent: '45 100% 50%',   // Gold
}
```

### 4. Use Preset Configurations

For quick setup, use a preset:

```typescript
import { universityPresets, applyUniversityBranding } from '@/config/university-branding'

// Apply Harvard branding
applyUniversityBranding({
  ...universityConfig,
  ...universityPresets.harvard
})
```

Available presets:
- `harvard` - Harvard University
- `mit` - Massachusetts Institute of Technology
- `stanford` - Stanford University
- `oxford` - University of Oxford
- `cambridge` - University of Cambridge

## 🔧 Advanced Customization

### Logo Variations

#### Simple Icon Logo:
```typescript
logo: {
  url: '/simple-icon.svg',
  width: 32,
  height: 32,
}
```

#### Full University Seal:
```typescript
logo: {
  url: '/university-seal.png',
  width: 48,
  height: 48,
}
```

#### Text-Only Logo:
```typescript
// Set logo.url to undefined to use text-only
logo: undefined,
name: 'UNIVERSITY',
subtitle: 'EXCELLENCE IN EDUCATION',
```

### Typography Customization

```typescript
fonts: {
  heading: '"Your Custom Font", Inter, sans-serif',
  body: '"Your Body Font", Inter, sans-serif',
  mono: '"Your Mono Font", "JetBrains Mono", monospace',
}
```

### Contact Information

```typescript
contact: {
  address: '123 University Ave, Your City, State 12345',
  phone: '+1 (555) 123-4567',
  email: 'info@youruniversity.edu',
  website: 'https://www.youruniversity.edu',
}
```

### Social Media Links

```typescript
social: {
  facebook: 'https://facebook.com/youruniversity',
  twitter: 'https://twitter.com/youruniversity',
  linkedin: 'https://linkedin.com/school/youruniversity',
  instagram: 'https://instagram.com/youruniversity',
  youtube: 'https://youtube.com/youruniversity',
}
```

## 🎯 Implementation Tips

### 1. Logo Best Practices

- **Format**: Use SVG for best scaling, PNG for photos
- **Size**: Optimal size is 40x40px to 48x48px
- **Background**: Transparent background works best
- **Colors**: Should work on both light and dark themes

### 2. Color Selection

- **Primary**: Main brand color (used for buttons, links, highlights)
- **Secondary**: Supporting color (used for accents, secondary actions)
- **Accent**: Attention-grabbing color (used for alerts, notifications)

### 3. Accessibility

- Ensure color contrast meets WCAG 2.1 AA standards
- Test with both light and dark themes
- Provide alternative text for logos

### 4. Testing

After making changes:

1. Test in both light and dark modes
2. Check mobile responsiveness  
3. Verify logo scaling at different sidebar states
4. Test color combinations for readability

## 📱 Mobile Considerations

The logo and branding automatically adapt to mobile:

- **Collapsed Sidebar**: Shows icon only
- **Expanded Sidebar**: Shows full logo and text
- **Mobile**: Responsive text sizing

## 🔄 Dynamic Branding

For multi-tenant deployments:

```typescript
// Load branding based on subdomain or parameter
const getBrandingConfig = (tenant: string) => {
  return universityPresets[tenant] || universityConfig
}

// Apply at runtime
useEffect(() => {
  const config = getBrandingConfig(currentTenant)
  applyUniversityBranding(config)
}, [currentTenant])
```

## 📋 Checklist

Before going live:

- [ ] University name and subtitle updated
- [ ] Logo uploaded and configured
- [ ] Colors match brand guidelines
- [ ] Contact information updated
- [ ] Social media links added
- [ ] Tested on all screen sizes
- [ ] Verified accessibility compliance
- [ ] Checked both light/dark themes

## 🆘 Troubleshooting

**Logo not showing:**
- Check file path in `/public` directory
- Verify file format (PNG, SVG, JPG supported)
- Check browser console for errors

**Colors not applying:**
- Ensure HSL values are correct format
- Clear browser cache
- Check CSS custom properties in dev tools

**Text too long:**
- Consider shorter university name
- Use abbreviation for long names
- Adjust sidebar width if needed

---

For additional support, refer to the main documentation or contact the development team.
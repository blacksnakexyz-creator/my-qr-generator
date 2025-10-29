# QR Code Generator - Design Style Guide

## Design Philosophy

### Color Palette
- **Primary**: Deep charcoal (#2D3748) - Professional, tech-focused
- **Secondary**: Warm amber (#F6AD55) - Energy, creativity, innovation
- **Accent**: Soft teal (#4FD1C7) - Trust, reliability, digital
- **Neutral**: Light gray (#F7FAFC) - Clean, minimal background
- **Text**: Rich black (#1A202C) for high contrast readability

### Typography
- **Display Font**: "Inter" - Modern, geometric sans-serif for headings
- **Body Font**: "Inter" - Consistent, readable for all text content
- **Monospace**: "JetBrains Mono" - For code snippets and technical elements

### Visual Language
- **Minimalist Precision**: Clean lines, generous whitespace, focused attention
- **Tech Sophistication**: Modern interface patterns, subtle shadows, smooth transitions
- **Professional Confidence**: Muted color palette with strategic accent usage
- **Functional Beauty**: Every element serves a purpose while maintaining aesthetic appeal

## Visual Effects & Styling

### Used Libraries
- **Anime.js**: Smooth micro-interactions and state transitions
- **p5.js**: Dynamic background particle system representing data flow
- **ECharts.js**: Analytics visualization with consistent color palette
- **Splide.js**: Smooth carousel for recent codes and templates
- **PIXI.js**: Subtle shader effects for premium feel
- **Matter.js**: Physics-based hover effects on interactive elements

### Animation Strategy
- **Micro-interactions**: 150-300ms duration, easeOutQuart timing
- **State Changes**: Smooth morphing between QR code variations
- **Loading States**: Elegant progress indicators with particle effects
- **Hover Effects**: Subtle 3D transforms and glow effects

### Header Effect
- **Particle Network**: Animated dots and connections representing data encoding
- **Color Cycling**: Subtle shifts between primary colors
- **Responsive Motion**: Adapts to user interaction and scroll position

### Background Treatment
- **Consistent Base**: Solid light gray (#F7FAFC) throughout
- **Decorative Elements**: Geometric patterns in corners using primary colors
- **Depth Layers**: Subtle parallax on decorative elements only

### Interactive Elements
- **Buttons**: Rounded corners (8px), subtle shadows, hover lift effect
- **Input Fields**: Clean borders, focus states with accent color
- **QR Preview**: Live preview with smooth scaling and rotation capabilities
- **Customization Panels**: Sliding drawers with smooth transitions

### Layout Principles
- **Grid System**: 12-column responsive grid with consistent gutters
- **Whitespace**: Generous padding and margins for breathing room
- **Hierarchy**: Clear visual hierarchy through size, color, and positioning
- **Responsive**: Mobile-first approach with touch-friendly interactions

### Component Styling
- **Cards**: Subtle elevation, rounded corners, clean typography
- **Forms**: Inline validation, clear labels, consistent spacing
- **Navigation**: Fixed header with transparent background and blur effect
- **Footer**: Minimal, centered content with consistent styling

### Accessibility Considerations
- **Contrast Ratios**: All text meets WCAG 2.1 AA standards (4.5:1 minimum)
- **Focus States**: Clear keyboard navigation indicators
- **Screen Readers**: Proper ARIA labels and semantic HTML
- **Motion**: Respects prefers-reduced-motion settings

### Brand Integration
- **Logo Placement**: Clean integration in header without overwhelming
- **Consistent Iconography**: Feather icons for UI elements
- **Professional Tone**: Language and copy that reflects quality and reliability
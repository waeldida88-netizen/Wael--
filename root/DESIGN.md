---
name: Sovereign Protocol
colors:
  surface: '#fbf9f8'
  surface-dim: '#dcd9d9'
  surface-bright: '#fbf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f2'
  surface-container: '#f0eded'
  surface-container-high: '#eae8e7'
  surface-container-highest: '#e4e2e1'
  on-surface: '#1b1c1c'
  on-surface-variant: '#43474f'
  inverse-surface: '#303030'
  inverse-on-surface: '#f3f0f0'
  outline: '#737780'
  outline-variant: '#c3c6d1'
  surface-tint: '#3a5f94'
  primary: '#001e40'
  on-primary: '#ffffff'
  primary-container: '#003366'
  on-primary-container: '#799dd6'
  inverse-primary: '#a7c8ff'
  secondary: '#735c00'
  on-secondary: '#ffffff'
  secondary-container: '#fed65b'
  on-secondary-container: '#745c00'
  tertiary: '#1c1f20'
  on-tertiary: '#ffffff'
  tertiary-container: '#313435'
  on-tertiary-container: '#9a9c9d'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d5e3ff'
  primary-fixed-dim: '#a7c8ff'
  on-primary-fixed: '#001b3c'
  on-primary-fixed-variant: '#1f477b'
  secondary-fixed: '#ffe088'
  secondary-fixed-dim: '#e9c349'
  on-secondary-fixed: '#241a00'
  on-secondary-fixed-variant: '#574500'
  tertiary-fixed: '#e1e3e4'
  tertiary-fixed-dim: '#c5c7c8'
  on-tertiary-fixed: '#191c1d'
  on-tertiary-fixed-variant: '#454748'
  background: '#fbf9f8'
  on-background: '#1b1c1c'
  surface-variant: '#e4e2e1'
typography:
  display-executive:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 60px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-caps:
    fontFamily: IBM Plex Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1440px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 20px
---

## Brand & Style
The design system is engineered for high-level government administration, specifically for the General Department of Public Relations and Protocol. The brand personality is **authoritative, secure, and sophisticated**, evoking a sense of national prestige and modern efficiency.

The visual direction is **Corporate Modern with subtle Glassmorphic accents**. It balances the weight of institutional tradition with the clarity of next-generation technology. The aesthetic prioritizes "Digital Sovereignty"—clean layouts, expansive white space, and a structured hierarchy that commands respect and ensures absolute clarity for executive decision-making.

## Colors
The palette is rooted in institutional trust and excellence.
- **Primary (Royal Blue):** Used for structural elements, headers, and primary actions. It represents stability and the state's authority.
- **Accent (Gold/Bronze):** Reserved for high-value highlights, protocol-status indicators, and decorative accents that denote "Premium/Executive" level information.
- **Backgrounds:** A crisp "White Smoke" (#FFFFFF) for main surfaces, with "Platinum" (#E9ECEF) for subtle differentiation of dashboard sections.
- **Semantic Colors:** Success (Emerald), Alert (Ruby), and Information (Azure) are used with low saturation to maintain the formal tone.

## Typography
This design system utilizes a bilingual typographic stack. **Plus Jakarta Sans** provides a contemporary, geometric feel for headings that scales beautifully in English. For Arabic, a high-quality Naskh-inspired corporate font is required to match the weight of the English counterparts.

- **Scale:** Headings are oversized and bold to establish a clear "Executive Summary" hierarchy.
- **Alignment:** Right-to-Left (RTL) is the primary orientation for Arabic scripts, with careful attention to optical alignment when paired with English sub-labels.
- **Rhythm:** Line heights are generous to accommodate the diacritics of Arabic script without crowding.

## Layout & Spacing
The layout follows a **Fixed-Fluid Hybrid Grid**.
- **Desktop:** A 12-column grid within a 1440px container. Large outer margins (64px) create a gallery-like feel for dashboard widgets.
- **Mobile:** A 4-column fluid grid with 20px margins.
- **Rhythm:** An 8px base unit governs all padding and margins. Vertical rhythm is strictly enforced to ensure a "government-grade" organized appearance. 
- **Sectioning:** Content is grouped into "Executive Modules" with 40px spacing between major logical sections.

## Elevation & Depth
The design system employs **Tonal Layering with Glassmorphic Overlays** to represent hierarchy:
- **Level 0 (Base):** Light gray (#F8F9FA) matte surface.
- **Level 1 (Cards):** Pure white surfaces with a very subtle, large-radius "Ambient Shadow" (Blue-tinted, 4% opacity).
- **Level 2 (Protocol Overlays):** Glassmorphism is used for navigation bars and modal headers. A backdrop-filter of `blur(12px)` and a semi-transparent white fill (`rgba(255, 255, 255, 0.7)`) creates a sense of lightness and modernism.
- **Outlines:** Use 1px borders in a slightly darker gray (#DEE2E6) instead of heavy shadows to maintain a crisp, professional edge.

## Shapes
The shape language is **Soft (0.25rem - 0.75rem)**. 
While a completely sharp edge feels too aggressive, a pill-shape feels too casual. A slight radius (Soft) provides a modern touch while maintaining the architectural rigidity required for a government institution. 
- **Buttons & Inputs:** 0.25rem (4px)
- **Dashboard Cards:** 0.75rem (12px)

## Components
### Executive Header
The primary header contains the official title: **وزارة التضامن الاجتماعي - الإدارة العامة للعلاقات العامة والمراسم**. It should be set in the primary Royal Blue background with Gold (#D4AF37) accents for the ministry seal.

### Professional Cards
Cards used for "Protocol Summaries" or "Event Schedules" feature a vertical Gold accent bar on the leading edge (Right for Arabic, Left for English). Headlines within cards use the Primary Blue.

### Buttons
- **Primary:** Solid Royal Blue with white text. High-contrast, sharp styling.
- **Secondary:** Outlined in Royal Blue with Gold text for "Special Actions" (e.g., VIP Management).

### Input Fields
Inputs use a "floating label" style with a 1px border. When focused, the border transitions to Primary Blue with a 2px thickness.

### Interactive Charts
Charts use a "Protocol Palette": Royal Blue for primary data, Gold for targets/milestones, and Slate Gray for secondary data. Backgrounds of charts should be Level 1 surfaces to ensure legibility.

### Dashboard Modules
Modules are encapsulated in Level 1 cards. They include a "Quick Action" header in `label-caps` typography to ensure efficient navigation for executive users.
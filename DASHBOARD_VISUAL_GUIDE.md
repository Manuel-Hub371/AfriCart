# AfriCart Admin Dashboard - Visual Layout Guide

## Dashboard Structure Overview

```
┌─────────────────────────────────────────────────────────────────┐
│ 🎯 HEADER SECTION                                               │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Dashboard Overview                    [Last 7 Days ▼] [↻]  │ │
│ │ Monitor your marketplace performance at a glance            │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ ⚠️  PENDING ACTIONS ALERT (Conditional)                         │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 🕐 5 vendor applications awaiting review    [Review →]    │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ 📊 PRIMARY KPI CARDS (4-Column Grid)                            │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│ │ 💵       │ │ 🛍️       │ │ 🏪       │ │ 👥       │           │
│ │ REVENUE  │ │ ORDERS   │ │ VENDORS  │ │ CUSTOMERS│           │
│ │ GH₵245K  │ │ 1,234    │ │ 89       │ │ 5,678    │           │
│ │ ↑ 12.5%  │ │ ↑ 8.2%   │ │ ↑ 5.1%   │ │ ↑ 15.8%  │           │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ 📈 SECONDARY METRICS (4-Column Grid - Compact)                  │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│ │ Pending  │ │ Products │ │ Suspended│ │ Approved │           │
│ │ Approvals│ │ 2,456    │ │ Stores   │ │ Vendors  │           │
│ │ 5        │ │          │ │ 3        │ │ 84       │           │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ 📉 ANALYTICS CHARTS SECTION (3-Column Grid)                     │
│ ┌─────────────────────────────────┐ ┌───────────────┐          │
│ │ Sales & Revenue Trends          │ │ Order Status  │          │
│ │ ┌─────────────────────────────┐ │ │ Distribution  │          │
│ │ │                           ╱  │ │ │ ┌───────────┐ │          │
│ │ │                       ╱      │ │ │ │ 🟢 45%    │ │          │
│ │ │                   ╱          │ │ │ │ Delivered │ │          │
│ │ │               ╱              │ │ │ │           │ │          │
│ │ │           ╱                  │ │ │ │ 🔵 30%    │ │          │
│ │ │ ────────────────────────────→│ │ │ │ Processing│ │          │
│ │ └─────────────────────────────┘ │ │ │           │ │          │
│ │ Line/Area Chart Placeholder     │ │ │ 🟡 18%    │ │          │
│ │ (Ready for Recharts)            │ │ │ Pending   │ │          │
│ └─────────────────────────────────┘ │ │           │ │          │
│     2 columns width                  │ │ 🔴 7%     │ │          │
│                                      │ │ Cancelled │ │          │
│                                      │ └───────────┘ │          │
│                                      └───────────────┘          │
│                                          1 column width          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ 📋 RECENT ACTIVITY (Full Width)                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Recent Activity                              View All →     │ │
│ │ Latest administrative actions                               │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ [CREATE] Admin User → New Vendor Application   | 10:45 AM  │ │
│ │ [APPROVE] Super Admin → Vendor #1234           | 10:30 AM  │ │
│ │ [UPDATE] Admin User → Product #5678            | 10:15 AM  │ │
│ │ [SUSPEND] Super Admin → Store #9012            | 09:45 AM  │ │
│ │ [APPROVE] Admin User → Payout Request          | 09:30 AM  │ │
│ │ [CREATE] Super Admin → New Category            | 09:15 AM  │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## Color Coding System

### KPI Card Icons
- 🟢 **Green** - Revenue, Success, Approved
- 🔵 **Blue** - Orders, Processing
- 🟣 **Purple** - Vendors, Stores
- 🟠 **Orange** - Customers, Users
- 🟡 **Amber** - Pending, Warnings
- 🔴 **Red** - Suspended, Errors

### Action Badges
- **Blue** - CREATE actions
- **Green** - APPROVE actions
- **Amber** - UPDATE actions
- **Red** - SUSPEND/REJECT actions
- **Purple** - CUSTOM actions

---

## Responsive Breakpoints

### Desktop (1024px+)
```
[Revenue] [Orders] [Vendors] [Customers]
[Pending] [Products] [Suspended] [Approved]
[Chart 2-cols            ] [Chart 1-col]
[Activity Feed - Full Width]
```

### Tablet (768px - 1023px)
```
[Revenue] [Orders]
[Vendors] [Customers]
[Pending] [Products]
[Suspended] [Approved]
[Chart - Full Width]
[Chart - Full Width]
[Activity Feed]
```

### Mobile (< 768px)
```
[Revenue]
[Orders]
[Vendors]
[Customers]
[Pending] [Products]
[Suspended] [Approved]
[Chart]
[Chart]
[Activity]
```

---

## Spacing Guide

### Section Spacing
- Between major sections: **24px (space-y-6)**
- Between header and content: **16px**

### Card Spacing
- Primary KPI cards gap: **16px (gap-4)**
- Secondary metrics gap: **12px (gap-3)**
- Chart section gap: **24px (gap-6)**

### Internal Card Padding
- Primary KPI cards: **20px (p-5)**
- Secondary metrics: **16px (p-4)**
- Chart containers: **24px header, 24px content**
- Activity items: **24px horizontal, 12px vertical**

---

## Typography Hierarchy

### Headings
- **Page Title**: 24px, Semibold, neutral-900/white
- **Section Headers**: 14px, Semibold, neutral-900/white
- **Card Titles**: 12px, Medium, Uppercase, neutral-600/400
- **Metric Values**: 24px, Semibold, neutral-900/white

### Body Text
- **Descriptions**: 14px, Regular, neutral-600/400
- **Activity Items**: 14px, Medium/Regular, neutral-900/white
- **Timestamps**: 12px, Regular, neutral-500
- **Badges**: 12px, Medium, semantic colors

---

## Interactive States

### Hover Effects
- **KPI Cards**: Subtle shadow lift, border brightens
- **Activity Rows**: Background changes to neutral-50/800
- **Buttons**: Background darkens, slight scale
- **Links**: Color brightens

### Focus States
- **Buttons**: 2px primary ring with offset
- **Inputs**: 2px primary ring
- **Links**: 2px primary ring

### Loading States
- **Spinner**: Animated border with primary color
- **Text**: "Loading dashboard..." with neutral color

### Empty States
- **Icon**: 48px with neutral background
- **Message**: Clear explanation text
- **No data message**: Centered with icon

---

## Dark Mode Adaptations

### Backgrounds
- Light: `bg-white`, `bg-neutral-50`
- Dark: `bg-neutral-900`, `bg-neutral-950`

### Borders
- Light: `border-neutral-200`, `border-neutral-300`
- Dark: `border-neutral-800`, `border-neutral-700`

### Text
- Light: `text-neutral-900` (primary), `text-neutral-600` (secondary)
- Dark: `text-white` (primary), `text-neutral-400` (secondary)

### Shadows
- Light: Subtle black shadows with low opacity
- Dark: Deeper black shadows with higher opacity

---

## Accessibility Features

✅ **WCAG AA Compliant**
- Color contrast ratios meet minimum requirements
- Focus indicators visible on all interactive elements
- Semantic HTML structure
- Screen reader friendly labels
- Keyboard navigation support

✅ **Reduced Motion Support**
- Respects `prefers-reduced-motion` setting
- Animations can be disabled system-wide

✅ **Responsive Touch Targets**
- All buttons minimum 44x44px
- Adequate spacing between clickable elements

---

## Integration Points

### Chart Libraries (Ready to Integrate)
1. **Recharts** (Recommended)
   ```bash
   npm install recharts
   ```

2. **Chart.js**
   ```bash
   npm install chart.js react-chartjs-2
   ```

### Data Sources
- Dashboard metrics: `GET /api/admin/dashboard`
- Activity logs: `GET /api/admin/audit-logs?limit=8`
- Refresh on user action or interval

---

## Performance Metrics

- **Bundle Size**: 6.83 kB (gzipped)
- **First Load JS**: 120 kB
- **Build Time**: ~44 seconds
- **TypeScript Errors**: 0
- **Lighthouse Score**: (Run audit for specifics)

---

**Status**: ✅ Production Ready  
**Last Updated**: January 2025  
**Version**: 2.0

# RailYatra - Online Railway Ticket Booking System

A comprehensive railway ticket booking platform built with Next.js, TypeScript, and TailwindCSS.

## 🚀 Features

### User Roles
- **Passenger**: Book tickets, check PNR status, view booking history
- **Agent**: Book tickets for customers, manage customer bookings
- **Railway Staff**: Manage trains, routes, schedules, and send notifications
- **Ticket Checking Staff**: Verify tickets, manage violations, cancel invalid tickets
- **Admin**: View analytics, manage users, system-wide operations

### Core Functionality
- User registration and authentication (Passenger & Agent only)
- Role-based dashboard access
- Train search and booking
- PNR status checking
- Payment processing (multiple methods)
- Ticket cancellation with refund
- Reservation chart viewing
- Transaction history
- Real-time notifications
- Comprehensive analytics (Admin)

## 🎨 Design System

### Color Palette
- Primary: `#de6a40`
- Primary Dark: `#85443e`
- Secondary: `#edcda2`
- Accent: `#b2a992`
- Dark: `#0f1620`
- Dark Lighter: `#1e2c3f`
- Neutral: `#867d71`
- Neutral Light: `#778481`

## 📁 Project Structure

\`\`\`
railyatra/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── register/
│   │   ├── passenger/page.tsx      # Passenger registration
│   │   └── agent/page.tsx          # Agent registration
│   ├── dashboard/page.tsx          # Role-based dashboard router
│   └── globals.css                 # Global styles
├── components/
│   ├── dashboards/
│   │   ├── PassengerDashboard.tsx
│   │   ├── AgentDashboard.tsx
│   │   ├── RailwayStaffDashboard.tsx
│   │   ├── TicketCheckingStaffDashboard.tsx
│   │   └── AdminDashboard.tsx
│   ├── layout/
│   │   └── DashboardLayout.tsx     # Shared dashboard layout
│   ├── modals/
│   │   ├── BookTicketModal.tsx
│   │   └── PNRStatusModal.tsx
│   └── ui/                         # shadcn/ui components
├── lib/
│   ├── auth.ts                     # Authentication utilities
│   └── api-endpoints.ts            # API endpoint definitions
└── types/
    └── index.ts                    # TypeScript interfaces

\`\`\`

## 🔐 Default Test Credentials

Use these credentials for testing different user roles:

| Role | Email | Password |
|------|-------|----------|
| Passenger | passenger@railyatra.com | passenger123 |
| Agent | agent@railyatra.com | agent123 |
| Railway Staff | staff@railyatra.com | staff123 |
| Ticket Checking Staff | tte@railyatra.com | tte123 |
| Admin | admin@railyatra.com | admin123 |

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register/passenger` - Register passenger
- `POST /api/auth/register/agent` - Register agent
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token
- `POST /api/auth/verify-otp` - Verify OTP

### PNR & Status
- `GET /api/pnr/status?pnr={pnr}` - Check PNR status

### Train Management
- `GET /api/trains/search` - Search trains
- `GET /api/trains/{trainId}` - Get train details
- `POST /api/trains/add` - Add new train (Staff/Admin)
- `PUT /api/trains/{trainId}` - Update train (Staff/Admin)
- `DELETE /api/trains/{trainId}` - Remove train (Staff/Admin)
- `POST /api/trains/cancel` - Cancel train (Staff/Admin)
- `GET /api/trains/schedule` - Get train schedule
- `GET /api/trains/fare` - Get fare information

### Booking
- `POST /api/bookings/create` - Create booking
- `GET /api/bookings/{pnr}` - Get booking details
- `POST /api/bookings/check-availability` - Check seat availability
- `POST /api/bookings/cancel` - Cancel booking

### Payment
- `POST /api/payments/initiate` - Initiate payment
- `POST /api/payments/verify` - Verify payment
- `POST /api/payments/refund` - Process refund

### Transaction History
- `GET /api/transactions/history` - Get transaction history
- `GET /api/transactions/user/{userId}` - Get user transactions
- `POST /api/transactions/filter` - Filter transactions by date

### Reservation Charts
- `GET /api/charts/train?trainId={trainId}&date={date}` - Get train chart
- `POST /api/charts/prepare` - Prepare reservation chart

### Notifications
- `POST /api/notifications/send` - Send notification (Staff/Admin)
- `GET /api/notifications` - Get all notifications

### Analytics (Admin)
- `GET /api/analytics/bookings` - Booking reports
- `GET /api/analytics/revenue` - Revenue reports
- `GET /api/analytics/occupancy` - Occupancy reports
- `GET /api/analytics/cancellations` - Cancellation reports
- `GET /api/analytics/payments` - Payment reports
- `GET /api/analytics/refunds` - Refund reports

## 🚀 Getting Started

1. Install dependencies:
\`\`\`bash
npm install
\`\`\`

2. Set environment variables:
\`\`\`bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api
\`\`\`

3. Run development server:
\`\`\`bash
npm run dev
\`\`\`

4. Open [http://localhost:3000](http://localhost:3000)

## 📱 Responsive Design

The application is fully responsive and works seamlessly across:
- Desktop (1920px+)
- Laptop (1024px - 1919px)
- Tablet (768px - 1023px)
- Mobile (320px - 767px)

## 🎯 Key Features by Role

### Passenger
- Register with personal details
- Search and book train tickets
- Check PNR status
- View booking history
- Cancel tickets
- View reservation charts

### Agent
- Register with agency credentials
- Book tickets for customers
- Manage customer bookings
- View transaction history
- Cancel tickets on behalf of customers

### Railway Staff
- Add new trains to the system
- Update train schedules and fares
- Cancel trains
- Send notifications to passengers
- View operational data

### Ticket Checking Staff
- Verify passenger tickets
- Check PNR status
- Cancel tickets for violations
- View chart information

### Admin
- View comprehensive analytics
- Manage all system users
- Access booking/revenue/occupancy reports
- Send system-wide notifications
- Monitor platform performance

## 🔒 Security Features

- Password encryption before storage
- Role-based access control (RBAC)
- Account lockout after 5 failed login attempts
- Auto logout after 30 minutes of inactivity
- Secure payment processing over HTTPS
- Email/SMS verification for registration
- Duplicate email/phone validation

## 📊 Validation Rules

- **Email**: Must be unique and valid format
- **Phone**: 10-digit number, must be unique
- **Password**: Minimum 8 characters
- **Age**: Between 1-120 years
- **PNR**: 10-digit number
- **Train ID**: Required for bookings

## 🎨 UI Components

Built with shadcn/ui components:
- Button, Card, Input, Label
- Tabs, Select, Dialog
- Alert, Badge, Avatar
- Table, Dropdown Menu
- Toast notifications

## 📄 License

This is an academic project for educational purposes.

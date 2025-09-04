# InsightCall - AI-Powered Live Call Insights & Collaboration Platform

A production-grade AI-powered live call insight and collaboration platform built with Next.js 15, TypeScript, Tailwind CSS, and Prisma. Features real-time call management, collaborative note-taking, AI insights, and comprehensive organization tools.

## 🚀 Features

### 🔐 Authentication & Security
- **NextAuth.js Integration** - Secure user authentication with JWT sessions
- **Role-based Access Control** - Organization roles (OWNER, ADMIN, MEMBER) and team roles
- **Protected Routes** - Middleware-based route protection
- **Session Management** - Persistent user sessions

### 📞 Call Management
- **Live Call Interface** - Real-time video call interface with controls
- **Call Scheduling** - Schedule calls with automatic start/end times
- **Call Status Tracking** - SCHEDULED, IN_PROGRESS, COMPLETED, FAILED, EXPIRED, CANCELLED
- **Participant Management** - Add, remove, and manage call participants
- **Call Controls** - Mute, video toggle, screen sharing, leave/end call
- **Role-based Permissions** - Different controls for hosts, co-hosts, and participants

### 📝 Collaborative Note-Taking
- **Real-time Notes** - Live collaborative note-taking during calls
- **Auto-save** - Automatic saving with 2-second delay
- **User Attribution** - Each note shows who created it
- **Edit/Delete** - Users can edit and delete their own notes
- **Download Export** - Export all notes as text files
- **Real-time Updates** - Notes refresh every 5 seconds for collaboration
- **Database Integration** - Notes stored in PostgreSQL with proper relationships

### 🤖 AI Insights & Analytics
- **Live Transcription** - Real-time speech-to-text during calls
- **Sentiment Analysis** - AI-powered sentiment tracking
- **Action Items** - Automatic extraction of action items
- **Key Topics** - Identification of important discussion topics
- **Engagement Metrics** - Participant engagement tracking
- **Insight Types** - ACTION_ITEM, SENTIMENT_ANALYSIS, KEY_TOPIC, FOLLOW_UP, OBJECTION, OPPORTUNITY

### 🏢 Organization Management
- **Multi-tenant Architecture** - Organizations with isolated data
- **Member Management** - Invite, accept, and manage organization members
- **Team Creation** - Create teams within organizations
- **Role Management** - Assign roles with different permissions
- **Domain Restrictions** - Email domain-based organization restrictions

### 📊 Dashboard & Analytics
- **Admin Dashboard** - Comprehensive metrics and call overview
- **Member Dashboard** - Personal call assignments and schedule
- **Real-time Metrics** - Active call counts, sentiment averages
- **Call History** - Complete call history with insights
- **Search & Filter** - Advanced search and filtering capabilities

### 🎨 Modern UI/UX
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Dark/Light Mode** - Automatic theme switching
- **Framer Motion** - Smooth animations and transitions
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - High-quality component library

## 🛠 Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **Lucide React** - Icon library
- **shadcn/ui** - Component library

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Prisma ORM** - Type-safe database client
- **NextAuth.js** - Authentication framework
- **SQLite** - Development database (PostgreSQL for production)

### Database
- **Prisma Schema** - Type-safe database schema
- **Migrations** - Version-controlled database changes
- **Relationships** - Proper foreign key relationships
- **Indexing** - Optimized database performance

## 🚀 Getting Started

### Prerequisites

- **Node.js 18+** 
- **npm, yarn, or pnpm**
- **Git**

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd InsightCall
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   # Database
   DATABASE_URL="file:./dev.db"
   
   # NextAuth
   NEXTAUTH_SECRET="your-secret-key-here-make-it-long-and-random"
   NEXTAUTH_URL="http://localhost:3000"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npx prisma generate
   
   # Run database migrations
   npx prisma migrate dev
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── call/          # Call management endpoints
│   │   └── organization/  # Organization management
│   ├── auth/              # Authentication pages
│   ├── calls/             # Call management pages
│   ├── call/              # Live call interface
│   ├── dashboard/         # Dashboard pages
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── calling/           # Call interface components
│   ├── dashboard/         # Dashboard components
│   ├── organization/      # Organization components
│   ├── ui/               # Reusable UI components
│   └── layout/           # Layout components
├── lib/                  # Utility libraries
├── types/                # TypeScript type definitions
└── styles/               # Global styles
```

## 🔐 Authentication & Authorization

### User Roles
- **OWNER** - Full organization control, can manage all calls and members
- **ADMIN** - Can manage calls and team members, moderate content
- **MEMBER** - Can participate in calls, take notes, view assigned calls

### Organization Structure
```
Organization
├── Members (OrganizationMember)
│   ├── OWNER
│   ├── ADMIN
│   └── MEMBER
└── Teams (Team)
    └── Team Members (TeamMember)
        ├── OWNER
        ├── ADMIN
        └── MEMBER
```

## 🗄 Database Schema

### Core Models
- **User** - User accounts and authentication
- **Organization** - Multi-tenant organizations
- **OrganizationMember** - Organization membership and roles
- **Team** - Teams within organizations
- **TeamMember** - Team membership and roles
- **Call** - Call recordings and metadata
- **CallParticipant** - Call participant information
- **CallNote** - Collaborative notes for calls
- **CallInsight** - AI-generated insights
- **CallDeleteRequest** - Call deletion requests

### Key Features
- **Cascade Deletes** - Proper cleanup of related data
- **Soft Deletes** - Deletion requests for audit trails
- **Timestamps** - Created/updated tracking
- **Relationships** - Proper foreign key constraints

## 📞 Call Features

### Call Lifecycle
1. **Scheduled** - Call is scheduled for future
2. **In Progress** - Active call with participants
3. **Completed** - Call has ended successfully
4. **Failed/Expired** - Call failed or expired

### Real-time Features
- **Live Transcription** - Real-time speech-to-text
- **AI Insights** - Automatic insight generation
- **Participant Management** - Add/remove participants
- **Call Controls** - Mute, video, screen share
- **Collaborative Notes** - Real-time note-taking

## 📝 Notes System

### Features
- **Real-time Collaboration** - Multiple users can take notes simultaneously
- **Auto-save** - Notes save automatically after 2 seconds
- **User Attribution** - Each note shows creator and timestamp
- **Edit/Delete** - Users can edit/delete their own notes
- **Download** - Export all notes as text files
- **Real-time Updates** - Notes refresh every 5 seconds

### API Endpoints
- `GET /api/call/[id]/notes` - Fetch all notes for a call
- `POST /api/call/[id]/notes` - Create a new note
- `PATCH /api/call/[id]/notes/[noteId]` - Update a note
- `DELETE /api/call/[id]/notes/[noteId]` - Delete a note

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Environment Variables for Production
```env
DATABASE_URL="postgresql://username:password@host:port/database"
NEXTAUTH_SECRET="your-production-secret"
NEXTAUTH_URL="https://your-domain.com"
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@insightcall.com or join our Slack channel.

## 🔗 Links

- [Live Demo](https://insightcall.vercel.app)
- [Documentation](https://docs.insightcall.com)
- [API Reference](https://api.insightcall.com)

---

Built with ❤️ using Next.js, TypeScript, and Tailwind CSS

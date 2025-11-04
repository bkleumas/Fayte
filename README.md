# Fayte - Tarot-Inspired Dating App

A modern dating application with a mystical tarot theme, built with Next.js 14, TypeScript, Supabase, and shadcn/ui.

## Tech Stack

- **Frontend**: React, Next.js 14 (App Router), TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **Icons**: Lucide React
- **Backend**: Supabase (Auth, Database, Storage, Real-time)
- **Forms**: React Hook Form + Zod
- **Animations**: Framer Motion

## Project Status

### ✅ Completed - Epic 1: Authentication & User Onboarding

- ✅ User Registration with email/password
- ✅ User Login with remember me functionality
- ✅ Password Reset flow
- ✅ Multi-step Profile Creation
  - Step 1: Basic Information (name, age, gender)
  - Step 2: Bio & Interests
  - Step 3: Profile Photos (upload with validation)
  - Step 4: Optional Details (occupation, education, location)

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase account and project

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd fayte
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

4. Add your Supabase credentials to `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

5. Set up Supabase Database:

   - Run the migration file `supabase/migrations/001_create_profiles_table.sql` in your Supabase SQL editor
   - Create a Storage bucket named `profile-photos` with public access enabled

6. Run the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
fayte/
├── app/
│   ├── (auth)/              # Authentication routes
│   │   ├── login/
│   │   ├── signup/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   ├── (onboarding)/        # Onboarding routes
│   │   └── create-profile/
│   ├── cards/               # Daily cards (placeholder)
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── ui/                  # shadcn/ui components
│   └── profile/             # Profile-related components
│       ├── multi-step-form.tsx
│       └── steps/
├── lib/
│   ├── supabase/            # Supabase client utilities
│   └── utils.ts
├── types/                   # TypeScript type definitions
├── supabase/
│   └── migrations/          # Database migrations
└── middleware.ts            # Next.js middleware for auth
```

## Features

### Authentication
- Email/password signup with validation
- Secure login with session management
- Password reset via email
- Protected routes with middleware
- Remember me functionality

### Profile Creation
- Multi-step form with progress tracking
- Photo upload with validation (max 5MB, JPG/PNG)
- Save and continue later functionality
- Profile completion percentage calculation
- Form validation with Zod schemas

## Database Schema

### Profiles Table
- `id` (UUID, references auth.users)
- `name` (TEXT, required)
- `age` (INTEGER)
- `gender` (TEXT)
- `bio` (TEXT, max 500 chars)
- `interests` (TEXT[])
- `occupation` (TEXT, optional)
- `education` (TEXT, optional)
- `location` (TEXT, optional)
- `photo_urls` (TEXT[])
- `profile_completion_percentage` (INTEGER)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## Next Steps

According to the implementation plan, the next epic to implement is:

### Epic 2: Core Matching Experience
- Daily Card Deck Generation
- Card Viewing Interface
- Like/Pass Actions
- Selection Progress Tracking
- Daily Reading Completion

## Development

- Run linting: `npm run lint`
- Build for production: `npm run build`
- Start production server: `npm start`

## License

[Your License Here]


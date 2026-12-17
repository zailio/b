# EduTrack - School Management System

## Overview

EduTrack is a comprehensive web-based school management system designed to streamline academic administration. It provides tools for managing departments, classes, teachers, students, and attendance tracking with real-time updates and detailed reporting capabilities.

## Features

- **Department Management** - Create, edit, and archive academic departments
- **Class Management** - Organize classes by department, semester, and academic year
- **Teacher Management** - Track teacher profiles, roles (HOD, Class Head), and subject assignments
- **Student Management** - Maintain student records with attendance tracking
- **Attendance Tracking** - Real-time attendance marking with automatic status calculation
- **Timetable Management** - Visual calendar-based timetable scheduling
- **Reports & Analytics** - Attendance statistics and exception reporting

## Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Components**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router DOM
- **Forms**: React Hook Form with Zod validation
- **Date Handling**: date-fns
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn package manager

### Installation

```bash
# Clone the repository
git clone <repository-url>

# Navigate to project directory
cd edutrack

# Install dependencies
npm install

# Start development server
npm run dev
```

### Build for Production

```bash
npm run build
```

The production build will be generated in the `dist` folder.

## Project Structure

```
src/
├── components/     # Reusable UI components
├── contexts/       # React context providers (Auth)
├── data/          # Mock data for development
├── hooks/         # Custom React hooks
├── lib/           # Utility functions
├── pages/         # Page components
└── types/         # TypeScript type definitions
```

## Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_APP_TITLE=EduTrack
```

### ESLint & TypeScript

The project uses strict TypeScript and ESLint configurations. Run linting with:

```bash
npm run lint
```

## Browser Support

- Chrome (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Edge (latest 2 versions)

## License

Copyright (c) 2024 EduTrack. All rights reserved.
# b

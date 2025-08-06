# Overview

This is a full-stack ecommerce web application for "California Lifestyle Co.", a vintage 1970s-inspired apparel brand. The application features a modern React frontend with a Node.js/Express backend, designed for content management and product showcase with admin editing capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript, built using Vite for fast development and optimized builds
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, modern UI components
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Comprehensive set of accessible components from Radix UI primitives via shadcn/ui

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Development**: Hot reload with Vite integration for seamless full-stack development
- **API Design**: RESTful endpoints with structured error handling and request logging

## Data Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL (configured for production via DATABASE_URL)
- **Schema**: Shared schema definitions between frontend and backend for type safety
- **Storage**: In-memory storage implementation for development, with interface for database abstraction

## Content Management System
- **Editable Content**: Live editing system allowing admin users to modify text and images directly on the frontend
- **Admin Authentication**: Password-based admin access with session management
- **Real-time Updates**: Content changes reflect immediately through optimistic updates and cache invalidation

## Key Features
- **Responsive Design**: Mobile-first approach with breakpoint-based layouts
- **Image Handling**: File upload system with validation and size limits for product and content images
- **Product Management**: CRUD operations for product catalog with categories and sizing options
- **Hero Carousel**: Multi-slide carousel with editable content and background images
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

## Development Tools
- **Build System**: Vite with React plugin and runtime error overlay for development
- **Type Safety**: Comprehensive TypeScript configuration with path mapping
- **Code Quality**: ESLint integration and strict TypeScript compiler options
- **Hot Reload**: Full-stack hot reload with Vite middleware integration

# External Dependencies

## Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form with resolvers
- **Build Tools**: Vite, TypeScript, PostCSS with Autoprefixer
- **Backend Framework**: Express.js with middleware for JSON parsing and CORS

## UI and Styling
- **Component Library**: Complete Radix UI primitives suite for accessible components
- **Styling**: Tailwind CSS with class variance authority for component variants
- **Icons**: Lucide React icons and React Icons for comprehensive iconography
- **Utilities**: clsx and tailwind-merge for conditional styling

## Database and Validation
- **ORM**: Drizzle ORM with PostgreSQL driver (@neondatabase/serverless)
- **Validation**: Zod for runtime type validation and schema validation
- **Database Integration**: Drizzle-Zod for seamless schema-to-validation integration

## State Management and API
- **Data Fetching**: TanStack React Query for server state management
- **HTTP Client**: Fetch API with custom wrapper for consistent error handling
- **Caching**: React Query's built-in caching with infinite stale time configuration

## File Handling and Utilities
- **File Uploads**: Multer middleware for handling multipart form data
- **Date Handling**: date-fns for date manipulation and formatting
- **Carousel**: Embla Carousel React for image and content carousels
- **Session Storage**: connect-pg-simple for PostgreSQL session storage (production ready)

## Development and Deployment
- **Build Output**: Separate client and server builds with esbuild for server bundling
- **Environment**: NODE_ENV-based configuration for development/production modes
- **Database Migrations**: Drizzle Kit for schema migrations and database management
- **Replit Integration**: Specialized plugins for Replit development environment
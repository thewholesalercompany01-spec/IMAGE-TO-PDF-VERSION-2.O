# PDF Tools Application

## Overview

This is a React-based PDF manipulation application that allows users to convert images to PDF files and merge multiple PDF documents. The application features a modern, responsive interface built with React, TypeScript, and shadcn/ui components. It provides client-side PDF processing capabilities using the pdf-lib library for high-performance document manipulation without requiring server-side processing.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Build System**: Vite for fast development and optimized production builds
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, accessible UI components
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React hooks for local state, TanStack Query for server state management
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Server**: Express.js with TypeScript support
- **Development**: Hot module replacement via Vite integration for seamless development experience
- **Database Layer**: Drizzle ORM configured for PostgreSQL with type-safe database operations
- **Session Management**: Express sessions with PostgreSQL storage using connect-pg-simple
- **API Structure**: RESTful API design with centralized error handling and request logging

### Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon serverless database for scalable cloud storage
- **ORM**: Drizzle ORM for type-safe database queries and migrations
- **Schema Management**: Centralized schema definitions in shared directory for consistent data types
- **Development Storage**: In-memory storage implementation for development and testing

### PDF Processing Architecture
- **Client-Side Processing**: pdf-lib library for all PDF operations to ensure user privacy and reduce server load
- **Image Conversion**: Direct browser-based image to PDF conversion with configurable page sizes and quality settings
- **PDF Merging**: Client-side PDF document merging with bookmark preservation and metadata handling
- **File Validation**: Zod schemas for runtime file type and size validation

### External Dependencies
- **Database**: Neon PostgreSQL serverless database for production data storage
- **UI Components**: Radix UI primitives via shadcn/ui for accessible, composable interface elements
- **File Processing**: pdf-lib for comprehensive PDF manipulation capabilities
- **Development Tools**: Replit integration for cloud development environment with error overlays and cartographer support
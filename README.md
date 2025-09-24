# University Management System (UMS)

A comprehensive university management system built with modern technologies and clean architecture principles.

## Architecture Overview

This project follows a modular architecture with clear separation of concerns:

- **Backend**: NestJS with TypeScript, PostgreSQL, Prisma ORM
- **Frontend**: Next.js 14 with TypeScript and Tailwind CSS
- **Database**: PostgreSQL with Redis for caching
- **Infrastructure**: Docker containerization

## Project Structure

```
ums/
├── backend/           # NestJS API server
├── frontend/          # Next.js web application
├── shared/            # Shared types and utilities
├── docs/              # Documentation and ERD
├── docker-compose.yml # Development environment
└── README.md          # This file
```

## Key Features

- **User Management**: Students, Faculty, and Administrators
- **Course Management**: Course creation, scheduling, and management
- **Enrollment System**: Student course enrollment and management
- **Grade Management**: Grade assignment and transcript generation
- **Department Management**: Academic department organization
- **Semester Management**: Academic calendar and semester tracking

## Technology Stack

### Backend
- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT with refresh tokens
- **Caching**: Redis
- **Validation**: class-validator & class-transformer
- **Documentation**: Swagger/OpenAPI

### Frontend
- **Framework**: Next.js 14
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Forms**: React Hook Form with Zod validation
- **UI Components**: shadcn/ui

### Development
- **Containerization**: Docker & Docker Compose
- **Code Quality**: ESLint, Prettier
- **Testing**: Jest, Supertest
- **CI/CD**: GitHub Actions (future)

## Getting Started

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- Git

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ums
   ```

2. **Start the development environment**
   ```bash
   docker-compose up -d
   ```

3. **Install dependencies**
   ```bash
   # Backend
   cd backend && npm install
   
   # Frontend
   cd ../frontend && npm install
   ```

4. **Run database migrations**
   ```bash
   cd backend
   npx prisma migrate dev
   npx prisma generate
   ```

5. **Start development servers**
   ```bash
   # Backend (Terminal 1)
   cd backend && npm run start:dev
   
   # Frontend (Terminal 2)
   cd frontend && npm run dev
   ```

## API Documentation

Once the backend is running, visit:
- Swagger UI: `http://localhost:3001/api/docs`
- API JSON: `http://localhost:3001/api/docs-json`

## Database Schema

See `docs/erd.md` for the complete Entity Relationship Diagram and database design.

## Contributing

1. Follow the established code style and architecture patterns
2. Write tests for new features
3. Update documentation as needed
4. Follow conventional commit messages

## License

This project is licensed under the MIT License.
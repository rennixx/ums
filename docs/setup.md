# University Management System - Development Setup Guide

## Prerequisites

Before setting up the UMS development environment, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **Docker** and **Docker Compose**
- **Git**
- **PostgreSQL CLI tools** (optional, for manual database management)

## Quick Start (Recommended)

### 1. Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd ums

# Start the database and Redis services
docker-compose -f docker-compose.dev.yml up -d

# Setup backend
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npx prisma generate
npm run prisma:seed

# Setup frontend
cd ../frontend
cp .env.example .env
npm install

# Start development servers
# Terminal 1 - Backend
cd backend && npm run start:dev

# Terminal 2 - Frontend  
cd frontend && npm run dev
```

### 2. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Documentation**: http://localhost:3001/api/docs
- **Database Admin (pgAdmin)**: http://localhost:5050
  - Email: admin@university.edu
  - Password: admin123

## Manual Setup (Alternative)

If you prefer to set up services manually without Docker:

### 1. Database Setup

```bash
# Install and start PostgreSQL
# Create database
createdb ums_db

# Install and start Redis
# Redis should be running on default port 6379
```

### 2. Environment Configuration

Update the `.env` files in both backend and frontend directories:

**Backend (.env)**:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/ums_db"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-secret-key-minimum-32-characters"
JWT_REFRESH_SECRET="your-refresh-secret-minimum-32-characters"
```

**Frontend (.env)**:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXTAUTH_SECRET=your-nextauth-secret
```

### 3. Database Migration and Seeding

```bash
cd backend
npx prisma migrate dev
npx prisma generate
npm run prisma:seed
```

## Default User Accounts

After seeding, you can use these accounts for testing:

### Administrator
- **Email**: admin@university.edu
- **Password**: admin123
- **Role**: Super Admin

### Faculty Member
- **Email**: faculty@university.edu
- **Password**: faculty123
- **Role**: Faculty
- **Department**: Computer Science

### Student
- **Email**: student@university.edu
- **Password**: student123
- **Role**: Student
- **Program**: BS Computer Science

## Development Workflow

### Running Tests

```bash
# Backend tests
cd backend
npm run test
npm run test:e2e

# Frontend tests
cd frontend
npm run test
```

### Database Operations

```bash
# Reset database
cd backend
npx prisma migrate reset

# Create new migration
npx prisma migrate dev --name your_migration_name

# View database in Prisma Studio
npx prisma studio
```

### Code Quality

```bash
# Format code
npm run format

# Lint code
npm run lint

# Type checking
npm run type-check
```

## Project Structure

```
ums/
├── backend/                 # NestJS API server
│   ├── src/
│   │   ├── modules/        # Feature modules
│   │   ├── shared/         # Shared utilities
│   │   └── config/         # Configuration files
│   ├── prisma/             # Database schema and migrations
│   └── test/               # Test files
├── frontend/               # Next.js web application
│   ├── src/
│   │   ├── app/           # App router pages
│   │   ├── components/    # React components
│   │   ├── lib/          # Utility functions
│   │   ├── store/        # State management
│   │   └── types/        # TypeScript definitions
├── shared/                # Shared types and utilities
├── docs/                  # Documentation
└── docker-compose*.yml   # Docker configurations
```

## API Documentation

The API is documented using Swagger/OpenAPI. After starting the backend server, visit:

- **Interactive Docs**: http://localhost:3001/api/docs
- **JSON Schema**: http://localhost:3001/api/docs-json

## Environment Variables Reference

### Backend Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `DATABASE_URL` | PostgreSQL connection string | - | ✅ |
| `REDIS_URL` | Redis connection string | - | ✅ |
| `JWT_SECRET` | JWT signing secret | - | ✅ |
| `JWT_REFRESH_SECRET` | Refresh token secret | - | ✅ |
| `JWT_EXPIRES_IN` | Access token expiration | 15m | ❌ |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiration | 7d | ❌ |
| `PORT` | Server port | 3001 | ❌ |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:3000 | ❌ |

### Frontend Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | - | ✅ |
| `NEXTAUTH_URL` | NextAuth.js URL | - | ✅ |
| `NEXTAUTH_SECRET` | NextAuth.js secret | - | ✅ |

## Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Check what's using the port
   lsof -i :3000  # or :3001, :5432, etc.
   
   # Kill the process
   kill -9 <PID>
   ```

2. **Database connection issues**
   ```bash
   # Check if PostgreSQL is running
   docker-compose -f docker-compose.dev.yml ps
   
   # View logs
   docker-compose -f docker-compose.dev.yml logs postgres
   ```

3. **Prisma issues**
   ```bash
   # Regenerate Prisma client
   npx prisma generate
   
   # Reset database
   npx prisma migrate reset
   ```

4. **Dependencies issues**
   ```bash
   # Clear node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

### Getting Help

- Check the API documentation at http://localhost:3001/api/docs
- Review the database schema in `backend/prisma/schema.prisma`
- Check application logs in the terminal
- Use Prisma Studio for database inspection: `npx prisma studio`

## Production Deployment

For production deployment instructions, see `docs/deployment.md`.

## Contributing

1. Follow the established code style and architecture patterns
2. Write tests for new features
3. Update documentation as needed
4. Follow conventional commit messages
5. Create feature branches from `develop`
6. Submit pull requests for review
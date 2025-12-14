# AMS (Account Management System)

A full-stack Account Management System built with Django (backend) and Next.js (frontend) for managing accounts, transactions, bills, invoices, and payments.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Development Setup](#development-setup)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Management Commands](#management-commands)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Deployment](#deployment)
  - [Backend Deployment](#backend-deployment)
  - [Frontend Deployment](#frontend-deployment)

## Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.13+** - [Download Python](https://www.python.org/downloads/)
- **Node.js 20+** and **pnpm** - [Download Node.js](https://nodejs.org/) and [Install pnpm](https://pnpm.io/installation)
- **PostgreSQL** - [Download PostgreSQL](https://www.postgresql.org/download/)
- **uv** (Python package manager) - [Install uv](https://github.com/astral-sh/uv)
- **Git** - [Download Git](https://git-scm.com/downloads)

## Project Structure

```
ams/
├── backend/          # Django backend application
│   ├── account/      # Account management app
│   ├── billing/      # Billing and invoice management
│   ├── core/         # Core Django settings and configuration
│   ├── monitor/      # Activity monitoring and logging
│   ├── security/     # User authentication and authorization
│   ├── transaction/  # Transaction management
│   ├── utils/        # Utility functions
│   ├── manage.py     # Django management script
│   ├── requirements.txt
│   └── Procfile      # Deployment configuration
│
└── frontend/         # Next.js frontend application
    ├── app/          # Next.js app directory
    ├── components/   # React components
    ├── features/     # Feature-based modules
    ├── hooks/        # Custom React hooks
    ├── lib/          # Utility libraries
    └── package.json
```

## Development Setup

### Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Install Python dependencies using uv:**
   ```bash
   uv sync
   ```
   
   Or if you prefer using pip:
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables:**
   Create a `.env` file in the `backend` directory with the following variables:
   ```env
   # Database Configuration
   PGDATABASE=your_database_name
   PGUSER=your_database_user
   PGPASSWORD=your_database_password
   PGHOST=localhost
   PGPORT=5432
   PGSSLMODE=disable

   # Django Secret Key (generate a new one for production)
   SECRET_KEY=your-secret-key-here

   # Pusher Configuration (for real-time notifications)
   PUSHER_APP_ID=your_pusher_app_id
   PUSHER_KEY=your_pusher_key
   PUSHER_SECRET=your_pusher_secret
   PUSHER_CLUSTER=ap1

   # Email Configuration
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USE_TLS=True
   EMAIL_HOST_USER=your_email@gmail.com
   EMAIL_HOST_PASSWORD=your_app_password
   DEFAULT_FROM_EMAIL=your_email@gmail.com
   ```

4. **Create and run database migrations:**
   ```bash
   # Using uv
   uv run python manage.py makemigrations
   uv run python manage.py migrate

   # Or using standard Python
   python manage.py makemigrations
   python manage.py migrate
   ```

5. **Create a superuser (optional, for admin access):**
   ```bash
   uv run python manage.py createsuperuser
   # or
   python manage.py createsuperuser
   ```

6. **Set up default groups (IMPORTANT):**
   ```bash
   uv run python manage.py setup_groups
   # or
   python manage.py setup_groups
   ```
   
   This command creates the default groups (MANAGER and ACCOUNTANT) in the system. After running this command, you need to manually assign permissions to these groups in the Django admin panel.

7. **Collect static files:**
   ```bash
   uv run python manage.py collectstatic --noinput
   # or
   python manage.py collectstatic --noinput
   ```

8. **Run the development server:**
   ```bash
   uv run python manage.py runserver
   # or
   python manage.py runserver
   ```
   
   The backend will be available at `http://localhost:8000`
   - API endpoints: `http://localhost:8000/api/`
   - Admin panel: `http://localhost:8000/admin/`

### Frontend Setup

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Set up environment variables (if needed):**
   Create a `.env.local` file in the `frontend` directory:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   NEXT_PUBLIC_PUSHER_KEY=your_pusher_key
   NEXT_PUBLIC_PUSHER_CLUSTER=ap1
   ```

4. **Run the development server:**
   ```bash
   pnpm dev
   ```
   
   The frontend will be available at `http://localhost:3000`

5. **Generate API client (if OpenAPI schema changes):**
   ```bash
   pnpm generate
   ```

## Management Commands

### Setup Groups Command

The `setup_groups` management command creates default groups for the system. This is essential for role-based access control.

**Usage:**
```bash
# Using uv
uv run python manage.py setup_groups

# Or using standard Python
python manage.py setup_groups
```

**What it does:**
- Creates two default groups:
  - **MANAGER**: For managers with read, approve, and delete access
  - **ACCOUNTANT**: For accountants with moderate access to transactions, accounts, bills, invoices, and payments

**Important Notes:**
After running this command, you **MUST** manually configure permissions for these groups in the Django admin panel:

1. Go to `http://localhost:8000/admin/auth/group/`
2. Click on each group (MANAGER and ACCOUNTANT)
3. Assign the appropriate permissions:

   **MANAGER Role Permissions:**
   - All `view_*` permissions
   - All `change_*` permissions (includes approval updates)
   - All `delete_*` permissions
   - `view_report` permission

   **ACCOUNTANT Role Permissions:**
   - `add_transaction`, `view_transaction`, `change_transaction`
   - `add_account`, `view_account`, `change_account`
   - `add_bill`, `view_bill`, `change_bill`
   - `add_invoice`, `view_invoice`, `change_invoice`
   - `add_paymentdetails`, `view_paymentdetails`, `change_paymentdetails`
   - `view_activitylog` (read-only monitoring)

   **Neither role should have:**
   - Permissions on Alert, ActivityLog changes/deletes (system-generated)
   - User/Group management (keep that for superusers only)

### Other Django Management Commands

```bash
# Create migrations
uv run python manage.py makemigrations

# Apply migrations
uv run python manage.py migrate

# Create superuser
uv run python manage.py createsuperuser

# Collect static files
uv run python manage.py collectstatic

# Django shell
uv run python manage.py shell

# Run tests
uv run python manage.py test
```

## Environment Variables

### Backend Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `PGDATABASE` | PostgreSQL database name | Yes | - |
| `PGUSER` | PostgreSQL username | Yes | - |
| `PGPASSWORD` | PostgreSQL password | Yes | - |
| `PGHOST` | PostgreSQL host | Yes | localhost |
| `PGPORT` | PostgreSQL port | No | 5432 |
| `PGSSLMODE` | PostgreSQL SSL mode | No | disable |
| `SECRET_KEY` | Django secret key | Yes | - |
| `PUSHER_APP_ID` | Pusher application ID | No | - |
| `PUSHER_KEY` | Pusher key | No | - |
| `PUSHER_SECRET` | Pusher secret | No | - |
| `PUSHER_CLUSTER` | Pusher cluster | No | ap1 |
| `EMAIL_HOST` | SMTP server host | No | smtp.gmail.com |
| `EMAIL_PORT` | SMTP server port | No | 587 |
| `EMAIL_USE_TLS` | Use TLS for email | No | True |
| `EMAIL_HOST_USER` | Email username | No | - |
| `EMAIL_HOST_PASSWORD` | Email password/app password | No | - |
| `DEFAULT_FROM_EMAIL` | Default sender email | No | EMAIL_HOST_USER |

### Frontend Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | Yes | http://localhost:8000/api |
| `NEXT_PUBLIC_PUSHER_KEY` | Pusher public key | No | - |
| `NEXT_PUBLIC_PUSHER_CLUSTER` | Pusher cluster | No | ap1 |

## Running the Application

### Development Mode

1. **Start the backend:**
   ```bash
   cd backend
   uv run python manage.py runserver
   ```

2. **Start the frontend (in a new terminal):**
   ```bash
   cd frontend
   pnpm dev
   ```

3. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000/api
   - Admin Panel: http://localhost:8000/admin

## Deployment

### Backend Deployment

The backend is configured for deployment on platforms like Railway, Heroku, or similar services using the `Procfile`.

#### Railway Deployment

1. **Create a Railway project** and connect your repository

2. **Set environment variables** in Railway dashboard:
   - All backend environment variables listed above
   - Set `DEBUG=False` for production
   - Set `ALLOWED_HOSTS` appropriately

3. **Configure PostgreSQL:**
   - Add a PostgreSQL service in Railway
   - Railway automatically provides `PGDATABASE`, `PGUSER`, `PGPASSWORD`, `PGHOST`, `PGPORT`, and `PGSSLMODE`

4. **Deploy:**
   - Railway will automatically detect the `Procfile` and deploy using Gunicorn
   - The Procfile contains: `web: gunicorn backend.wsgi --log-file -`

5. **Run migrations and setup:**
   ```bash
   # In Railway console or via CLI
   python manage.py migrate
   python manage.py setup_groups
   python manage.py collectstatic --noinput
   ```

#### Heroku Deployment

1. **Install Heroku CLI** and login:
   ```bash
   heroku login
   ```

2. **Create a Heroku app:**
   ```bash
   heroku create your-app-name
   ```

3. **Add PostgreSQL addon:**
   ```bash
   heroku addons:create heroku-postgresql:hobby-dev
   ```

4. **Set environment variables:**
   ```bash
   heroku config:set SECRET_KEY=your-secret-key
   heroku config:set DEBUG=False
   # Add other environment variables as needed
   ```

5. **Deploy:**
   ```bash
   git push heroku main
   ```

6. **Run migrations and setup:**
   ```bash
   heroku run python manage.py migrate
   heroku run python manage.py setup_groups
   heroku run python manage.py collectstatic --noinput
   ```

#### General Deployment Steps

1. **Prepare static files:**
   ```bash
   python manage.py collectstatic --noinput
   ```

2. **Run migrations:**
   ```bash
   python manage.py migrate
   ```

3. **Set up groups:**
   ```bash
   python manage.py setup_groups
   ```

4. **Create superuser (if needed):**
   ```bash
   python manage.py createsuperuser
   ```

5. **Configure CORS and ALLOWED_HOSTS:**
   - Update `CORS_ALLOWED_ORIGINS` in `settings.py` with your frontend URL
   - Update `ALLOWED_HOSTS` with your backend domain
   - Update `CSRF_TRUSTED_ORIGINS` with your frontend URL

### Frontend Deployment

#### Vercel Deployment (Recommended)

1. **Install Vercel CLI:**
   ```bash
   npm i -g vercel
   ```

2. **Deploy:**
   ```bash
   cd frontend
   vercel
   ```

3. **Set environment variables** in Vercel dashboard:
   - `NEXT_PUBLIC_API_URL`: Your backend API URL
   - `NEXT_PUBLIC_PUSHER_KEY`: Your Pusher key
   - `NEXT_PUBLIC_PUSHER_CLUSTER`: Your Pusher cluster

4. **Build and deploy:**
   ```bash
   pnpm build
   vercel --prod
   ```

#### Other Platforms

For other platforms (Netlify, AWS, etc.):

1. **Build the application:**
   ```bash
   cd frontend
   pnpm build
   ```

2. **Deploy the `.next` folder** or use platform-specific deployment methods

3. **Set environment variables** in your platform's dashboard

## Additional Notes

- **Database**: The project uses PostgreSQL. Make sure PostgreSQL is running before starting the backend.
- **Static Files**: Static files are served using WhiteNoise in production.
- **Media Files**: Media files (uploads) are stored in the `backend/media/` directory. For production, consider using cloud storage (AWS S3, Cloudinary, etc.).
- **CORS**: CORS is configured to allow requests from the frontend. Update `CORS_ALLOWED_ORIGINS` in `settings.py` for production.
- **Security**: Never commit `.env` files or sensitive information. Use environment variables for all secrets.
- **API Documentation**: The API uses Django Ninja. API documentation is available at `/api/docs` when running the backend.

## Troubleshooting

### Backend Issues

- **Database connection errors**: Check PostgreSQL is running and environment variables are correct
- **Migration errors**: Try `python manage.py migrate --run-syncdb`
- **Static files not loading**: Run `python manage.py collectstatic`

### Frontend Issues

- **API connection errors**: Check `NEXT_PUBLIC_API_URL` is set correctly
- **Build errors**: Clear `.next` folder and `node_modules`, then reinstall dependencies
- **Type errors**: Run `pnpm generate` to regenerate API client types

## License

[Add your license here]

## Contributing

[Add contribution guidelines here]


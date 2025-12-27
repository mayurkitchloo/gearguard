# GearGuard - The Ultimate Maintenance Tracker

A production-ready full-stack web application for managing equipment maintenance, built with React.js, Node.js, Express.js, and MySQL.

## 🎯 Features

- **Equipment Management**: Complete CRUD operations for equipment tracking
- **Maintenance Teams**: Organize technicians into teams
- **Maintenance Requests**: Support for both corrective (breakdown) and preventive (routine) maintenance
- **Kanban Board**: Drag-and-drop interface for managing request status
- **Calendar View**: Visual calendar for scheduling preventive maintenance
- **Role-Based Access Control**: Admin, Manager, and Technician roles
- **JWT Authentication**: Secure user authentication and authorization
- **Auto-Assignment**: Automatic team and technician assignment based on equipment configuration

## 🛠 Tech Stack

### Frontend
- React.js 18 (Functional components with hooks)
- React Router for navigation
- React Beautiful DnD for drag-and-drop
- React Calendar for calendar view
- Axios for API calls
- Modern CSS with responsive design

### Backend
- Node.js
- Express.js
- Sequelize ORM
- MySQL Database
- JWT Authentication
- Bcrypt for password hashing

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## 🚀 Installation & Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd hackathon
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=gearguard_db
DB_PORT=3306

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

PORT=5000
NODE_ENV=development

FRONTEND_URL=http://localhost:3000
```

Create the MySQL database:

```sql
CREATE DATABASE gearguard_db;
```

Start the backend server:

```bash
npm start
# or for development with auto-reload
npm run dev
```

The backend will automatically create tables on first run.

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_FRONTEND_URL=http://localhost:3000
```

Start the frontend development server:

```bash
npm start
```

The application will open at `http://localhost:3000`

## 📁 Project Structure

```
hackathon/
├── backend/
│   ├── config/
│   │   └── database.js          # Sequelize configuration
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── equipment.controller.js
│   │   ├── maintenanceRequest.controller.js
│   │   └── team.controller.js
│   ├── middleware/
│   │   └── auth.middleware.js   # JWT authentication & authorization
│   ├── models/
│   │   ├── User.js
│   │   ├── Equipment.js
│   │   ├── MaintenanceTeam.js
│   │   ├── MaintenanceRequest.js
│   │   └── index.js             # Model associations
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── equipment.routes.js
│   │   ├── maintenanceRequest.routes.js
│   │   └── team.routes.js
│   ├── services/
│   │   └── maintenanceRequest.service.js  # Business logic
│   ├── server.js                # Express server entry point
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.js        # Main layout with sidebar
│   │   │   ├── PrivateRoute.js  # Protected route wrapper
│   │   │   └── MaintenanceRequestModal.js
│   │   ├── context/
│   │   │   └── AuthContext.js   # Authentication context
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── EquipmentList.js
│   │   │   ├── EquipmentDetail.js
│   │   │   ├── EquipmentForm.js
│   │   │   ├── KanbanBoard.js
│   │   │   ├── CalendarView.js
│   │   │   └── TeamManagement.js
│   │   ├── services/
│   │   │   └── api.js           # API service layer
│   │   ├── App.js               # Main app component
│   │   └── index.js             # Entry point
│   └── package.json
│
└── README.md
```

## 🔐 Default User Roles

- **Admin**: Full access to all features
- **Manager**: Can manage equipment, teams, and create preventive maintenance
- **Technician**: Can view and work on assigned maintenance requests

## 📊 Database Schema

### Users
- id, name, email, password, role, team_id

### Equipment
- id, name, serial_number (unique), department, assigned_employee, purchase_date, warranty_expiry, location, maintenance_team_id, default_technician_id, is_scrapped

### Maintenance Teams
- id, team_name

### Maintenance Requests
- id, subject, type (CORRECTIVE | PREVENTIVE), equipment_id, maintenance_team_id, assigned_technician_id, scheduled_date, duration_hours, status (NEW | IN_PROGRESS | REPAIRED | SCRAP)

## 🔄 Business Logic

### Corrective Maintenance Flow
1. Any logged-in user can create a request
2. Equipment selection auto-fetches maintenance team and default technician
3. Initial status: NEW
4. Technician/Manager assigns themselves → Status: IN_PROGRESS
5. Technician completes with duration → Status: REPAIRED
6. If moved to SCRAP → Equipment marked as scrapped

### Preventive Maintenance Flow
1. Only Managers/Admins can create preventive requests
2. Scheduled date is required
3. Requests appear in Calendar View on scheduled date

## 🎨 Key Features

### Kanban Board
- Drag and drop between columns (New, In Progress, Repaired, Scrap)
- Visual indicators for overdue requests
- Shows equipment name, assigned technician, and scheduled date

### Calendar View
- Shows only PREVENTIVE maintenance requests
- Click a date to create new request
- Visual markers for pending/completed requests

### Equipment Detail Page
- Smart "Maintenance" button showing related requests
- Badge showing count of open requests
- Full maintenance history

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile

### Equipment
- `GET /api/equipment` - Get all equipment (with filters)
- `GET /api/equipment/:id` - Get equipment by ID
- `POST /api/equipment` - Create equipment (Admin/Manager only)
- `PUT /api/equipment/:id` - Update equipment (Admin/Manager only)
- `DELETE /api/equipment/:id` - Delete equipment (Admin/Manager only)

### Maintenance Requests
- `GET /api/maintenance-requests` - Get all requests (with filters)
- `GET /api/maintenance-requests/:id` - Get request by ID
- `POST /api/maintenance-requests` - Create request
- `PATCH /api/maintenance-requests/:id/status` - Update status (drag & drop)
- `PATCH /api/maintenance-requests/:id/assign` - Assign technician
- `GET /api/maintenance-requests/preventive` - Get preventive requests for calendar
- `GET /api/maintenance-requests/auto-fill/:equipmentId` - Auto-fill from equipment

### Teams
- `GET /api/teams` - Get all teams
- `GET /api/teams/:id` - Get team by ID
- `POST /api/teams` - Create team (Admin/Manager only)
- `PUT /api/teams/:id` - Update team (Admin/Manager only)
- `DELETE /api/teams/:id` - Delete team (Admin/Manager only)
- `POST /api/teams/:id/assign-user` - Assign user to team
- `DELETE /api/teams/user/:userId` - Remove user from team

## 🧪 Testing

To test the application:

1. Register a new user (start with Admin role for full access)
2. Create a Maintenance Team
3. Add Equipment with assigned team and default technician
4. Create maintenance requests (corrective or preventive)
5. Use the Kanban board to manage request status
6. View preventive maintenance in the Calendar

## 📝 Notes

- All passwords are hashed using bcrypt
- JWT tokens expire after 7 days (configurable)
- Database tables are auto-created on first run
- CORS is configured for frontend URL
- Role-based access control is enforced on both frontend and backend

## 🐛 Troubleshooting

### Database Connection Issues
- Verify MySQL is running
- Check database credentials in `.env`
- Ensure database exists

### CORS Errors
- Verify `FRONTEND_URL` in backend `.env` matches frontend URL
- Check `REACT_APP_API_URL` in frontend `.env`

### JWT Errors
- Ensure `JWT_SECRET` is set in backend `.env`
- Clear localStorage and login again

## 📄 License

This project is created for demonstration purposes.

## 👥 Contributing

This is a hackathon project. For production use, consider:
- Adding input validation and sanitization
- Implementing rate limiting
- Adding comprehensive error logging
- Writing unit and integration tests
- Adding database migrations
- Implementing audit logs
- Adding email notifications
- Enhancing security measures


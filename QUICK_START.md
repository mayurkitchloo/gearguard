# Quick Start Guide - GearGuard

## 🚀 Quick Setup (5 minutes)

### Step 1: Database Setup
```sql
-- Open MySQL and run:
CREATE DATABASE gearguard_db;
```

### Step 2: Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm start
```

Backend will run on `http://localhost:5000`

### Step 3: Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm start
```

Frontend will open at `http://localhost:3000`

## 📝 First Steps

1. **Register an Admin Account**
   - Go to `/register`
   - Create an account with role "Admin"
   - Login with your credentials

2. **Create a Maintenance Team**
   - Navigate to "Teams" from sidebar
   - Click "Create Team"
   - Enter team name (e.g., "Electrical Team")

3. **Add Equipment**
   - Go to "Equipment"
   - Click "Add Equipment"
   - Fill in equipment details
   - Assign a maintenance team
   - Assign a default technician

4. **Create Maintenance Request**
   - Go to Equipment detail page
   - Click "Create Request"
   - Fill in subject and type
   - For preventive: Set scheduled date

5. **Use Kanban Board**
   - Go to "Kanban Board"
   - Drag requests between columns
   - Update status by dragging

6. **View Calendar**
   - Go to "Calendar"
   - See all preventive maintenance
   - Click date to see scheduled tasks

## 🔑 Key Features to Test

### Corrective Maintenance Flow
1. Create equipment
2. Create corrective maintenance request
3. Auto-assignment should happen
4. Drag to "In Progress" → Assign yourself
5. Drag to "Repaired" → Enter duration
6. Equipment shows in history

### Preventive Maintenance Flow
1. Login as Manager/Admin
2. Create preventive request with scheduled date
3. View in Calendar
4. Complete on scheduled date

### Equipment Scrapping
1. Move request to "Scrap" column
2. Equipment automatically marked as scrapped
3. Equipment shows "Scrapped" badge

## 🎯 Test Scenarios

1. **Role Testing**
   - Technician can only see their team's requests
   - Manager can create preventive maintenance
   - Admin has full access

2. **Auto-Assignment**
   - Select equipment → Team and technician auto-filled
   - Request created with default technician

3. **Team Restrictions**
   - Technician can only work on their team's requests
   - Manager/Admin can access all teams

## 🐛 Common Issues

**Issue: Cannot connect to database**
- Check MySQL is running
- Verify `.env` credentials
- Ensure database exists

**Issue: CORS errors**
- Check `FRONTEND_URL` in backend `.env`
- Verify frontend is running on port 3000

**Issue: JWT errors**
- Clear browser localStorage
- Login again
- Check `JWT_SECRET` in backend `.env`

## 📚 Next Steps

- Explore all features
- Create multiple teams
- Add various equipment
- Test different maintenance workflows
- Try different user roles

Enjoy using GearGuard! 🎉


# Database Setup Guide - GearGuard

## Step 1: Install MySQL

If you don't have MySQL installed:

**Windows:**

- Download from: https://dev.mysql.com/downloads/installer/
- Or use XAMPP: https://www.apachefriends.org/

**macOS:**

```bash
brew install mysql
brew services start mysql
```

**Linux (Ubuntu/Debian):**

```bash
sudo apt update
sudo apt install mysql-server
sudo systemctl start mysql
```

## Step 2: Create the Database

Open MySQL command line or MySQL Workbench and run:

```sql
CREATE DATABASE gearguard_db;
```

Or if you need to specify character set:

```sql
CREATE DATABASE gearguard_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Verify the database was created:

```sql
SHOW DATABASES;
```

You should see `gearguard_db` in the list.

## Step 3: Create Backend .env File

1. Navigate to the `backend` folder
2. Create a file named `.env` (no extension)
3. Copy and paste the following content, then update with your MySQL credentials:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=gearguard_db
DB_PORT=3306

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_min_32_chars
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

**Important:** Replace `your_mysql_password_here` with your actual MySQL root password (or the password for the user you want to use).

**Important:** Replace `your_super_secret_jwt_key_change_this_in_production_min_32_chars` with a secure random string (at least 32 characters).

## Step 4: Install Backend Dependencies

```bash
cd backend
npm install
```

## Step 5: Test Database Connection

Start the backend server:

```bash
npm start
```

You should see:

```
✅ Database connection established successfully.
✅ Database models synchronized.
🚀 Server is running on port 5000
```

If you see errors, check the troubleshooting section below.

## Step 6: Tables Will Be Auto-Created

The application uses Sequelize's `sync()` method which automatically creates all tables:

- `users`
- `maintenance_teams`
- `equipment`
- `maintenance_requests`

**Note:** The `alter: false` setting means tables won't be modified if they already exist. To recreate tables in development, you can change `alter: false` to `force: true` in `server.js` (line 57), but this will DELETE all existing data!

## Troubleshooting

### Error: "Access denied for user"

- Check your MySQL username and password in `.env`
- Verify the user has privileges: `GRANT ALL PRIVILEGES ON gearguard_db.* TO 'your_user'@'localhost';`
- Or use root user (for development only)

### Error: "Unknown database 'gearguard_db'"

- Make sure you created the database (Step 2)
- Verify the database name in `.env` matches exactly

### Error: "Can't connect to MySQL server"

- Check if MySQL service is running:
  - Windows: Check Services, look for MySQL
  - macOS: `brew services list`
  - Linux: `sudo systemctl status mysql`
- Verify `DB_HOST` and `DB_PORT` in `.env`
- Try `localhost` or `127.0.0.1` for `DB_HOST`

### Error: "Client does not support authentication protocol"

This happens with MySQL 8.0+. Run:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'your_password';
FLUSH PRIVILEGES;
```

### Port Already in Use

If port 5000 is busy, change `PORT=5000` to another port like `PORT=5001` in `.env`

## Verify Setup

Once the server starts successfully:

1. Check MySQL:

```sql
USE gearguard_db;
SHOW TABLES;
```

You should see:

- users
- maintenance_teams
- equipment
- maintenance_requests

2. Test API:
   Open browser and go to: `http://localhost:5000/api/health`

You should see:

```json
{ "status": "OK", "message": "GearGuard API is running" }
```

## Next Steps

After database setup is complete:

1. Start the frontend: `cd frontend && npm install && npm start`
2. Register your first user at `http://localhost:3000/register`
3. Start using GearGuard!

## Production Notes

For production:

- Use a strong, unique `JWT_SECRET`
- Use a dedicated MySQL user (not root)
- Set `NODE_ENV=production`
- Consider using migrations instead of `sync()`
- Set `alter: false` (already set) to prevent accidental data loss
- Configure proper MySQL user privileges

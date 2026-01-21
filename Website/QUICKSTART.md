# 🚀 Quick Start Guide - CivicConnect

## Prerequisites Check
Before starting, ensure you have:
- ✅ Node.js installed (v14+)
- ✅ MySQL installed and running
- ✅ A modern web browser

## 5-Minute Setup

### Step 1: Database Setup (2 minutes)
```bash
# Start MySQL service (Windows)
net start MySQL80

# Login to MySQL
mysql -u root -p

# Run the database script
SOURCE backend/database.sql;

# Exit MySQL
exit;
```

### Step 2: Backend Setup (2 minutes)
```bash
# Navigate to backend
cd backend

# Install dependencies (first time only)
npm install

# Create environment file
copy .env.example .env

# Edit .env and set your MySQL password
# DB_PASSWORD=your_mysql_password_here

# Start the server
npm start
```

You should see:
```
🚀 Server running on port 3000
✅ Database connected successfully
```

### Step 3: Access the Application (1 minute)
Open your browser and go to:
- **Citizen Portal**: http://localhost:3000
- **Office Portal**: http://localhost:3000/office-login.html

## Test the System

### As a Citizen:
1. Click "Register" on the homepage
2. Fill in your details and create an account
3. Click "Report an Issue"
4. Try the AI chatbot - click a category button
5. Fill the form and submit a test report

### As an Officer:
1. Go to http://localhost:3000/office-login.html
2. Login with:
   - Department: Roads & Infrastructure
   - Employee ID: EMP-ROADS-001
   - Password: password123
3. View the dashboard
4. Click on a report to view details
5. Update status or resolve reports

## Common Issues

### "Cannot connect to database"
- Check if MySQL is running: `mysql -u root -p`
- Verify credentials in `.env` file
- Ensure database was created: `SHOW DATABASES;`

### "Port 3000 already in use"
- Change PORT in `.env` to 3001 or another port
- Or stop the process using port 3000

### "npm install fails"
- Delete `node_modules` folder
- Delete `package-lock.json`
- Run `npm install` again

## Development Mode

For auto-reload during development:
```bash
cd backend
npm run dev
```

## Next Steps

1. ✅ Test citizen registration and login
2. ✅ Create a few test reports
3. ✅ Login as different department officers
4. ✅ Update report statuses
5. ✅ Test the tracking feature
6. ✅ Try voice input (Chrome/Edge recommended)
7. ✅ Test the map location selection

## Default Test Accounts

### Department Officers
| Department | Employee ID | Password |
|------------|-------------|----------|
| Roads | EMP-ROADS-001 | password123 |
| Electricity | EMP-ELEC-001 | password123 |
| Water | EMP-WATER-001 | password123 |

## Features to Try

- 🤖 **AI Chatbot**: Click category buttons in the chatbot
- 🎤 **Voice Input**: Click microphone icons (Chrome/Edge)
- 🗺️ **Map Selection**: Click "Select on Map" button
- 📸 **Photo Upload**: Drag and drop images
- 📊 **Dashboard**: View statistics and analytics
- 🔍 **Search**: Search reports by ID or keywords

## Need Help?

Check the full README.md for:
- Complete API documentation
- Database schema details
- Security features
- Troubleshooting guide

---

**You're all set! Start reporting and managing civic issues! 🎉**

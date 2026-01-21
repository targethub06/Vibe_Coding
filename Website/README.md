# 🏛️ CivicConnect - Civic Infrastructure Reporting System

A comprehensive web-based platform for citizens to report civic infrastructure issues like potholes, streetlight faults, water leaks, and more. The system features AI-assisted reporting, multi-language support, real-time tracking, and department management.

## ✨ Features

### For Citizens
- 📝 **Easy Report Submission** - Report issues with photos, text, and voice input
- 🤖 **AI Chatbot Assistant** - Guided reporting with intelligent category detection
- 🗣️ **Multi-language Support** - Speech-to-text in 6 Indian languages (English, Hindi, Tamil, Telugu, Bengali, Marathi)
- 📍 **Location Services** - GPS-based location capture or manual map selection
- 📸 **Photo Upload** - Upload multiple photos (up to 5MB each)
- 📊 **Track Reports** - Real-time status tracking with timeline
- 🔔 **Status Updates** - Get notified when your report status changes
- ✅ **Resolution Verification** - View before-after photos and confirm resolution

### For Department Officers
- 📋 **Dashboard** - Comprehensive overview of all reports
- 🔄 **Auto-routing** - Reports automatically assigned to correct department
- 📈 **Analytics** - Performance metrics and statistics
- ⚡ **Priority Management** - High/Medium/Low priority classification
- ✏️ **Status Updates** - Update report status (Pending → In Progress → Resolved)
- 📷 **Resolution Proof** - Upload after-photos as proof of resolution
- 🔍 **Search & Filter** - Advanced filtering by category, status, priority

## 🛠️ Technology Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS variables, gradients, animations
- **JavaScript (ES6+)** - Vanilla JS for all functionality
- **Leaflet.js** - Interactive maps
- **Web Speech API** - Voice input support

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **JWT** - Authentication
- **Multer** - File uploads
- **bcrypt** - Password hashing

## 📁 Project Structure

```
Website/
├── frontend/
│   ├── index.html              # Main landing page
│   ├── office-login.html       # Department login page
│   ├── dashboard.html          # Officer dashboard
│   ├── css/
│   │   └── styles.css          # Complete styling
│   ├── js/
│   │   ├── config.js           # Configuration
│   │   ├── api.js              # API helper & mock API
│   │   ├── auth.js             # Citizen authentication
│   │   ├── office-auth.js      # Officer authentication
│   │   ├── chatbot.js          # AI chatbot
│   │   ├── map.js              # Map integration
│   │   ├── report.js           # Report management
│   │   ├── dashboard.js        # Officer dashboard
│   │   └── main.js             # Main app logic
│   └── images/                 # Image assets
│
├── backend/
│   ├── server.js               # Express server
│   ├── package.json            # Dependencies
│   ├── .env.example            # Environment variables template
│   ├── database.sql            # Database schema
│   ├── config/
│   │   └── database.js         # Database connection
│   ├── middleware/
│   │   └── auth.js             # Authentication middleware
│   ├── routes/
│   │   ├── auth.js             # Auth routes
│   │   ├── reports.js          # Report routes
│   │   ├── departments.js      # Department routes
│   │   ├── upload.js           # File upload routes
│   │   └── stats.js            # Statistics routes
│   └── uploads/                # Uploaded files directory
│
└── README.md                   # This file
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- Modern web browser with JavaScript enabled

### Step 1: Clone or Download
```bash
cd Website
```

### Step 2: Database Setup
1. Install MySQL and start the service
2. Create the database:
```bash
mysql -u root -p < backend/database.sql
```

Or manually:
```sql
mysql -u root -p
CREATE DATABASE civic_connect;
USE civic_connect;
SOURCE backend/database.sql;
```

### Step 3: Backend Setup
1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from template:
```bash
cp .env.example .env
```

4. Edit `.env` file with your database credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=civic_connect
DB_PORT=3306
JWT_SECRET=your_secret_key_here
```

5. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

The server will start on `http://localhost:3000`

### Step 4: Access the Application

1. **Citizen Portal**: Open `http://localhost:3000` in your browser
2. **Office Portal**: Navigate to `http://localhost:3000/office-login.html`

## 👥 Default Login Credentials

### Department Officers (Office Login)

| Department | Employee ID | Password |
|------------|-------------|----------|
| Roads & Infrastructure | EMP-ROADS-001 | password123 |
| Electricity | EMP-ELEC-001 | password123 |
| Water Supply | EMP-WATER-001 | password123 |
| Sanitation | EMP-SAN-001 | password123 |
| Parks & Recreation | EMP-PARKS-001 | password123 |
| Administration | EMP-ADMIN-001 | password123 |

### Citizens
Citizens need to register first using the Register button on the main page.

## 📖 Usage Guide

### For Citizens

1. **Register/Login**
   - Click "Register" to create an account
   - Or "Login" if you already have an account

2. **Report an Issue**
   - Select issue category (Pothole, Streetlight, Water Leak, etc.)
   - Enter title and description (or use voice input 🎤)
   - Upload photos (optional but recommended)
   - Select location using GPS or map
   - Submit the report

3. **Use AI Chatbot**
   - The chatbot helps guide you through reporting
   - Supports voice input in multiple languages
   - Auto-fills form based on your conversation

4. **Track Your Reports**
   - View "My Reports" section
   - Use "Track Status" with Report ID
   - See timeline of status updates

### For Department Officers

1. **Login**
   - Go to Office Login page
   - Select your department
   - Enter Employee ID and password

2. **View Reports**
   - Dashboard shows all reports for your department
   - Filter by status, category, or priority
   - Search by report ID or keywords

3. **Manage Reports**
   - Click "Start" to mark pending reports as in-progress
   - Click "Resolve" to mark as resolved
   - Upload after-photo as proof of resolution
   - Add notes for each status update

## 🗄️ Database Schema

### Tables
- **users** - Citizen accounts
- **officers** - Department employee accounts
- **reports** - All infrastructure reports
- **report_timeline** - Status change history

### Auto-routing Logic
Reports are automatically routed to departments based on category:
- Pothole, Road Damage → Roads Department
- Streetlight → Electricity Department
- Water Leak, Drainage → Water Supply Department
- Garbage Collection → Sanitation Department
- Park Maintenance → Parks Department
- Other → Administration

## 🔒 Security Features

- Password hashing with bcrypt
- JWT-based authentication
- SQL injection prevention
- XSS protection with Helmet.js
- CORS configuration
- File upload validation
- Input sanitization

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Citizen registration
- `POST /api/auth/login` - Citizen login
- `POST /api/auth/office-login` - Officer login
- `POST /api/auth/logout` - Logout

### Reports
- `POST /api/reports/create` - Create new report
- `GET /api/reports` - Get all reports
- `GET /api/reports/:id` - Get single report
- `GET /api/reports/my-reports` - Get user's reports
- `GET /api/reports/track/:id` - Track report status

### Departments
- `GET /api/departments/reports` - Get department reports
- `POST /api/departments/update-status` - Update report status
- `POST /api/departments/resolve` - Mark report as resolved

### Upload
- `POST /api/upload` - Upload single file
- `POST /api/upload/multiple` - Upload multiple files

### Statistics
- `GET /api/stats` - Get system statistics

## 🎨 Design Features

- **Modern Dark Theme** - Eye-friendly dark mode design
- **Gradient Accents** - Beautiful purple-blue gradients
- **Smooth Animations** - Micro-interactions and transitions
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Glassmorphism** - Modern frosted glass effects
- **Custom Scrollbars** - Styled scrollbars matching theme

## 🌍 Multi-language Support

Supported languages for voice input:
- English (en-US)
- हिन्दी - Hindi (hi-IN)
- தமிழ் - Tamil (ta-IN)
- తెలుగు - Telugu (te-IN)
- বাংলা - Bengali (bn-IN)
- मराठी - Marathi (mr-IN)

## 📱 Browser Compatibility

- Chrome/Edge (recommended) - Full support including voice input
- Firefox - Full support including voice input
- Safari - Full support (limited voice input)
- Opera - Full support

## 🔧 Development

### Running in Development Mode
```bash
cd backend
npm run dev
```

### Environment Variables
Create a `.env` file in the backend directory:
```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=civic_connect
JWT_SECRET=your_secret_key
```

## 🐛 Troubleshooting

### Database Connection Issues
- Ensure MySQL is running
- Check credentials in `.env` file
- Verify database exists: `SHOW DATABASES;`

### Port Already in Use
Change the PORT in `.env` file:
```env
PORT=3001
```

### File Upload Issues
- Check `backend/uploads` directory exists
- Verify file permissions
- Ensure file size is under 5MB

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Support

For issues or questions:
- Check the troubleshooting section
- Review the code comments
- Ensure all dependencies are installed

## 🎯 Future Enhancements

- Email notifications
- SMS alerts
- Mobile app (React Native)
- Advanced analytics dashboard
- Citizen feedback system
- Report voting/priority system
- Integration with government APIs
- Real-time notifications with WebSockets

---

**Built with ❤️ for better civic infrastructure management**

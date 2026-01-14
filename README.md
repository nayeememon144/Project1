# 🎓 EduVerse - Education Platform

A comprehensive, production-ready education platform built with modern web technologies. EduVerse provides a complete learning management system with features for students, instructors, and administrators.

## ✨ Features

### 🎯 Core Features
- **Landing Page**: Hero section, course categories, testimonials, search bar, and CTAs
- **Authentication**: JWT-based role authentication (Student, Instructor, Admin)
- **Dark/Light Mode**: System-wide theme toggle with persistence
- **Mobile-First Design**: Fully responsive with smooth animations
- **Accessibility Support**: WCAG compliant with keyboard navigation and screen reader support

### 👨‍🎓 Student Features
- Dashboard with learning progress and statistics
- Course enrollment and progress tracking
- Quiz and exam system with instant feedback
- Certificates upon course completion
- Learning streaks and gamification
- Leaderboard ranking
- Career roadmaps with skill tracking
- Notifications system

### 👨‍🏫 Instructor Features
- Course creation and management
- Lesson uploads (video, PDF)
- Quiz and exam management
- Student analytics
- Earnings tracking

### 👨‍💼 Admin Features
- User management (activate/deactivate)
- Course approval workflow
- Category management
- Platform analytics
- Broadcast notifications

### 📝 Exam System
- Timed exams with countdown timer
- Auto-grading with instant results
- Multiple question types (MCQ, True/False)
- Attempt limits
- Leaderboards per exam
- Detailed result analysis

## 🛠️ Tech Stack

### Frontend
- HTML5, CSS3, ES6+ JavaScript
- Custom CSS framework (Tailwind-inspired)
- Bootstrap Icons
- Mobile-first responsive design

### Backend
- Node.js & Express.js
- PostgreSQL database
- JWT authentication
- Multer for file uploads
- Nodemailer for emails

### Architecture
- MVC pattern
- RESTful API design
- Modular route structure
- Middleware-based auth

## 📁 Project Structure

```
eduverse/
├── config/                 # Configuration files
│   ├── database.js        # PostgreSQL connection
│   ├── jwt.js             # JWT settings
│   └── email.js           # Email templates
├── database/
│   ├── schema.sql         # Database schema
│   ├── init.js            # DB initialization
│   └── seed.js            # Sample data
├── middleware/
│   ├── auth.js            # JWT verification
│   ├── errorHandler.js    # Error handling
│   ├── logger.js          # Request logging
│   ├── upload.js          # File uploads
│   └── validator.js       # Input validation
├── models/                 # Data models
│   ├── User.js
│   ├── Course.js
│   ├── Lesson.js
│   ├── Quiz.js
│   ├── Exam.js
│   └── ...
├── routes/                 # API routes
│   ├── auth.routes.js
│   ├── course.routes.js
│   ├── quiz.routes.js
│   ├── exam.routes.js
│   ├── admin.routes.js
│   └── ...
├── public/                 # Frontend files
│   ├── css/
│   ├── js/
│   ├── images/
│   ├── index.html         # Landing page
│   ├── dashboard.html     # Student dashboard
│   ├── instructor.html    # Instructor dashboard
│   ├── admin.html         # Admin panel
│   ├── exam.html          # Exam interface
│   └── quiz.html          # Quiz interface
├── uploads/               # Uploaded files
├── server.js              # Entry point
├── package.json
└── .env.example           # Environment template
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/eduverse.git
   cd eduverse
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Create database**
   ```sql
   CREATE DATABASE eduverse;
   ```

5. **Initialize database**
   ```bash
   npm run db:init
   npm run db:seed
   ```

6. **Start the server**
   ```bash
   # Development
   npm run dev

   # Production
   npm start
   ```

7. **Open browser**
   ```
   http://localhost:3000
   ```

### Test Accounts
After seeding, use these accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@eduverse.com | Password123 |
| Instructor | instructor@eduverse.com | Password123 |
| Student | student@eduverse.com | Password123 |

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/password` - Change password

### Courses
- `GET /api/courses` - List courses
- `GET /api/courses/:id` - Get course details
- `POST /api/courses` - Create course (instructor)
- `PUT /api/courses/:id` - Update course
- `POST /api/courses/:id/enroll` - Enroll in course

### Quizzes & Exams
- `GET /api/quizzes/:id` - Get quiz
- `POST /api/quizzes/:id/submit` - Submit quiz
- `GET /api/exams/:id/start` - Start exam
- `POST /api/exams/:id/submit` - Submit exam

### Admin
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/users` - Manage users
- `PUT /api/admin/courses/:id/approve` - Approve course

## 🗄️ Database Schema

Key tables:
- `users` - User accounts with roles
- `courses` - Course information
- `lessons` - Course lessons
- `enrollments` - Student enrollments
- `quizzes` / `exams` - Assessments
- `questions` / `question_options` - Quiz questions
- `quiz_attempts` / `exam_attempts` - User attempts
- `certificates` - Completion certificates
- `career_roadmaps` - Learning paths
- `leaderboard` - User rankings

## 🔐 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Input validation and sanitization
- SQL injection prevention (parameterized queries)
- XSS protection with Helmet.js
- CORS configuration
- Rate limiting ready
- Secure file upload handling

## 🎨 UI Features

- **Responsive Design**: Works on all devices
- **Dark Mode**: Toggle with persistence
- **Animations**: Smooth transitions
- **Loading States**: Skeleton loaders
- **Toast Notifications**: User feedback
- **Modal System**: Login/Register modals
- **Progress Bars**: Visual progress tracking

## 📧 Email Notifications

- Welcome email on registration
- Course enrollment confirmation
- Exam results notification
- Password reset
- Certificate issuance

## 🚧 Future Enhancements

- [ ] Video streaming with progress tracking
- [ ] Live classes integration
- [ ] Discussion forums
- [ ] Payment gateway integration
- [ ] Mobile app (React Native)
- [ ] AI-powered course recommendations
- [ ] Advanced analytics dashboard
- [ ] Multi-language support

## 📄 License

This project is licensed under the MIT License.

## 👥 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For support, email support@eduverse.com or open an issue.

---

Built with ❤️ for learners everywhere

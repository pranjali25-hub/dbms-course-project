# Student Exam Portal

A comprehensive web application for managing online exams where teachers can create exams and students can take them. Built with React frontend and Express.js backend using PostgreSQL database.

## 🚀 Features

### Authentication System
- Separate login/signup for Students and Teachers
- JWT-based authentication with secure password hashing
- Role-based access control

### Teacher Features
- Create and manage exams
- Add multiple-choice questions to exams
- Set passing marks and exam duration
- View student results and performance
- Delete exams and questions

### Student Features
- View available exams
- Take exams with real-time timer
- Submit answers and get instant results
- View exam history and detailed results
- Track pass/fail status

### Exam Management
- MCQ format with 4 options per question
- Automatic scoring and result calculation
- Exam attempt tracking
- Detailed result analysis with correct/incorrect answers

## 🛠️ Tech Stack

### Frontend
- **React** - UI framework
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Tailwind CSS** - Utility-first CSS framework
- **Context API** - State management for authentication

### Backend
- **Express.js** - Web framework
- **Prisma** - Database ORM
- **PostgreSQL** - Relational database
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### Infrastructure
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration

## 📁 Project Structure

```
student-exam-portal/
├── backend/
│   ├── controllers/          # Route handlers
│   ├── middlewares/          # Authentication & validation
│   ├── routes/              # API route definitions
│   ├── prisma/              # Database schema
│   ├── server.js            # Main server file
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service functions
│   │   ├── context/        # React context providers
│   │   └── utils/          # Utility functions
│   └── package.json
├── docker-compose.yml       # Database setup
└── README.md
```

## 🗄️ Database Schema

### Models
- **User** - Students and Teachers with role-based access
- **Exam** - Exam details (title, subject, marks, duration)
- **Question** - MCQ questions with 4 options and correct answer
- **StudentExam** - Links students to exams with scores
- **StudentAnswer** - Individual question responses

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- Docker and Docker Compose
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd student-exam-portal
   ```

2. **Start the database**
   ```bash
   docker-compose up -d
   ```
   This will start PostgreSQL on port 5432 with:
   - Database: `exam_portal`
   - Username: `postgres`
   - Password: `password`

3. **Setup Backend**
   ```bash
   cd backend
   npm install
   npx prisma generate
   npx prisma migrate dev --name init
   npm run dev
   ```
   Backend will run on http://localhost:5000

4. **Setup Frontend**
   ```bash
   cd frontend
   npm install
   npm start
   ```
   Frontend will run on http://localhost:3000

## 🔧 Configuration

### Environment Variables

**Backend (.env)**
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/exam_portal"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=5000
NODE_ENV="development"
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Exams
- `GET /api/exams` - Get all exams (students)
- `GET /api/exams/my-exams` - Get teacher's exams
- `GET /api/exams/:id` - Get exam by ID
- `POST /api/exams` - Create exam (teacher)
- `PUT /api/exams/:id` - Update exam (teacher)
- `DELETE /api/exams/:id` - Delete exam (teacher)

### Questions
- `GET /api/questions/exam/:examId` - Get exam questions (teacher)
- `POST /api/questions/exam/:examId` - Add question (teacher)
- `PUT /api/questions/:id` - Update question (teacher)
- `DELETE /api/questions/:id` - Delete question (teacher)

### Student Operations
- `POST /api/students/start-exam/:examId` - Start exam
- `POST /api/students/submit-exam/:studentExamId` - Submit exam
- `GET /api/students/exam-history` - Get exam history
- `GET /api/students/exam-results/:examId` - Get exam results

## 🎯 Usage

### For Teachers
1. Register/Login as a Teacher
2. Create exams with title, subject, marks, and duration
3. Add multiple-choice questions to exams
4. View student results and performance

### For Students
1. Register/Login as a Student
2. View available exams
3. Start and complete exams
4. View results and exam history

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Role-based access control
- Input validation and sanitization
- CORS protection
- SQL injection prevention via Prisma ORM

## 🧪 Testing

### Manual Testing Steps

1. **Teacher Registration & Login**
   - Register as teacher
   - Login and verify dashboard access

2. **Exam Creation**
   - Create new exam
   - Add questions to exam
   - Verify exam appears in list

3. **Student Registration & Login**
   - Register as student
   - Login and verify dashboard access

4. **Exam Taking**
   - View available exams
   - Start exam
   - Answer questions
   - Submit exam
   - View results

## 🚀 Deployment

### Production Considerations

1. **Environment Variables**
   - Change JWT_SECRET to a secure random string
   - Update DATABASE_URL for production database
   - Set NODE_ENV to "production"

2. **Database**
   - Use managed PostgreSQL service (AWS RDS, Google Cloud SQL)
   - Set up proper backup and monitoring

3. **Frontend**
   - Build production bundle: `npm run build`
   - Serve static files with nginx or similar

4. **Backend**
   - Use PM2 or similar process manager
   - Set up reverse proxy with nginx
   - Enable HTTPS

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure Docker is running
   - Check if PostgreSQL container is up: `docker ps`
   - Verify DATABASE_URL in .env file

2. **Port Already in Use**
   - Change PORT in backend .env file
   - Update API_BASE_URL in frontend if needed

3. **Prisma Migration Issues**
   - Reset database: `npx prisma migrate reset`
   - Regenerate client: `npx prisma generate`

4. **Frontend Build Issues**
   - Clear node_modules: `rm -rf node_modules && npm install`
   - Check Tailwind CSS configuration

## 📞 Support

For support and questions, please open an issue in the repository.

---

**Happy Learning! 🎓**

---

## Quick Setup (backend)

1. Copy the example env: cp backend/.env.example backend/.env and update values (DATABASE_URL, JWT_SECRET).
2. Install dependencies (backend): cd backend && npm install
3. Generate Prisma client: 
px prisma generate  (or 
pm run prisma:generate)
4. Run migrations (creates tables): 
px prisma migrate dev --name init (or 
pm run prisma:migrate)
5. Start server: 
pm run dev (development) or 
pm start (production)

If you use Docker, update environment variables in the compose file or use a .env file.

Notes & Recommendations:
- Add a prisma seed script (prisma/seed.js) to populate demo users and exams for a teacher demo.
- Make sure MySQL is running and the credentials in DATABASE_URL are correct.

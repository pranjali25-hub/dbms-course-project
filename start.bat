@echo off
echo Starting Student Exam Portal...
echo.

echo 1. Starting PostgreSQL database...
docker-compose up -d
echo Database started successfully!
echo.

echo 2. Setting up backend...
cd backend
echo Installing backend dependencies...
call npm install
echo.
echo Generating Prisma client...
call npx prisma generate
echo.
echo Running database migrations...
call npx prisma migrate dev --name init
echo.
echo Starting backend server...
start cmd /k "npm run dev"
cd ..
echo.

echo 3. Setting up frontend...
cd frontend
echo Installing frontend dependencies...
call npm install
echo.
echo Starting frontend server...
start cmd /k "npm start"
cd ..
echo.

echo Setup complete!
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo Database: PostgreSQL on localhost:5432
echo.
echo Press any key to exit...
pause > nul

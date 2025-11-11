const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, requireStudent } = require('../middlewares/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Start an exam (student only)
router.post('/start-exam/:examId', authenticateToken, requireStudent, async (req, res) => {
  try {
    const { examId } = req.params;

    // Check if exam exists
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: {
        questions: true
      }
    });

    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    // Check if student has already attempted this exam
    const existingAttempt = await prisma.studentExam.findUnique({
      where: {
        studentId_examId: {
          studentId: req.user.id,
          examId: examId
        }
      }
    });

    if (existingAttempt) {
      return res.status(400).json({ message: 'You have already attempted this exam' });
    }

    // Create student exam record
    const studentExam = await prisma.studentExam.create({
      data: {
        studentId: req.user.id,
        examId: examId
      }
    });

    // Return exam details without correct answers
    const examForStudent = {
      ...exam,
      questions: exam.questions.map(q => ({
        id: q.id,
        questionText: q.questionText,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD
      }))
    };

    res.status(201).json({
      message: 'Exam started successfully',
      studentExamId: studentExam.id,
      exam: examForStudent
    });
  } catch (error) {
    console.error('Start exam error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Submit exam answers (student only)
router.post('/submit-exam/:studentExamId', authenticateToken, requireStudent, async (req, res) => {
  try {
    const { studentExamId } = req.params;
    const { answers } = req.body; // Array of { questionId, selectedAnswer }

    // Validate input
    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'Answers array is required' });
    }

    // Check if student exam exists and belongs to student
    const studentExam = await prisma.studentExam.findFirst({
      where: {
        id: studentExamId,
        studentId: req.user.id
      },
      include: {
        exam: {
          include: {
            questions: true
          }
        }
      }
    });

    if (!studentExam) {
      return res.status(404).json({ message: 'Exam attempt not found' });
    }

    if (studentExam.submittedAt) {
      return res.status(400).json({ message: 'Exam already submitted' });
    }

    // Calculate score
    let score = 0;
    const questions = studentExam.exam.questions;

    // Save answers and calculate score
    for (const answer of answers) {
      const question = questions.find(q => q.id === answer.questionId);
      if (!question) continue;

      // Save student answer
      await prisma.studentAnswer.create({
        data: {
          studentExamId: studentExamId,
          questionId: answer.questionId,
          selectedAnswer: answer.selectedAnswer
        }
      });

      // Check if answer is correct
      if (answer.selectedAnswer === question.correctAnswer) {
        score += 1;
      }
    }

    // Calculate final score (assuming each question is worth equal marks)
    const totalQuestions = questions.length;
    const marksPerQuestion = studentExam.exam.totalMarks / totalQuestions;
    const finalScore = Math.round(score * marksPerQuestion);
    const isPassed = finalScore >= studentExam.exam.passingMarks;

    // Update student exam with results
    const updatedStudentExam = await prisma.studentExam.update({
      where: { id: studentExamId },
      data: {
        score: finalScore,
        isPassed: isPassed,
        submittedAt: new Date()
      }
    });

    res.json({
      message: 'Exam submitted successfully',
      result: {
        score: finalScore,
        totalMarks: studentExam.exam.totalMarks,
        passingMarks: studentExam.exam.passingMarks,
        isPassed: isPassed,
        correctAnswers: score,
        totalQuestions: totalQuestions
      }
    });
  } catch (error) {
    console.error('Submit exam error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get student's exam history
router.get('/exam-history', authenticateToken, requireStudent, async (req, res) => {
  try {
    const studentExams = await prisma.studentExam.findMany({
      where: {
        studentId: req.user.id
      },
      include: {
        exam: {
          include: {
            teacher: {
              select: {
                name: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({ examHistory: studentExams });
  } catch (error) {
    console.error('Get exam history error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get student's exam results for a specific exam
router.get('/exam-results/:examId', authenticateToken, requireStudent, async (req, res) => {
  try {
    const { examId } = req.params;

    const studentExam = await prisma.studentExam.findFirst({
      where: {
        studentId: req.user.id,
        examId: examId
      },
      include: {
        exam: {
          include: {
            teacher: {
              select: {
                name: true
              }
            }
          }
        },
        answers: {
          include: {
            question: true
          }
        }
      }
    });

    if (!studentExam) {
      return res.status(404).json({ message: 'Exam attempt not found' });
    }

    res.json({ examResult: studentExam });
  } catch (error) {
    console.error('Get exam results error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;

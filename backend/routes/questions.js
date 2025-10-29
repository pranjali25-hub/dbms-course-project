const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, requireTeacher } = require('../middlewares/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get questions for an exam (teacher only - includes correct answers)
router.get('/exam/:examId', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const { examId } = req.params;

    // Check if exam belongs to teacher
    const exam = await prisma.exam.findFirst({
      where: {
        id: examId,
        teacherId: req.user.id
      }
    });

    if (!exam) {
      return res.status(404).json({ message: 'Exam not found or access denied' });
    }

    const questions = await prisma.question.findMany({
      where: { examId },
      orderBy: {
        createdAt: 'asc'
      }
    });

    res.json({ questions });
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Add question to exam (teacher only)
router.post('/exam/:examId', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const { examId } = req.params;
    const { questionText, optionA, optionB, optionC, optionD, correctAnswer } = req.body;

    // Validate input
    if (!questionText || !optionA || !optionB || !optionC || !optionD || !correctAnswer) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!['A', 'B', 'C', 'D'].includes(correctAnswer)) {
      return res.status(400).json({ message: 'Correct answer must be A, B, C, or D' });
    }

    // Check if exam belongs to teacher
    const exam = await prisma.exam.findFirst({
      where: {
        id: examId,
        teacherId: req.user.id
      }
    });

    if (!exam) {
      return res.status(404).json({ message: 'Exam not found or access denied' });
    }

    const question = await prisma.question.create({
      data: {
        questionText,
        optionA,
        optionB,
        optionC,
        optionD,
        correctAnswer,
        examId
      }
    });

    res.status(201).json({
      message: 'Question added successfully',
      question
    });
  } catch (error) {
    console.error('Add question error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update question (teacher only)
router.put('/:id', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const { id } = req.params;
    const { questionText, optionA, optionB, optionC, optionD, correctAnswer } = req.body;

    // Validate input
    if (!questionText || !optionA || !optionB || !optionC || !optionD || !correctAnswer) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!['A', 'B', 'C', 'D'].includes(correctAnswer)) {
      return res.status(400).json({ message: 'Correct answer must be A, B, C, or D' });
    }

    // Check if question exists and belongs to teacher's exam
    const existingQuestion = await prisma.question.findFirst({
      where: { id },
      include: {
        exam: {
          where: {
            teacherId: req.user.id
          }
        }
      }
    });

    if (!existingQuestion) {
      return res.status(404).json({ message: 'Question not found or access denied' });
    }

    const question = await prisma.question.update({
      where: { id },
      data: {
        questionText,
        optionA,
        optionB,
        optionC,
        optionD,
        correctAnswer
      }
    });

    res.json({
      message: 'Question updated successfully',
      question
    });
  } catch (error) {
    console.error('Update question error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete question (teacher only)
router.delete('/:id', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if question exists and belongs to teacher's exam
    const existingQuestion = await prisma.question.findFirst({
      where: { id },
      include: {
        exam: {
          where: {
            teacherId: req.user.id
          }
        }
      }
    });

    if (!existingQuestion) {
      return res.status(404).json({ message: 'Question not found or access denied' });
    }

    await prisma.question.delete({
      where: { id }
    });

    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;

const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, requireTeacher } = require('../middlewares/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all exams (for students to view available exams)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const exams = await prisma.exam.findMany({
      include: {
        teacher: {
          select: {
            name: true
          }
        },
        questions: {
          select: {
            id: true
          }
        },
        _count: {
          select: {
            questions: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({ exams });
  } catch (error) {
    console.error('Get exams error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get exams created by teacher
router.get('/my-exams', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const exams = await prisma.exam.findMany({
      where: {
        teacherId: req.user.id
      },
      include: {
        questions: {
          select: {
            id: true
          }
        },
        _count: {
          select: {
            questions: true,
            studentExams: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({ exams });
  } catch (error) {
    console.error('Get teacher exams error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get single exam by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const exam = await prisma.exam.findUnique({
      where: { id },
      include: {
        teacher: {
          select: {
            name: true
          }
        },
        questions: {
          select: {
            id: true,
            questionText: true,
            optionA: true,
            optionB: true,
            optionC: true,
            optionD: true
            // Don't include correctAnswer for students
          }
        }
      }
    });

    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    res.json({ exam });
  } catch (error) {
    console.error('Get exam error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create new exam (teacher only)
router.post('/', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const { title, subject, totalMarks, passingMarks, duration } = req.body;

    // Validate input
    if (!title || !subject || !totalMarks || !passingMarks || !duration) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (passingMarks > totalMarks) {
      return res.status(400).json({ message: 'Passing marks cannot exceed total marks' });
    }

    const exam = await prisma.exam.create({
      data: {
        title,
        subject,
        totalMarks: parseInt(totalMarks),
        passingMarks: parseInt(passingMarks),
        duration: parseInt(duration),
        teacherId: req.user.id
      }
    });

    res.status(201).json({
      message: 'Exam created successfully',
      exam
    });
  } catch (error) {
    console.error('Create exam error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update exam (teacher only)
router.put('/:id', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subject, totalMarks, passingMarks, duration } = req.body;

    // Check if exam exists and belongs to teacher
    const existingExam = await prisma.exam.findFirst({
      where: {
        id,
        teacherId: req.user.id
      }
    });

    if (!existingExam) {
      return res.status(404).json({ message: 'Exam not found or access denied' });
    }

    if (passingMarks > totalMarks) {
      return res.status(400).json({ message: 'Passing marks cannot exceed total marks' });
    }

    const exam = await prisma.exam.update({
      where: { id },
      data: {
        title,
        subject,
        totalMarks: parseInt(totalMarks),
        passingMarks: parseInt(passingMarks),
        duration: parseInt(duration)
      }
    });

    res.json({
      message: 'Exam updated successfully',
      exam
    });
  } catch (error) {
    console.error('Update exam error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete exam (teacher only)
router.delete('/:id', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if exam exists and belongs to teacher
    const existingExam = await prisma.exam.findFirst({
      where: {
        id,
        teacherId: req.user.id
      }
    });

    if (!existingExam) {
      return res.status(404).json({ message: 'Exam not found or access denied' });
    }

    await prisma.exam.delete({
      where: { id }
    });

    res.json({ message: 'Exam deleted successfully' });
  } catch (error) {
    console.error('Delete exam error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;

import express from 'express';
import { storage } from '../storage.js';

const router = express.Router();

// Get teacher dashboard data
router.get('/:teacherId/dashboard', async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);
    
    // Get teacher's classes
    const classes = await storage.getClassesByTeacher(teacherId);
    
    // Get all students across teacher's classes
    const allStudents = [];
    for (const classData of classes) {
      const students = await storage.getStudentsByClass(classData.id);
      allStudents.push(...students);
    }
    
    // Get teacher's assignments
    const assignments = await storage.getAssignmentsByTeacher(teacherId);
    
    // Get teacher's generated content
    const generatedContent = await storage.getGeneratedContentByTeacher(teacherId);
    
    // Calculate dashboard stats
    const stats = {
      totalStudents: allStudents.length,
      activeClasses: classes.filter(c => c.isActive).length,
      pendingAssignments: assignments.filter(a => a.status === 'pending').length,
      studentsNeedingAttention: 0, // TODO: Implement logic to identify students needing attention
      recentActivity: 0, // TODO: Implement recent activity tracking
      averageGrade: 0, // TODO: Calculate from assignments
      attendanceRate: 0, // TODO: Implement attendance tracking
      aiInteractions: 0 // TODO: Count AI interactions across students
    };
    
    // Get recent activity (mock for now)
    const recentActivity = [
      {
        id: 1,
        type: 'assignment_submitted',
        student: 'John Doe',
        time: '2 hours ago'
      },
      {
        id: 2,
        type: 'grade_updated',
        student: 'Jane Smith',
        time: '4 hours ago'
      }
    ];
    
    // Get upcoming deadlines
    const upcomingDeadlines = assignments
      .filter(a => new Date(a.dueDate) > new Date())
      .map(a => ({
        id: a.id,
        title: a.title,
        class: classes.find(c => c.id === a.classId)?.name || 'Unknown Class',
        dueDate: a.dueDate,
        submissions: 0 // TODO: Count actual submissions
      }))
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      .slice(0, 5);
    
    res.json({
      success: true,
      stats,
      classes: classes.map(c => ({
        id: c.id,
        name: c.name,
        subject: c.subject,
        studentCount: c.students?.length || 0,
        averageGrade: 85, // TODO: Calculate real average
        lastActivity: '2 hours ago' // TODO: Implement real last activity
      })),
      studentsNeedingAttention: [], // TODO: Implement students needing attention
      recentActivity,
      upcomingDeadlines
    });
  } catch (error) {
    console.error('Error fetching teacher dashboard:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Get teacher's classes
router.get('/:teacherId/classes', async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);
    const classes = await storage.getClassesByTeacher(teacherId);
    res.json({ success: true, classes });
  } catch (error) {
    console.error('Error fetching teacher classes:', error);
    res.status(500).json({ error: 'Failed to fetch classes' });
  }
});

// Create a new class
router.post('/:teacherId/classes', async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);
    const { name, subject, gradeLevel, classCode, schedule, maxStudents } = req.body;
    
    const classData = await storage.createClass({
      teacherId,
      name,
      subject,
      gradeLevel,
      classCode,
      schedule,
      maxStudents: maxStudents || 30
    });
    
    res.json({ success: true, class: classData });
  } catch (error) {
    console.error('Error creating class:', error);
    res.status(500).json({ error: 'Failed to create class' });
  }
});

// Get students in a specific class
router.get('/:teacherId/classes/:classId/students', async (req, res) => {
  try {
    const classId = parseInt(req.params.classId);
    const students = await storage.getStudentsByClass(classId);
    res.json({ success: true, students });
  } catch (error) {
    console.error('Error fetching class students:', error);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

// Get teacher's assignments
router.get('/:teacherId/assignments', async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);
    const assignments = await storage.getAssignmentsByTeacher(teacherId);
    res.json({ success: true, assignments });
  } catch (error) {
    console.error('Error fetching teacher assignments:', error);
    res.status(500).json({ error: 'Failed to fetch assignments' });
  }
});

// Create a new assignment
router.post('/:teacherId/assignments', async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);
    const { studentId, classId, title, description, subject, dueDate } = req.body;
    
    const assignment = await storage.createAssignment({
      teacherId,
      studentId: studentId || null,
      classId: classId || null,
      title,
      description,
      subject,
      dueDate: new Date(dueDate)
    });
    
    res.json({ success: true, assignment });
  } catch (error) {
    console.error('Error creating assignment:', error);
    res.status(500).json({ error: 'Failed to create assignment' });
  }
});

// Update assignment grade
router.put('/:teacherId/assignments/:assignmentId/grade', async (req, res) => {
  try {
    const assignmentId = parseInt(req.params.assignmentId);
    const { grade, feedback } = req.body;
    
    const assignment = await storage.updateAssignmentGrade(assignmentId, grade, feedback);
    res.json({ success: true, assignment });
  } catch (error) {
    console.error('Error updating assignment grade:', error);
    res.status(500).json({ error: 'Failed to update grade' });
  }
});

// Get teacher's announcements
router.get('/:teacherId/announcements', async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);
    const classes = await storage.getClassesByTeacher(teacherId);
    
    // Get messages for all classes
    const announcements = [];
    for (const classData of classes) {
      const messages = await storage.getMessagesByClass(classData.id);
      announcements.push(...messages.filter(m => m.type === 'announcement'));
    }
    
    res.json({ success: true, announcements });
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({ error: 'Failed to fetch announcements' });
  }
});

// Create announcement
router.post('/:teacherId/announcements', async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);
    const { classIds, title, content, targetAudience, priority, scheduledFor } = req.body;
    
    // Create announcements for each class
    const announcements = [];
    for (const classId of classIds || []) {
      const announcement = await storage.createAnnouncement(classId, teacherId, content);
      announcements.push(announcement);
    }
    
    res.json({ success: true, announcements });
  } catch (error) {
    console.error('Error creating announcement:', error);
    res.status(500).json({ error: 'Failed to create announcement' });
  }
});

// Get teacher's generated content
router.get('/:teacherId/generated-content', async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);
    const content = await storage.getGeneratedContentByTeacher(teacherId);
    res.json({ success: true, content });
  } catch (error) {
    console.error('Error fetching generated content:', error);
    res.status(500).json({ error: 'Failed to fetch generated content' });
  }
});

// Create generated content
router.post('/:teacherId/generated-content', async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);
    const { type, title, subject, gradeLevel, content } = req.body;
    
    const generatedContent = await storage.createGeneratedContent({
      teacherId,
      type,
      title,
      subject,
      gradeLevel,
      content
    });
    
    res.json({ success: true, content: generatedContent });
  } catch (error) {
    console.error('Error creating generated content:', error);
    res.status(500).json({ error: 'Failed to create generated content' });
  }
});

export default router; 
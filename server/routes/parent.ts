import express from 'express';
import { storage } from '../storage.js';

const router = express.Router();

// Get parent's linked students
router.get('/:parentId/students', async (req, res) => {
  try {
    const parentId = parseInt(req.params.parentId);
    const students = await storage.getParentStudents(parentId);
    res.json(students);
  } catch (error) {
    console.error('Error fetching parent students:', error);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

// Get teachers for parent's students
router.get('/:parentId/teachers', async (req, res) => {
  try {
    const parentId = parseInt(req.params.parentId);
    const teachers = await storage.getParentTeachers(parentId);
    res.json(teachers);
  } catch (error) {
    console.error('Error fetching parent teachers:', error);
    res.status(500).json({ error: 'Failed to fetch teachers' });
  }
});

// Link student to parent
router.post('/:parentId/link-student', async (req, res) => {
  try {
    const parentId = parseInt(req.params.parentId);
    const { studentId, teacherId } = req.body;
    
    if (!studentId || !teacherId) {
      return res.status(400).json({ error: 'Student ID and Teacher ID are required' });
    }

    // Create parent-teacher relationship
    const relationship = await storage.createParentTeacherRelationship({
      parentId,
      teacherId: parseInt(teacherId),
      studentId: parseInt(studentId),
      relationshipType: 'academic',
      isActive: true
    });

    // Update student name to match parent's expectations
    const student = await storage.getUser(parseInt(studentId));
    if (student) {
      await storage.updateUser(parseInt(studentId), {
        firstName: student.firstName,
        lastName: student.lastName,
        gradeLevel: student.gradeLevel
      });
    }

    res.json({ success: true, relationship });
  } catch (error) {
    console.error('Error linking student:', error);
    res.status(500).json({ error: 'Failed to link student' });
  }
});

// Get parent's messages
router.get('/:parentId/messages', async (req, res) => {
  try {
    const parentId = parseInt(req.params.parentId);
    const messages = await storage.getParentMessages(parentId);
    res.json(messages);
  } catch (error) {
    console.error('Error fetching parent messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Send message to teacher
router.post('/:parentId/messages', async (req, res) => {
  try {
    const parentId = parseInt(req.params.parentId);
    const { subject, content, teacherId, timestamp } = req.body;
    
    const message = await storage.createMessage({
      senderId: parentId,
      receiverId: parseInt(teacherId),
      subject,
      content,
      type: 'email'
    });

    res.json({ success: true, message });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Get parent's meetings
router.get('/:parentId/meetings', async (req, res) => {
  try {
    const parentId = parseInt(req.params.parentId);
    const meetings = await storage.getParentMeetings(parentId);
    res.json(meetings);
  } catch (error) {
    console.error('Error fetching parent meetings:', error);
    res.status(500).json({ error: 'Failed to fetch meetings' });
  }
});

// Schedule meeting
router.post('/:parentId/meetings', async (req, res) => {
  try {
    const parentId = parseInt(req.params.parentId);
    const { purpose, preferredDate, preferredTime, teacherId, status = 'scheduled' } = req.body;
    
    const meeting = await storage.createMeeting({
      parentId,
      teacherId: parseInt(teacherId),
      purpose,
      preferredDate,
      preferredTime,
      status,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true, meeting });
  } catch (error) {
    console.error('Error scheduling meeting:', error);
    res.status(500).json({ error: 'Failed to schedule meeting' });
  }
});

// Get parent dashboard data
router.get('/:parentId/dashboard', async (req, res) => {
  try {
    const parentId = parseInt(req.params.parentId);
    const dashboard = await storage.getParentDashboard(parentId);
    res.json(dashboard);
  } catch (error) {
    console.error('Error fetching parent dashboard:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard' });
  }
});

// Get real-time updates for parent
router.get('/:parentId/updates', async (req, res) => {
  try {
    const parentId = parseInt(req.params.parentId);
    const updates = await storage.getParentUpdates(parentId);
    res.json(updates);
  } catch (error) {
    console.error('Error fetching parent updates:', error);
    res.status(500).json({ error: 'Failed to fetch updates' });
  }
});

export default router; 
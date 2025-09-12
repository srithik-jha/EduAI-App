import express from 'express';
import { storage } from '../storage.js';

const router = express.Router();

// Create a help request
router.post('/', async (req, res) => {
  try {
    const { studentId, teacherId, subject, preferredDate, preferredTime, message, urgency } = req.body;
    
    // Create help request (storing in messages table for now)
    const helpRequest = await storage.createMessage({
      senderId: parseInt(studentId),
      receiverId: parseInt(teacherId),
      subject: `Help Request - ${subject}`,
      content: `Student needs help with ${subject}. Preferred time: ${preferredDate} at ${preferredTime}. Message: ${message}`,
      type: 'help_request'
    });
    
    res.json({ success: true, helpRequest });
  } catch (error) {
    console.error('Error creating help request:', error);
    res.status(500).json({ error: 'Failed to create help request' });
  }
});

// Get help requests for a teacher
router.get('/teacher/:teacherId', async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);
    const messages = await storage.getMessagesByUser(teacherId);
    
    // Filter for help requests
    const helpRequests = messages.filter(m => m.type === 'help_request');
    
    res.json({ success: true, helpRequests });
  } catch (error) {
    console.error('Error fetching help requests:', error);
    res.status(500).json({ error: 'Failed to fetch help requests' });
  }
});

// Update help request status (approve, decline, reschedule)
router.put('/:requestId/status', async (req, res) => {
  try {
    const requestId = parseInt(req.params.requestId);
    const { status, response, newDate, newTime } = req.body;
    
    // Get the original request
    const originalRequest = await storage.getMessagesByUser(0); // This would need to be fixed to get by ID
    // For now, we'll create a response message
    
    const responseMessage = await storage.createMessage({
      senderId: originalRequest[0]?.receiverId || 0,
      receiverId: originalRequest[0]?.senderId || 0,
      subject: `Help Request ${status}`,
      content: `Your help request has been ${status}. ${response || ''} ${newDate ? `New time: ${newDate} at ${newTime}` : ''}`,
      type: 'help_response'
    });
    
    res.json({ success: true, response: responseMessage });
  } catch (error) {
    console.error('Error updating help request status:', error);
    res.status(500).json({ error: 'Failed to update help request status' });
  }
});

// Get help requests for a student
router.get('/student/:studentId', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const messages = await storage.getMessagesByUser(studentId);
    
    // Filter for help requests and responses
    const helpRequests = messages.filter(m => 
      m.type === 'help_request' || m.type === 'help_response'
    );
    
    res.json({ success: true, helpRequests });
  } catch (error) {
    console.error('Error fetching student help requests:', error);
    res.status(500).json({ error: 'Failed to fetch help requests' });
  }
});

export default router;
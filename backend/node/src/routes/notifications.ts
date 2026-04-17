import { Router } from 'express';
import { getPendingNotifications, markNotificationSent } from '../services/database.js';
import { sendPushNotification } from '../services/notificationService.js';

const router = Router();

router.get('/pending', async (_req, res) => {
  try {
    const notifications = await getPendingNotifications();
    res.json(notifications);
  } catch (error) {
    console.error('Get pending notifications error:', error);
    res.status(500).json({ error: 'Failed to get pending notifications' });
  }
});

router.post('/send/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pending = await getPendingNotifications();
    const notification = pending.find(n => n.id === id);
    
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found or not pending' });
    }

    await sendPushNotification(notification);
    await markNotificationSent(id);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({ error: 'Failed to send notification' });
  }
});

router.post('/send-all', async (_req, res) => {
  try {
    const pending = await getPendingNotifications();
    
    for (const notification of pending) {
      try {
        await sendPushNotification(notification);
        await markNotificationSent(notification.id);
      } catch (error) {
        console.error(`Failed to send notification ${notification.id}:`, error);
      }
    }
    
    res.json({ success: true, sent: pending.length });
  } catch (error) {
    console.error('Send all notifications error:', error);
    res.status(500).json({ error: 'Failed to send notifications' });
  }
});

export { router as notificationsRouter };
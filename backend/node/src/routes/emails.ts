import { Router } from 'express';
import { z } from 'zod';
import { sendConfirmationEmail, sendCharmReadyEmail, sendWalletNotAddedEmail } from '../services/emailService.js';

const router = Router();

const SendEmailSchema = z.object({
  to: z.string().email(),
  type: z.enum(['confirmation', 'charm_ready', 'wallet_not_added']),
  data: z.record(z.any()).optional(),
});

router.post('/send', async (req, res) => {
  try {
    const { to, type, data } = SendEmailSchema.parse(req.body);
    
    switch (type) {
      case 'confirmation':
        await sendConfirmationEmail(to, data?.name || 'Traveler', data?.tripId);
        break;
      case 'charm_ready':
        await sendCharmReadyEmail(to);
        break;
      case 'wallet_not_added':
        await sendWalletNotAddedEmail(to, data?.passLink);
        break;
    }
    
    res.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors });
    } else {
      console.error('Send email error:', error);
      res.status(500).json({ error: 'Failed to send email' });
    }
  }
});

export { router as emailsRouter };
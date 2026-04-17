import { Router } from 'express';
import { z } from 'zod';
import { getPassBySerial } from '../services/database.js';
import { generateWalletPass } from '../services/passService.js';

const router = Router();

const GeneratePassSchema = z.object({
  tripId: z.string().uuid(),
  passengerName: z.string().min(1),
  destination: z.string().min(1),
});

const UpdatePassSchema = z.object({
  serialNumber: z.string(),
  fields: z.record(z.string()).optional(),
  images: z.record(z.string()).optional(),
});

router.post('/generate', async (req, res) => {
  try {
    const data = GeneratePassSchema.parse(req.body);
    const serialNumber = await generateWalletPass(data.tripId, data.passengerName, data.destination);
    res.status(201).json({ serialNumber });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors });
    } else {
      console.error('Generate pass error:', error);
      res.status(500).json({ error: 'Failed to generate pass' });
    }
  }
});

router.post('/update', async (req, res) => {
  try {
    const data = UpdatePassSchema.parse(req.body);
    const pass = await getPassBySerial(data.serialNumber);
    if (!pass) {
      return res.status(404).json({ error: 'Pass not found' });
    }
    res.json({ success: true, message: 'Pass update queued' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors });
    } else {
      console.error('Update pass error:', error);
      res.status(500).json({ error: 'Failed to update pass' });
    }
  }
});

router.get('/:serialNumber', async (req, res) => {
  try {
    const pass = await getPassBySerial(req.params.serialNumber);
    if (!pass) {
      return res.status(404).json({ error: 'Pass not found' });
    }
    res.json(pass);
  } catch (error) {
    console.error('Get pass error:', error);
    res.status(500).json({ error: 'Failed to get pass' });
  }
});

export { router as passesRouter };
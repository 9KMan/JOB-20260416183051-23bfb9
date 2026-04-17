import { Router } from 'express';
import { z } from 'zod';
import { createTrip, getTripById, updateTripState } from '../services/database.js';
import { generateWalletPass } from '../services/passService.js';
import { sendConfirmationEmail } from '../services/emailService.js';
import { TripState, TripStatus } from '../models/types.js';

const router = Router();

const RegisterTripSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  destination: z.string().min(1),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  passportNumber: z.string().optional(),
  stripePaymentId: z.string().optional(),
});

router.post('/register', async (req, res) => {
  try {
    const data = RegisterTripSchema.parse(req.body);
    
    let userId: string;
    const existingUser = await getUserByEmail(data.email);
    if (existingUser) {
      userId = existingUser.id;
    } else {
      const user = await createUser(data.email, data.name);
      userId = user.id;
    }

    const trip = await createTrip({
      userId,
      destination: data.destination,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      state: TripState.PRE_TRIP,
      status: TripStatus.PENDING,
      passengerName: data.name,
      passportNumber: data.passportNumber,
      stripePaymentId: data.stripePaymentId,
    });

    const passSerial = await generateWalletPass(trip.id, data.name, data.destination);

    await sendConfirmationEmail(data.email, data.name, trip.id);

    res.status(201).json({
      tripId: trip.id,
      passSerialNumber: passSerial,
      state: trip.state,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors });
    } else {
      console.error('Trip registration error:', error);
      res.status(500).json({ error: 'Failed to register trip' });
    }
  }
});

router.get('/:id', async (req, res) => {
  try {
    const trip = await getTripById(req.params.id);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    res.json(trip);
  } catch (error) {
    console.error('Get trip error:', error);
    res.status(500).json({ error: 'Failed to get trip' });
  }
});

router.post('/:id/state', async (req, res) => {
  try {
    const { state } = req.body;
    if (!Object.values(TripState).includes(state)) {
      return res.status(400).json({ error: 'Invalid state' });
    }
    const trip = await updateTripState(req.params.id, state);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    res.json(trip);
  } catch (error) {
    console.error('Update trip state error:', error);
    res.status(500).json({ error: 'Failed to update trip state' });
  }
});

async function getUserByEmail(email: string) {
  const { getUserByEmail: dbGetUser } = await import('../services/database.js');
  return dbGetUser(email);
}

async function createUser(email: string, name: string) {
  const { createUser: dbCreateUser } = await import('../services/database.js');
  return dbCreateUser(email, name);
}

export { router as tripsRouter };
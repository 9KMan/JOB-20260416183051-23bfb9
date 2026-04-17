import { Router, Request, Response } from 'express';
import Stripe from 'stripe';
import { createOrder, getTripById, updateTripState } from '../services/database.js';
import { TripState } from '../models/types.js';
import { sendCharmReadyEmail } from '../services/emailService.js';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '');

router.post('/stripe', express.raw({ type: 'application/json' }), async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    );
  } catch (err) {
    const error = err as Error;
    console.error('Webhook signature verification failed:', error.message);
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const tripId = session.metadata?.tripId;
        
        if (tripId) {
          await createOrder({
            tripId,
            stripePaymentId: session.payment_intent as string,
            amount: session.amount_total || 0,
            currency: session.currency || 'usd',
            status: 'paid',
            metadata: session.metadata || {},
          });

          const trip = await getTripById(tripId);
          if (trip) {
            await updateTripState(tripId, TripState.IN_TRIP);
            await sendCharmReadyEmail(trip.userId as unknown as string);
          }
        }
        break;
      }
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log('Payment failed:', paymentIntent.id);
        break;
      }
    }
    res.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

import express from 'express';

export { router as webhooksRouter };
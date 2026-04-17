import { Router } from 'express';
import {
  getPassBySerial,
  registerDeviceForPass,
  unregisterDevice,
} from '../services/database.js';

const router = Router();

router.get('/passType/pass.com.travelapp/:serialNumber', async (req, res) => {
  try {
    const pass = await getPassBySerial(req.params.serialNumber);
    if (!pass) {
      return res.status(404).json({ error: 'Pass not found' });
    }
    if (!pass.passData) {
      return res.status(404).json({ error: 'Pass data not available' });
    }
    res.set('Content-Type', 'application/vnd.apple.pkpass');
    res.set('Content-Disposition', `attachment; filename="${pass.serialNumber}.pkpass"`);
    res.send(pass.passData);
  } catch (error) {
    console.error('Get pass error:', error);
    res.status(500).json({ error: 'Failed to get pass' });
  }
});

router.get('/devices/:deviceID/registrations/pass.com.travelapp', async (req, res) => {
  try {
    res.json({ passes: [] });
  } catch (error) {
    console.error('Get device registrations error:', error);
    res.status(500).json({ error: 'Failed to get registrations' });
  }
});

router.post('/devices/:deviceID/registrations/pass.com.travelapp/:serialNumber', async (req, res) => {
  try {
    const { serialNumber, deviceID } = req.params;
    await registerDeviceForPass(serialNumber, deviceID);
    res.status(201).json({ status: 'registered' });
  } catch (error) {
    console.error('Register device error:', error);
    res.status(500).json({ error: 'Failed to register device' });
  }
});

router.delete('/devices/:deviceID/registrations/pass.com.travelapp/:serialNumber', async (req, res) => {
  try {
    const { serialNumber, deviceID } = req.params;
    await unregisterDevice(serialNumber, deviceID);
    res.status(200).json({ status: 'unregistered' });
  } catch (error) {
    console.error('Unregister device error:', error);
    res.status(500).json({ error: 'Failed to unregister device' });
  }
});

router.get('/passes/pass.com.travelapp', async (req, res) => {
  try {
    const since = req.query.updatedSince as string;
    res.json({ lastUpdated: since || new Date().toISOString() });
  } catch (error) {
    console.error('Get updated passes error:', error);
    res.status(500).json({ error: 'Failed to get updated passes' });
  }
});

export { router as walletRouter };
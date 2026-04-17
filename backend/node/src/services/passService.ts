import { spawn } from 'child_process';
import { v4 as uuidv4 } from 'uuid';
import { createPass, getPassBySerial } from './database.js';

export async function generateWalletPass(
  tripId: string,
  passengerName: string,
  destination: string
): Promise<string> {
  const serialNumber = `TRAVEL-${uuidv4().substring(0, 8).toUpperCase()}`;

  return new Promise((resolve, reject) => {
    const pythonProcess = spawn('python3', [
      '/home/deploy/squad/build-worker/JOB-20260416183051-23bfb9/backend/python/pass_generator/generate_pass.py',
      '--serial', serialNumber,
      '--name', passengerName,
      '--destination', destination,
      '--trip-id', tripId,
    ]);

    let output = '';
    let errorOutput = '';

    pythonProcess.stdout.on('data', (data) => {
      output += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    pythonProcess.on('close', async (code) => {
      if (code === 0) {
        const passData = Buffer.from(output, 'base64');
        await createPass(tripId, serialNumber, passData);
        resolve(serialNumber);
      } else {
        console.error('Pass generation error:', errorOutput);
        reject(new Error(`Pass generation failed with code ${code}`));
      }
    });
  });
}

export async function updatePassFields(
  serialNumber: string,
  fields: Record<string, string>,
  images?: Record<string, string>
): Promise<void> {
  const pass = await getPassBySerial(serialNumber);
  if (!pass) {
    throw new Error('Pass not found');
  }

  console.log(`Updating pass ${serialNumber} with fields:`, fields);
  if (images) {
    console.log(`Updating pass ${serialNumber} with images:`, images);
  }
}
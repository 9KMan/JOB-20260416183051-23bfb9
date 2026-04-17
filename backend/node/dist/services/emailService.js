"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendConfirmationEmail = sendConfirmationEmail;
exports.sendCharmReadyEmail = sendCharmReadyEmail;
exports.sendWalletNotAddedEmail = sendWalletNotAddedEmail;
const RESEND_API_KEY = process.env.RESEND_API_KEY;
async function sendEmail(to, subject, html) {
    if (!RESEND_API_KEY) {
        console.log(`Email simulation to ${to}: ${subject}`);
        return { success: true, messageId: 'simulated' };
    }
    try {
        const response = await fetch('https://api.resend.com/emails/send', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${RESEND_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                from: 'Travel Wallet <noreply@travelwallet.app>',
                to,
                subject,
                html,
            }),
        });
        if (!response.ok) {
            const error = await response.text();
            return { success: false, error };
        }
        const data = await response.json();
        return { success: true, messageId: data.id };
    }
    catch (error) {
        const err = error;
        return { success: false, error: err.message };
    }
}
async function sendConfirmationEmail(to, passengerName, tripId) {
    const passLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/unwrap/${tripId}`;
    const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #1a1a1a;">Your Travel Pass is Ready!</h1>
      <p>Hi ${passengerName},</p>
      <p>Your trip has been registered successfully. Your Apple Wallet pass is now ready to add.</p>
      <p><strong>Trip ID:</strong> ${tripId}</p>
      <div style="margin: 30px 0;">
        <a href="${passLink}" style="background: #007AFF; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px;">
          View Your Pass
        </a>
      </div>
      <p style="color: #666; font-size: 14px;">
        Add this pass to your Apple Wallet for easy access during your trip.
      </p>
    </div>
  `;
    return sendEmail(to, 'Your Travel Pass is Ready!', html);
}
async function sendCharmReadyEmail(to) {
    const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #1a1a1a;">Your Charm is Ready!</h1>
      <p>Great news! Your travel charm has been crafted and is ready to be added to your Wallet.</p>
      <p>Your pass has been updated with the latest trip information.</p>
      <p style="color: #666; font-size: 14px;">
        Open the Travel Wallet app to see your updated pass.
      </p>
    </div>
  `;
    return sendEmail(to, 'Your Charm is Ready!', html);
}
async function sendWalletNotAddedEmail(to, passLink) {
    const link = passLink || `${process.env.FRONTEND_URL || 'http://localhost:3000'}`;
    const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #1a1a1a;">Don't Forget Your Pass!</h1>
      <p>You registered for a trip but haven't added your Wallet pass yet.</p>
      <p>Make sure you have your pass ready before your trip begins.</p>
      <div style="margin: 30px 0;">
        <a href="${link}" style="background: #007AFF; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px;">
          Add Your Pass Now
        </a>
      </div>
      <p style="color: #666; font-size: 14px;">
        Questions? Contact our support team.
      </p>
    </div>
  `;
    return sendEmail(to, 'Don\'t Forget Your Wallet Pass!', html);
}
//# sourceMappingURL=emailService.js.map
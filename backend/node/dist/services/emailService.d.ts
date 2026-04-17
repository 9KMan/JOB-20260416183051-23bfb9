interface EmailResult {
    success: boolean;
    messageId?: string;
    error?: string;
}
export declare function sendConfirmationEmail(to: string, passengerName: string, tripId: string): Promise<EmailResult>;
export declare function sendCharmReadyEmail(to: string): Promise<EmailResult>;
export declare function sendWalletNotAddedEmail(to: string, passLink?: string): Promise<EmailResult>;
export {};
//# sourceMappingURL=emailService.d.ts.map
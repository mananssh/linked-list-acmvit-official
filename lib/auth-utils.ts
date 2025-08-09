export function isEmailWhitelisted(email: string | null | undefined): boolean {
    try {
        if (!email) return false;

        const allowedEmails = process.env.ALLOWED_EMAILS;
        console.log('Checking email:', allowedEmails); // Debugging line to check the email being checked
        if (!allowedEmails) {
            console.warn('ALLOWED_EMAILS environment variable not set');
            return false;
        }

        const whitelist = allowedEmails.split(',').map(email => email.trim().toLowerCase());
        console.log('Whitelist:', whitelist); // Debugging line to check the whitelist

        // Check if the email is in the whitelist
        return whitelist.includes(email.toLowerCase());
    } catch (error) {
        console.error('Error checking email whitelist:', error);
        return false;
    }
}
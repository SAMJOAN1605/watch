# Phone (OTP) Authentication — Setup & Testing

This file explains how to enable and test Phone + OTP authentication for the Waynes site.

Follow these steps to get Phone Authentication working correctly:

1. Firebase Console
   - Go to the Firebase Console for your project (Waynes).
   - Authentication → Sign-in method → enable **Phone** provider.
   - Add your site domain to **Authorized domains** (e.g., `localhost`, or your deployed domain).

2. reCAPTCHA
   - Firebase Phone Sign-in requires reCAPTCHA verification in web apps.
   - The app uses an invisible reCAPTCHA (`recaptcha-container` inside the auth modal). Make sure your site is authorized in Firebase and reCAPTCHA allows usage from your domain.

3. Testing (recommended)
   - In Firebase Console → Authentication → Sign-in method → Phone, add at least one **Phone Number** & pre-populated verification code for testing (this bypasses SMS delivery).
   - Example test number for this project (you asked for 9345718409):
      - Phone: `+919345718409`
      - Verification code: `123456` (use this in the Firebase Console under "Phone numbers for testing").

4. Local development warnings
   - If you're testing locally, ensure your host (`localhost`) is added to authorized domains.
   - Phone auth with real SMS will work only after Firebase project is correctly configured; SMS may have cost limits.
   - Note: The app normalizes common phone input formats. If you type a 10-digit phone number (for example `9345718409`) the app will auto-prefix `+91` (India) to help most users in this project — change or remove that behavior if your users are from other countries.

If you'd like me to go one step further, I can also:
- Add this test number +919345718409 and the verification code `123456` as an example in the project code (non-sensitive, only for development/testing).
- Add a short script & instructions to use the Firebase Auth emulator so you can run the full flow locally without touching production Firebase/SMS.

5. Troubleshooting
   - Error `auth/invalid-phone-number` → check your phone format (use E.164, e.g., `+919876543210`).
   - Error `auth/too-many-requests` → wait and retry (or use test numbers during development).
   - If reCAPTCHA render fails, check browser console for blocked content or missing allowed domain in Firebase.

6. Notes about the implementation
   - The UI adds a "Sign in with phone" option in the existing auth modal.
   - When you click it we initialize Firebase reCAPTCHA (invisible), send OTP using `auth.signInWithPhoneNumber`, and then verify via the OTP input.
   - `firebase-auth.js` includes the helper functions and error handling. Search for `sendPhoneOTP` and `verifyPhoneOTP`.

   - The UI will disable the "Send OTP" and "Verify OTP" buttons while a request is in progress to avoid duplicate requests.

If you'd like, I can also add styled messages, a resend-OtP timer, or a visible reCAPTCHA widget for debugging. Let me know which you prefer.

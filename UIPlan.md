This is an OTP viewer for the Mockabase mock auth service (http://github.com/owenwexler/mockabase/README.md) that runs in the browser.  The stack is Bun, Tanstack Start, Tailwind, and ShadCN.

The object of this app is that when a developer using Mockabase wants to see an OTP assigned to a user, they can do so easily using this web app instead of going into database software and looking at the database.  It uses the Mockabase client's showOtp function to get the OTP for a user.

Please make a UI for this app that consists of
- a dark gray radial gradient background
- a light gray ShadCN card that displays the OTP in a large bold font when retrieved
- a white rounded ShadCN input that lets the developer put in an e-mail address or phone number
- a white background ShadCN Select that offers two choices: e-mail or phone
- a light gray button that calls a server action that calls mockabaseClient.showOTP on the e-mail or phone number and displays the result on the card when clicked

Thank you and Godspeed!
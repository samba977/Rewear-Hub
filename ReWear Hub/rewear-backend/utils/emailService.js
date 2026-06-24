import nodemailer from 'nodemailer';

export const sendOtpEmail = async (toEmail, otpCode) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,       // your Gmail address
      pass: process.env.GMAIL_APP_PASS,   // Gmail app password (not your real password)
    },
  });

  const mailOptions = {
    from: `"ReWear Hub" <${process.env.GMAIL_USER}>`,
    to: toEmail,
    subject: 'ReWear Hub Email Verification Code',
    html: `<p>Your OTP code is: <b>${otpCode}</b>. It is valid for 5 minutes.</p>`,
  };

  await transporter.sendMail(mailOptions);
};

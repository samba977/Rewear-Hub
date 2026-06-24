// backend/controllers/otpRegisterController.js
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import User from '../models/User.js';
import Otp from '../models/Otp.js';

const OTP_EXP_MIN = 5;
const REG_TOKEN_EXP_MIN = 10;

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

/* ---------- Mail transport (supports SMTP_* or Gmail app password) ---------- */
const useGmail = !!process.env.GMAIL_USER && !!process.env.GMAIL_APP_PASS;

const hasSmtp =
  useGmail ||
  (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const transporter = hasSmtp
  ? useGmail
    ? nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_APP_PASS,
        },
      })
    : nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: false,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      })
  : null;

const fromAddress = useGmail
  ? process.env.GMAIL_USER
  : process.env.SMTP_USER || 'no-reply@rewearhub.local';

const sendOtpEmail = async (to, code) => {
  if (!hasSmtp) {
    console.log(`[DEV] OTP for ${to}: ${code}`);
    return;
  }
  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;color:#0f172a;">
      <h2 style="margin:0 0 8px;">Your ReWear Hub OTP</h2>
      <p style="margin:0 0 10px;">Use the code below to verify your email. It expires in ${OTP_EXP_MIN} minutes.</p>
      <div style="font-size:28px;font-weight:800;letter-spacing:4px;background:#f0f9ff;padding:14px 18px;border-radius:12px;border:1px solid #dbeafe;display:inline-block;">
        ${code}
      </div>
      <p style="margin:12px 0 0;color:#475569;">If you didn’t request this, safely ignore this email.</p>
    </div>
  `;
  await transporter.sendMail({
    from: `"ReWear Hub" <${fromAddress}>`,
    to,
    subject: 'Your OTP Code — ReWear Hub',
    html,
  });
};

const genOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

/* POST /api/v1/auth/register/initiate */
export const registerInitiateController = async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body;
    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const lowerEmail = (email || '').toLowerCase();
    const exists = await User.findOne({ email: lowerEmail });
    if (exists) return res.status(409).json({ message: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const code = genOtp();
    const codeHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(Date.now() + OTP_EXP_MIN * 60 * 1000);

    await Otp.deleteMany({ email: lowerEmail });
    await Otp.create({ email: lowerEmail, code: codeHash, expiresAt });

    const regToken = jwt.sign(
      { fullName, email: lowerEmail, phone, hashedPassword },
      JWT_SECRET,
      { expiresIn: `${REG_TOKEN_EXP_MIN}m` }
    );

    await sendOtpEmail(lowerEmail, code);

    return res.status(200).json({
      message: hasSmtp ? 'OTP sent to your email' : 'DEV: OTP printed in server console',
      regToken,
    });
  } catch (err) {
    console.error('registerInitiateController error:', err);
    return res.status(500).json({ message: 'Failed to initiate registration' });
  }
};

/* POST /api/v1/auth/register/verify */
export const registerVerifyController = async (req, res) => {
  try {
    const { otp, regToken } = req.body;
    if (!otp || !regToken) {
      return res.status(400).json({ message: 'OTP and registration token are required' });
    }

    let payload;
    try {
      payload = jwt.verify(regToken, JWT_SECRET);
    } catch {
      return res.status(401).json({ message: 'Registration token invalid or expired' });
    }

    const lowerEmail = payload.email;
    const otpDoc = await Otp.findOne({ email: lowerEmail });
    if (!otpDoc) return res.status(400).json({ message: 'OTP not found, request a new one' });
    if (otpDoc.expiresAt < new Date()) {
      await Otp.deleteMany({ email: lowerEmail });
      return res.status(400).json({ message: 'OTP expired, request a new one' });
    }

    const ok = await bcrypt.compare(otp, otpDoc.code);
    if (!ok) return res.status(400).json({ message: 'Invalid OTP code' });

    const user = await User.create({
      fullName: payload.fullName,
      email: lowerEmail,
      phone: payload.phone,
      password: payload.hashedPassword,
      emailVerified: true,
      verified: true,
    });

    await Otp.deleteMany({ email: lowerEmail });

    const token = jwt.sign({ _id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      message: 'Registration successful',
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        isSeller: user.isSeller,
        sellerVerified: user.sellerVerified,
      },
      token,
    });
  } catch (err) {
    console.error('registerVerifyController error:', err);
    return res.status(500).json({ message: 'Failed to verify OTP' });
  }
};

/* POST /api/v1/auth/otp/resend */
export const resendOtpController = async (req, res) => {
  try {
    const { regToken } = req.body;
    if (!regToken) return res.status(400).json({ message: 'Registration token is required' });

    let payload;
    try {
      payload = jwt.verify(regToken, JWT_SECRET);
    } catch {
      return res.status(401).json({ message: 'Registration token invalid or expired' });
    }

    const lowerEmail = payload.email;

    const code = genOtp();
    const codeHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(Date.now() + OTP_EXP_MIN * 60 * 1000);

    await Otp.deleteMany({ email: lowerEmail });
    await Otp.create({ email: lowerEmail, code: codeHash, expiresAt });

    await sendOtpEmail(lowerEmail, code);

    return res.status(200).json({
      message: hasSmtp ? 'A new OTP has been sent to your email' : 'DEV: New OTP printed in server console',
    });
  } catch (err) {
    console.error('resendOtpController error:', err);
    return res.status(500).json({ message: 'Failed to resend OTP' });
  }
};

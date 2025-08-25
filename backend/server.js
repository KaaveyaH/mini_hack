const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());

let users = []; // temporary storage instead of DB

// Configure mail transporter
const transporter = nodemailer.createTransport({
  service: "gmail",  // you can also use Outlook, Yahoo, etc.
  auth: {
    user: "your-email@gmail.com",   // 🔑 replace with your email
    pass: "your-app-password"       // 🔑 generate app password in Gmail
  }
});

// Registration route
app.post("/register", (req, res) => {
  const { username, password, email } = req.body;

  const verificationCode = Math.floor(100000 + Math.random() * 900000); // 6-digit OTP
  users.push({ username, password, email, verified: false, code: verificationCode });

  // Send verification email
  const mailOptions = {
    from: "your-email@gmail.com",
    to: email,
    subject: "Verify your email",
    text: `Hello ${username},\n\nYour verification code is: ${verificationCode}\n\nEnter this code to activate your account.`
  };

  transporter.sendMail(mailOptions, (err, info) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error sending verification email" });
    }
    res.json({ message: "Registration successful! Check your email for verification code." });
  });
});

// Email verification route
app.post("/verify", (req, res) => {
  const { email, code } = req.body;

  const user = users.find(u => u.email === email && u.code == code);

  if (!user) return res.status(400).json({ message: "Invalid code or email" });

  user.verified = true;
  res.json({ message: "✅ Email verified successfully!" });
});

// Login route
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);

  if (!user) return res.status(400).json({ message: "Invalid credentials" });
  if (!user.verified) return res.status(403).json({ message: "⚠️ Please verify your email before login" });

  res.json({ message: "✅ Login successful!", reward: "🎁 Daily reward: 10 coins!" });
});

app.listen(5000, () => console.log("🚀 Server running on http://localhost:5000"));

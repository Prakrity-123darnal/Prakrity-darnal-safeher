const dotenv = require("dotenv");
const mongoose = require("mongoose");
const dns = require("dns");
const User = require("../models/User");

dotenv.config();

const isEmailEnabled = () => {
  const raw = (process.env.EMAIL_ENABLED || "").trim().toLowerCase();
  if (!raw) return true;
  return raw !== "false" && raw !== "0" && raw !== "no" && raw !== "off";
};

async function run() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = (process.env.ADMIN_PASSWORD || "").trim();
  const name = (process.env.ADMIN_NAME || "Admin").trim();
  const phone = (process.env.ADMIN_PHONE || "").trim();
  const mongoUri = (process.env.MONGO_URI || "").trim();

  if (!email) {
    console.error("Missing ADMIN_EMAIL in .env");
    process.exit(1);
  }
  if (!password || password.length < 8) {
    console.error("Missing/invalid ADMIN_PASSWORD in .env (min 8 chars).");
    process.exit(1);
  }

  if (!mongoUri) {
    console.error("Missing MONGO_URI in .env");
    process.exit(1);
  }

  // Same Windows/network DNS workaround used by the running server.
  dns.setServers(["8.8.8.8", "1.1.1.1"]);

  await mongoose.connect(mongoUri);

  const existing = await User.findOne({ email }).select("+password");
  if (existing) {
    existing.name = name || existing.name;
    existing.phone = phone || existing.phone;
    existing.password = password;
    existing.isAdmin = true;
    existing.verified = true;
    existing.verificationOtp = undefined;
    existing.verificationTokenExpires = undefined;
    await existing.save();
    console.log("Admin updated (password reset, verified=true).");
  } else {
    await User.create({
      name,
      email,
      phone,
      password,
      isAdmin: true,
      verified: true,
    });
    console.log("Admin created (verified=true).");
  }

  await mongoose.connection.close();
}

run().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});


/**
 * Coordinates the emergency SOS workflow.
 * When activated, the module gathers the sender, trusted contacts and latest
 * location data, then attempts delivery through configured communication
 * channels such as SMS and email.
 */
const Contact = require("../models/Contact");
const User = require("../models/User");
const Location = require("../models/Location");
const { sendEmail } = require("../config/email");
const { logActivity } = require("../utils/activityLogger");

const isEmailEnabled = () => {
  const raw = (process.env.EMAIL_ENABLED || "").trim().toLowerCase();
  if (!raw) return true;
  return raw !== "false" && raw !== "0" && raw !== "no" && raw !== "off";
};

/**
 * Normalizes phone numbers before they are passed to external delivery services.
 */
const normalizePhone = (phone = "") => {
  const raw = String(phone).trim();
  if (!raw) return "";
  const digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("977")) return `+${digits}`;
  if (/^\d{10}$/.test(digits) && digits.startsWith("9")) return `+977${digits}`;
  return digits;
};

/**
 * Sends an SMS alert through the Twilio REST API when Twilio credentials are
 * available in the environment configuration.
 */
const sendTwilioSMS = async ({ to, body }) => {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
  if (!sid || !token || !from) {
    return { ok: false, reason: "twilio_not_configured" };
  }
  const encoded = Buffer.from(`${sid}:${token}`).toString("base64");
  const payload = new URLSearchParams({ To: to, From: from, Body: body });
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${encoded}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: payload.toString(),
  });

  if (!response.ok) {
    const text = await response.text();
    return { ok: false, reason: "twilio_send_failed", detail: text.slice(0, 250) };
  }
  return { ok: true };
};

/**
 * Activates the SOS process for the authenticated user.
 */
exports.activate = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized." });
    }

    const timestamp = req.body?.timestamp || new Date().toISOString();
    const sender = await User.findById(userId).select("name phone email emergencyContactName emergencyContactPhone");
    const contacts = await Contact.find({ userId }).sort({ priority: -1, createdAt: 1 });
    const latestLocation = await Location.findOne({ userId }).sort({ updatedAt: -1 });

    const lat = latestLocation?.latitude ?? req.body?.latitude;
    const lng = latestLocation?.longitude ?? req.body?.longitude;
    const mapsLink =
      typeof lat === "number" && typeof lng === "number"
        ? `https://maps.google.com/?q=${lat},${lng}`
        : "Location unavailable";

    const senderName = sender?.name || "SafeHer user";
    const senderPhone = sender?.phone || "N/A";
    const message = `SOS ALERT: ${senderName} needs help. Phone: ${senderPhone}. Time: ${timestamp}. Location: ${mapsLink}`;

    const recipients = contacts.map((c) => ({
      id: c._id?.toString(),
      name: c.contactName,
      phone: normalizePhone(c.contactPhone),
      email: c.contactEmail || "",
      relation: c.relation || "",
      priority: c.priority || "Secondary",
    }));

    // Uses the emergency contact saved in the profile if no trusted contacts exist.
    if (!recipients.length && sender?.emergencyContactPhone) {
      recipients.push({
        id: "profile-emergency",
        name: sender.emergencyContactName || "Emergency Contact",
        phone: normalizePhone(sender.emergencyContactPhone),
        email: "",
        relation: "Profile emergency contact",
        priority: "Primary",
      });
    }

    if (!recipients.length) {
      return res.status(400).json({
        success: false,
        message: "No trusted contacts found. Add contacts first to send SOS alerts.",
      });
    }

    const deliveries = [];
    for (const contact of recipients) {
      let smsResult = { ok: false, reason: "no_phone" };
      let emailResult = { ok: false, reason: "no_email" };

      if (contact.phone) {
        smsResult = await sendTwilioSMS({ to: contact.phone, body: message });
      }

      if (contact.email && isEmailEnabled()) {
        try {
          await sendEmail({
            to: contact.email,
            subject: `SafeHer SOS Alert from ${senderName}`,
            text: message,
            html: `<p><strong>SOS ALERT:</strong> ${senderName} needs help.</p><p>Phone: ${senderPhone}</p><p>Time: ${timestamp}</p><p>Location: <a href="${mapsLink}">${mapsLink}</a></p>`,
          });
          emailResult = { ok: true };
        } catch (err) {
          emailResult = { ok: false, reason: "email_send_failed", detail: err.message?.slice(0, 120) };
        }
      }

      deliveries.push({
        contactId: contact.id,
        name: contact.name,
        relation: contact.relation,
        priority: contact.priority,
        sms: smsResult,
        email: emailResult,
      });
    }

    const sentCount = deliveries.filter((d) => d.sms.ok || d.email.ok).length;
    const messageText =
      sentCount > 0
        ? `SOS processed. Alert sent to ${sentCount}/${deliveries.length} trusted contacts.`
        : "SOS saved, but no external delivery channel succeeded. Configure Twilio and/or contact emails.";

    await logActivity({
      userId,
      type: "sos_activated",
      title: "SOS activated",
      body: messageText,
      metadata: {
        timestamp,
        mapsLink,
        latitude: typeof lat === "number" ? lat : null,
        longitude: typeof lng === "number" ? lng : null,
        recipients: deliveries.length,
        successfulDeliveries: sentCount,
      },
    }).catch(() => {});

    res.json({ success: true, message: messageText, timestamp, mapsLink, deliveries });
  } catch (err) {
    next(err);
  }
};

/**
 * Contains fallback frontend data used when live API responses are not
 * available. This allows the interface to remain readable and testable
 * even when backend connectivity is temporarily unavailable.
 */
export const communityAlerts = [
  { id: 1, title: "Suspicious activity reported", location: "Thamel, Kathmandu", time: "10 min ago", level: "caution" },
  { id: 2, title: "Well-lit safe zone updated", location: "Lalitpur Ring Road", time: "35 min ago", level: "safe" },
  { id: 3, title: "Street light outage", location: "Baneshwor", time: "1 hr ago", level: "unsafe" },
];

export const trustedContacts = [
  { id: 1, name: "Nisha Rai", relation: "Sister", phone: "+977 98XXXXXXXX", priority: "Primary" },
  { id: 2, name: "Kiran Gurung", relation: "Friend", phone: "+977 98XXXXXXXX", priority: "Secondary" },
  { id: 3, name: "Roshni Lama", relation: "Colleague", phone: "+977 98XXXXXXXX", priority: "Secondary" },
];

export const resources = [
  { id: 1, title: "Self-defense guides", description: "Quick techniques and safety routines you can practice." },
  { id: 2, title: "Legal rights information", description: "Know your rights and the reporting procedures in Nepal." },
  { id: 3, title: "Emotional support tips", description: "Grounding exercises and recovery resources." },
  { id: 4, title: "Helpline numbers", description: "24/7 emergency, women support, and legal aid contacts." },
];

export const historyItems = [
  { id: 1, type: "SOS Alert", date: "Jan 21, 2026", detail: "Alert sent to trusted contacts and local responders." },
  { id: 2, type: "Location Sharing", date: "Jan 18, 2026", detail: "Shared location with Nisha and Kiran for 30 minutes." },
  { id: 3, type: "Harassment Report", date: "Jan 10, 2026", detail: "Anonymous report submitted for bus stop incident." },
];

export const emergencyNumbers = [
  { name: "Police", number: "100", desc: "National emergency" },
  { name: "Women Helpline", number: "1145", desc: "24/7 support" },
  { name: "Ambulance", number: "102", desc: "Medical emergency" },
];

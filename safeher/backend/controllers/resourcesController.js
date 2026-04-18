/**
 * Provides self-defence, legal and emotional support resources.
 * The resource list is currently maintained in code for simple retrieval.
 */
const resources = [
  { id: "1", category: "self-defense", title: "Self-defense guides", description: "Quick techniques and safety routines you can practice at home.", link: "#" },
  { id: "2", category: "self-defense", title: "Street safety tips", description: "Awareness and de-escalation in public spaces.", link: "#" },
  { id: "3", category: "legal", title: "Legal rights information", description: "Know your rights and reporting procedures in your country.", link: "#" },
  { id: "4", category: "legal", title: "Helpline numbers", description: "24/7 emergency, women support, and legal aid contacts.", link: "#" },
  { id: "5", category: "emotional", title: "Emotional support", description: "Grounding exercises and recovery resources after an incident.", link: "#" },
];

/**
 * Returns all resources or filters them by category when requested.
 */
exports.getResources = async (req, res, next) => {
  try {
    const category = req.query.category;
    let data = resources;
    if (category) {
      data = resources.filter((r) => r.category === category);
    }
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

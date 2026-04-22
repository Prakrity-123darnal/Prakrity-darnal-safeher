/**
 * Provides self-defence, legal and emotional support resources.
 * The resource list is currently maintained in code for simple retrieval.
 */
const resources = [
  {
    id: "1",
    category: "self-defense",
    title: "Self-defense guides",
    description: "Step-by-step personal safety and de-escalation guidance for daily travel and emergencies.",
    link: "https://www.wikihow.com/Defend-Yourself",
  },
  {
    id: "2",
    category: "self-defense",
    title: "Street safety tips",
    description: "Simple public-space habits that reduce risk while commuting, meeting others, or travelling alone.",
    link: "https://www.unwomen.org/en/what-we-do/ending-violence-against-women/faqs/safe-cities-and-safe-public-spaces",
  },
  {
    id: "3",
    category: "legal",
    title: "Legal rights information",
    description: "Background reading on reporting pathways, evidence collection, and rights after harassment or assault.",
    link: "https://www.unwomen.org/en/what-we-do/ending-violence-against-women",
  },
  {
    id: "4",
    category: "legal",
    title: "Helpline numbers",
    description: "Emergency police, women support, and medical contact references you can use right away.",
    link: "tel:1145",
  },
  {
    id: "5",
    category: "emotional",
    title: "Emotional support",
    description: "Grounding techniques and recovery resources for moments after a stressful or unsafe experience.",
    link: "https://www.who.int/news-room/fact-sheets/detail/violence-against-women",
  },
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

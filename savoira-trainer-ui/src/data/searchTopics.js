// Static topic list for the Home hero search autocomplete.
//
// SCOPE NOTE: The spec's /opportunities endpoint (Section 4.4) is outside
// the required minimum build scope (Section 7.1 only requires Auth +
// Trainer Profile on the backend). Until that endpoint exists, the hero
// search autocomplete suggests against this static topic list instead of
// a live API call. Swapping to a live source later only means replacing
// the `searchTopics()` call inside Home.jsx with a debounced fetch to
// GET /opportunities?topic=... — the input/list UI does not need to change.

export const SEARCH_TOPICS = [
  "Leadership Development",
  "Agile & Scrum Fundamentals",
  "Communication Skills",
  "Sales Enablement",
  "Customer Success Training",
  "Diversity, Equity & Inclusion",
  "Negotiation Skills",
  "Project Management (PMP)",
  "Design Thinking Workshop",
  "Data Analytics for Managers",
  "Public Speaking & Presentation",
  "Conflict Resolution",
  "Change Management",
  "Time Management & Productivity",
  "Emotional Intelligence",
  "Train the Trainer",
  "Six Sigma Green Belt",
  "Workplace Safety Compliance",
  "Cybersecurity Awareness",
  "Financial Literacy for Non-Finance Managers",
];

export function searchTopics(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return SEARCH_TOPICS.filter((topic) =>
    topic.toLowerCase().includes(q)
  ).slice(0, 6);
}

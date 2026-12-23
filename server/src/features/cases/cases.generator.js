const CATEGORY_LABELS = {
  domestic_violence_dowry: "Domestic violence and dowry-related violence",
  divorce_maintenance: "Divorce and maintenance",
  child_custody: "Child custody",
  sexual_harassment: "Sexual harassment",
  child_marriage: "Child marriage",
  inheritance: "Inheritance",
  gender_based_discrimination: "Gender-based discrimination",
};

const QUESTIONS_BY_CATEGORY = {
  domestic_violence_dowry: [
    "Are there any medical records, photos, messages, or witnesses that document what happened?",
    "Is there any immediate safety risk that needs urgent protection or shelter?",
    "Have any complaints been made before (police, local authority, or court)?",
    "What protection or outcome do you want right now (safety, residence, financial support, legal action)?",
  ],
  divorce_maintenance: [
    "What is the current marital status and when did the parties separate (if applicable)?",
    "Are there children, and what support or custody arrangements are needed?",
    "What financial support or maintenance is needed, and what documents show income/expenses?",
    "Are there any records of marriage, notices, or prior agreements?",
  ],
  child_custody: [
    "Who is currently caring for the child, and what is the child's current living situation?",
    "What arrangement is being requested for custody, visitation, or support?",
    "Are there any concerns about the child's safety, education, or health?",
    "Are there school, medical, or other records that support the child's best interests?",
  ],
  sexual_harassment: [
    "When and where did the incident(s) occur, and is there a pattern of behavior?",
    "Are there witnesses, messages, emails, CCTV, or other records?",
    "Was the incident reported to an employer, school, or authority? If so, what happened?",
    "What outcome is being sought (protection, complaint, workplace action, legal remedy)?",
  ],
  child_marriage: [
    "What is the age of the person at risk, and is there an immediate risk of marriage?",
    "Who is involved in arranging or pressuring the marriage?",
    "Are there identity/birth records available to confirm age?",
    "What urgent protection or intervention is needed right now?",
  ],
  inheritance: [
    "Who passed away (if applicable), and what is the relationship of the parties to them?",
    "What property or assets are involved, and where are they located?",
    "Are there documents such as title deeds, certificates, or a will?",
    "Has any property been taken, hidden, or denied, and by whom?",
  ],
  gender_based_discrimination: [
    "Where did the discrimination happen (workplace, school, family, service, etc.)?",
    "What specific actions or decisions were discriminatory, and when did they occur?",
    "Are there documents, messages, witnesses, or policies relevant to the incident?",
    "What remedy is being sought (access, reinstatement, compensation, apology, policy change)?",
  ],
};

function clean(value) {
  const text = String(value || "").trim();
  return text || "Not provided.";
}

function cleanDate(value) {
  const text = String(value || "").trim();
  return text || "Not provided.";
}

export function getCategoryLabel(category) {
  return CATEGORY_LABELS[category] || category;
}

export function isSupportedCategory(category) {
  return Object.hasOwn(CATEGORY_LABELS, category);
}

export function getSupportedCategories() {
  return Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }));
}

export function generateCaseDraft({ title, category, parties, incidentDate, facts, desiredOutcome }) {
  const categoryLabel = getCategoryLabel(category);
  const questions = QUESTIONS_BY_CATEGORY[category] || [
    "What documents or evidence support the facts?",
    "What outcome do you want from a lawyer or court?",
  ];

  // Template-based draft only. No facts are invented.
  return [
    "PRELIMINARY CASE SUMMARY DRAFT (Not legal advice)",
    "",
    "1. Issue Type",
    `- Category: ${categoryLabel}`,
    `- Title (as provided): ${clean(title)}`,
    "",
    "2. Timeline",
    `- Incident/date (as provided): ${cleanDate(incidentDate)}`,
    "",
    "3. People and Parties",
    `- Parties involved (as provided): ${clean(parties)}`,
    "",
    "4. Key Facts (as provided by client)",
    clean(facts),
    "",
    "5. Desired Outcome (as provided by client)",
    clean(desiredOutcome),
    "",
    "6. Questions to Ask a Lawyer",
    ...questions.map((question, index) => `${index + 1}. ${question}`),
    "",
    "Note: This draft is based only on the information provided above. Review and edit for accuracy before sharing.",
  ].join("\n");
}

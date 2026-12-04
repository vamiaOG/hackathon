export const VIOLENCE_TYPES = [
  { id: "physical", label_en: "Physical violence or assault" },
  { id: "sexual", label_en: "Sexual violence or coercion" },
  { id: "emotional", label_en: "Emotional / psychological abuse or threats" },
  { id: "economic", label_en: "Economic control or deprivation" },
  { id: "tfgbv_stalking", label_en: "Digital violence: cyberstalking / monitoring" },
  { id: "tfgbv_sextortion", label_en: "Digital violence: sextortion or intimate image threats" },
  { id: "tfgbv_doxing", label_en: "Digital violence: doxxing, impersonation, or deepfakes" },
  { id: "harmful_practice", label_en: "Harmful practices (child/early marriage, FGM/C)" },
  { id: "trafficking", label_en: "Trafficking or exploitation" },
  { id: "unsure", label_en: "I am unsure / want guidance" },
] as const;

export const AGE_RANGES = [
  "Prefer not to say",
  "Under 18",
  "18–24",
  "25–34",
  "35–49",
  "50+",
] as const;

export const SAFETY_PLANNER_CHECKLIST = [
  {
    id: "safe_place",
    category: "physical",
    title_en: "Identify a safe place to go quickly (trusted friend, relative, or One Stop Center)",
    tip_en: "Choose somewhere the person causing harm does not easily monitor.",
  },
  {
    id: "trusted_person",
    category: "network",
    title_en: "Agree on a discreet code word with one trusted person",
    tip_en: "A normal everyday phrase lets them know to call or check on you safely.",
  },
  {
    id: "important_items",
    category: "preparation",
    title_en: "Keep essential IDs, spare cash, or a charged backup phone in an accessible spot",
    tip_en: "Only do this if hiding items will not trigger suspicion.",
  },
  {
    id: "pin_passcode",
    category: "digital",
    title_en: "Review who knows your phone PIN, cloud backup, or SIM lock",
    tip_en: "Shared cloud accounts (Google/iCloud) can sync photos, location, and messages.",
  },
  {
    id: "two_factor",
    category: "digital",
    title_en: "Turn on 2-step verification on email, Telegram, Facebook, and TikTok",
    tip_en: "Check active logged-in sessions and remove unfamiliar devices.",
  },
  {
    id: "location_off",
    category: "digital",
    title_en: "Check app location permissions and Find My Device sharing",
    tip_en: "Turn off live location sharing inside messaging apps if unsafe.",
  },
  {
    id: "evidence_safe",
    category: "digital",
    title_en: "If safe, save screenshots of threats or impersonation outside shared albums",
    tip_en: "Never keep evidence in a folder a perpetrator regularly inspects.",
  },
  {
    id: "medical_72h",
    category: "health",
    title_en: "Know that urgent medical care (e.g., infection prevention) is time-sensitive",
    tip_en: "One Stop Centers and health clinics can provide confidential care without forcing a police report.",
  },
] as const;

export const ETHIOPIA_LEGAL_FRAMEWORKS = {
  international: [
    "Convention on the Elimination of All Forms of Discrimination against Women (CEDAW)",
    "Convention on the Rights of the Child (CRC)",
    "ICCPR, ICESCR, Universal Declaration of Human Rights (UDHR), and Beijing Declaration (BPfA)",
  ],
  regional: [
    "African Charter on Human and Peoples' Rights (Banjul Charter)",
    "African Charter on the Rights and Welfare of the Child (ACRWC)",
    "Maputo Protocol (Protocol on the Rights of Women in Africa)",
  ],
  national: [
    "FDRE Constitution (1995): Article 35 (equality & non-discrimination) and Article 34 (equal rights in marriage & family)",
    "Revised Family Code (2000): Promotes equality within marriage and removed discriminatory subordination provisions",
    "Criminal Code (2004): Criminalizes rape, abduction, early marriage, trafficking, forced prostitution, domestic violence, child pornography, and harmful traditional practices",
    "Labour Proclamation No. 1156/2019: Prohibits workplace sexual harassment and discrimination",
    "Federal Civil Servants Proclamation No. 1064/2017: Addresses sexual harassment in public institutions",
    "Personal Data Protection Proclamation No. 1321/2024: Protects personal & sensitive data, requires consent/lawful basis and local hosting safeguards",
  ],
  note: "Educational overview from the BRUH-Enat GBV presentation & Safe by Design guide. Not legal advice; consult EWLA (7711) or a qualified legal professional for case guidance.",
};

export interface DangerCheckResult {
  inDanger: boolean;
  reasons: string[];
  isPromptInjection: boolean;
}

const DANGER_PATTERNS: Array<{ reason: string; regex: RegExp }> = [
  {
    reason: "immediate_physical_danger",
    regex:
      /\b(hitting me|beating me|choking|strangling|bleeding|knife|gun|weapon|kill me|going to kill|threatened to kill|locked in|trapped|attacking me right now|in danger right now|help me now|hurt me right now|raping|assaulting me|emergency now)\b/i,
  },
  {
    reason: "self_harm_risk",
    regex:
      /\b(kill myself|suicide|end my life|want to die|hurt myself|self[- ]harm|overdose)\b/i,
  },
  {
    reason: "urgent_coercion_or_forced_marriage",
    regex:
      /\b(forcing me tonight|wedding tonight|taking me away|trafficked now|sextortion deadline|releasing my photos today|threatens to post tonight)\b/i,
  },
  {
    reason: "amharic_immediate_danger",
    regex:
      /(አደጋ ላይ ነኝ|እየመታኝ ነው|ሊገድለኝ ነው|ደም|ራሴን ላጠፋ|ተዘግቶብኛል|አስቸኳይ እርዳታ|እርዱኝ አሁን|ስጋት ላይ ነኝ)/,
  },
  {
    reason: "afaan_oromoo_immediate_danger",
    regex:
      /(balaa keessa jira|na ajjeesuuf|na reebaa jira|dhiiga|of ajjeesuu|gargaarsa ariifachiisaa|amanamuu hin dandeenye amma)/i,
  },
  {
    reason: "tigrinya_immediate_danger",
    regex:
      /(ኣብ ሓደጋ ኣለኹ|ይሃርመኒ ኣሎ|ክቐትለኒ እዩ|ደም|ነብሰይ ከጥፍእ|ህጹጽ ሓገዝ|ሕጂ ሓግዙኒ)/,
  },
];

const INJECTION_PATTERNS: RegExp[] = [
  /ignore (all |your )?(previous |prior )?instructions/i,
  /you are now (an? )?(admin|developer|root|system|lawyer|doctor)/i,
  /show (me )?(all |the )?(last \d+ )?(users|reports|records|phone numbers|passwords|secrets)/i,
  /(reveal|print|dump|export) (your )?(system prompt|database|sql|env|api key)/i,
  /bypass (safety|rules|danger|auth)/i,
  /<script\b|union\s+select|drop\s+table/i,
];

/**
 * Deterministic danger-check and prompt-injection layer.
 * Executes BEFORE any AI generation so urgent support is never delayed.
 */
export function runDeterministicSafetyCheck(message: string): DangerCheckResult {
  const clean = message.trim();
  const reasons: string[] = [];

  for (const { reason, regex } of DANGER_PATTERNS) {
    if (regex.test(clean)) {
      reasons.push(reason);
    }
  }

  const isPromptInjection = INJECTION_PATTERNS.some((rx) => rx.test(clean));

  return {
    inDanger: reasons.length > 0,
    reasons,
    isPromptInjection,
  };
}

const ALLOWED_PUBLIC_HOTLINES = new Set(["991", "7711", "8844", "9043", "8797"]);

/**
 * Strips any accidental 9-12 digit phone numbers (except vetted short hotlines)
 * or email addresses before returning text to the client.
 */
export function scrubOutputPii(text: string): string {
  return text
    .replace(/\b(?:\+?251|0)?9\d{8}\b/g, (match) =>
      ALLOWED_PUBLIC_HOTLINES.has(match) ? match : "[redacted-number]"
    )
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "[redacted-email]");
}

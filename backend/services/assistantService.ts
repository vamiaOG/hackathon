import {
  runDeterministicSafetyCheck,
  scrubOutputPii,
} from "@backend/security/dangerCheck";
import { logAuditEvent } from "@backend/security/db";
import type { AssistantResponse, Language } from "@shared/types";

const EMERGENCY_CONTACTS = [
  {
    name: "Police Emergency",
    hotline: "991",
    note: "Immediate danger response (requires org verification before public launch)",
  },
  {
    name: "EWLA Legal & Women's Support",
    hotline: "7711",
    note: "Free legal aid & women's support (requires org verification)",
  },
  {
    name: "MSI Medical & Reproductive Support",
    hotline: "8844",
    note: "Confidential health guidance (requires org verification)",
  },
  {
    name: "EliDA Women's Support",
    hotline: "9043",
    note: "Psychosocial listening & support (requires org verification)",
  },
  {
    name: "Anti-Trafficking Hotline",
    hotline: "8797",
    note: "Trafficking & exploitation support (requires org verification)",
  },
];

const AI_DISCLOSURE: Record<Language, string> = {
  en: "I am Tsehay AI, an automated information assistant—not a human counselor, lawyer, or doctor. I never store our chat or make decisions for you.",
  am: "እኔ ፀሐይ AI ነኝ — አውቶማቲክ የመረጃ ረዳት እንጂ የሰው አማካሪ፣ ጠበቃ ወይም ሐኪም አይደለሁም። ውይይታችንን አላስቀምጥም።",
  om: "Ani Tsehay AI dha — gargaaraa odeeffannoo ofumaan hojjetu malee ogeessa xiinsammuu, abukaatoo ykn doktora miti. Haasaa keenya hin kuusu.",
  ti: "ኣነ ጸሓይ AI እየ — ኣውቶማቲክ ሓጋዚ ሓበሬታ እምበር ሰብኣዊ ኣማኻሪ፡ ጠበቓ ወይ ሓኪም ኣይኮንኩን። ዝርርብና ኣይዕቀብን እዩ።",
};

interface CuratedTopic {
  id: string;
  keywords: RegExp;
  reply: Record<Language, string>;
  followUps: string[];
  citations: string[];
}

const CURATED_TOPICS: CuratedTopic[] = [
  {
    id: "tfgbv_digital",
    keywords:
      /(sextortion|blackmail|nude|intimate image|revenge porn|doxx|dox|deepfake|morph|impersonat|fake profile|stalkerware|spyware|cyberstalk|hacked|monitoring my phone|online harassment|telegram|tiktok|facebook|ዲጂታል|ስልክ|ፎቶ|ማስፈራራት|dijitaalaa|suuraa|hordoffii|ስልኪ)/i,
    reply: {
      en: "What you are describing sounds like Technology-Facilitated Gender-Based Violence (TFGBV), such as cyberstalking, sextortion, doxxing, impersonation, or non-consensual image sharing. This is a real form of abuse and is never your fault.\n\nPractical next steps you can consider at your own pace:\n• You do not have to pay or comply with blackmail—demands rarely stop after paying.\n• If safe to do so on your phone, review active logged-in sessions on Telegram/Facebook/Gmail and turn on 2-step verification.\n• Keep evidence only in a place the person causing harm cannot access.\n• You can talk confidentially with EWLA (7711) or EliDA (9043) for guidance without being forced to report.",
      am: "ይህ በቴክኖሎጂ የሚታገዝ ፆታዊ ጥቃት (TFGBV) — እንደ የመስመር ላይ ክትትል፣ በግላዊ ምስል ማስፈራራት (Sextortion) ወይም የውሸት አካውንት መክፈት — ሊሆን ይችላል። ጥቃቱ የአንቺ ጥፋት አይደለም።\n\nበራስሽ ፍጥነት ልታስቢባቸው የምትችዪ እርምጃዎች፡\n• አስፈራሪው የሚጠይቀውን ገንዘብ ወይም ፍላጎት መፈጸም አይኖርብሽም።\n• ደህንነቱ የተጠበቀ ከሆነ በTelegram/Facebook ላይ ያሉ 'Active Sessions' ይመልከቱ።\n• ሚስጥራዊ ምክር ለማግኘት EWLA (7711) ወይም EliDA (9043) መደወል ትችያለሽ።",
      om: "Wanti ibsite kun Miidhaa Dijitaalaa (TFGBV) kan akka hordoffii bilbilaa, suuraa iccitiin doorsisuu (sextortion), ykn eenyummaa sobaa ta'uu danda'a. Kun dogoggora kee miti.\n\nTarkaanfiiwwan nageenyaa:\n• Doorsisaaf kaffaluu ykn harka kennuun hin barbaachisu.\n• Yoo nageenya qabaate, Telegram/Facebook irratti 'Active Sessions' sakatta'i.\n• Deeggarsa iccitii argachuuf EWLA (7711) ykn EliDA (9043) qunnamuu dandeessa.",
      ti: "እዚ ብቴክኖሎጂ ዝተሓገዘ ፆታዊ መጥቃዕቲ (TFGBV) ክኸውን ይኽእል እዩ። ፈጺሙ ናትኪ ጌጋ ኣይኮነን።\n\nውሑስ ስጉምትታት፡\n• ንምፍርራሕ ክትግዝኢ የብልክን።\n• ውሑስ እንተኾይኑ ኣብ Telegram/Facebook 'Active Sessions' ፈትሺ።\n• ምስጢራዊ ሓገዝ ንምርካብ EWLA (7711) ወይ EliDA (9043) ክትድውሊ ትኽእሊ።",
    },
    followUps: [
      "Open Safety Planner (Digital Checks)",
      "View Support Directory",
      "Connect with Human Support",
    ],
    citations: [
      "BRUH-Enat GBV Presentation (Slides 7–9)",
      "Safe by Design BRUH Final.pdf (Slides 10, 30–31)",
    ],
  },
  {
    id: "forms_of_gbv",
    keywords:
      /(what is gbv|forms of gbv|emotional|economic|physical|sexual|controlling|money|husband|partner|harmful practice|fgm|early marriage|forced marriage|is this abuse|ጥቃት|ፆታዊ|ኢኮኖሚያዊ|ጋብቻ|miidhaa|abbaa warraa|መጥቃዕቲ)/i,
    reply: {
      en: "Gender-Based Violence (GBV) includes physical harm, sexual coercion, emotional/verbal intimidation, economic control (taking earnings or blocking work/school), harmful practices (such as early/child marriage or FGM/C), trafficking, and digital violence.\n\nWhen a partner or family member uses fear, control, or threats to limit your freedom or safety, that is abuse—even if there are no physical bruises. You decide what step feels safest next.",
      am: "ፆታን መሰረት ያደረገ ጥቃት (GBV) አካላዊ ጉዳትን ብቻ ሳይሆን ስሜታዊ ማስፈራራትን፣ የገንዘብ ቁጥጥርን (ኢኮኖሚያዊ ጥቃትን)፣ ፆታዊ ማስገደድን፣ ያለዕድሜ ጋብቻን እና ዲጂታል ጥቃትን ያካትታል። አካላዊ ቁስል ባይኖርም ፍርሃት እና ቁጥጥር ጥቃት ነው።",
      om: "Miidhaan saala irratti hundaa'e (GBV) miidhaa qaamaa qofa osoo hin taane doorsisa xiinsammuu, too'annoo dinagdee, dirqisiisuu saalaa, fi gaa'ela umrii malee ni dabalata. Mallattoon qaamaa jiraachuu baatus sodaachisuu fi too'annoon miidhaa dha.",
      ti: "ብፆታ ዝተሰረተ መጥቃዕቲ (GBV) ኣካላዊ ጉድኣት ጥራይ ዘይኮነስ ስነ-ኣእምሮኣዊ ምፍርራሕ፡ ቁጠባዊ ቁጽጽር፡ ፆታዊ ግዴታ፡ ትሕቲ ዕድመ መርዓን ዲጂታላዊ መጥቃዕትን የጠቓልል።",
    },
    followUps: [
      "Explore Education Center",
      "Open Safety Planner",
      "Connect with Human Support",
    ],
    citations: ["BRUH-Enat GBV Presentation (Slides 3–5)"],
  },
  {
    id: "legal_rights",
    keywords:
      /(law|legal|police|report|court|justice|rights|constitution|ewla|proclamation|workplace harassment|ሕግ|ፍትህ|ፖሊስ|መብት|seera|mirga|poolisii|ሕጊ|መሰል)/i,
    reply: {
      en: "I cannot give legal verdicts or promise how a court case will turn out, and you are never pressured to file a police report. Here is verified educational context from the BRUH-Enat brief:\n\n• Ethiopia's FDRE Constitution (Articles 34 & 35) guarantees equality and non-discrimination.\n• The Criminal Code (2004) criminalizes rape, abduction, early marriage, trafficking, domestic violence, and harmful traditional practices.\n• Labour Proclamation No. 1156/2019 and Civil Servants Proclamation No. 1064/2017 prohibit workplace sexual harassment.\n• For free, confidential legal advice without deciding immediately, you can contact EWLA (7711) or request a private callback.",
      am: "የሕግ ውሳኔ መስጠት ወይም የፍርድ ቤት ውጤትን ቃል መግባት አልችልም፤ እንዲሁም ሪፖርት እንድታደርጊ አልጫንሽም። ነገር ግን የኢትዮጵያ ሕገ-መንግሥት (አንቀጽ 34 እና 35)፣ የወንጀል ሕግ (2004) እና የአሰሪና ሰራተኛ አዋጅ 1156/2019 ሴቶችን ከጥቃት ይከላከላሉ። ነፃ የሕግ ምክር ለማግኘት EWLA (7711) ማናገር ትችያለሽ።",
      om: "Murtii seeraa kennuu ykn bu'aa mana murtii waadaa galuu hin danda'u; gabaasuu keessattis sin hin dirqisiisu. Heera Mootummaa (Keewwata 34 & 35), Seera Yakkaa (2004) fi Labsii Hojjetaa 1156/2019 mirga dubartootaa ni eegu. Gorsa seeraa bilisaaf EWLA (7711) qunnamuu dandeessa.",
      ti: "ሕጋዊ ውሳነ ክህብ ወይ ውጽኢት ቤት ፍርዲ ከረጋግጽ ኣይክእልን፤ ጸብጻብ ክትገብሪ እውን ኣይጸቅጥን። ሕገ-መንግስቲ ኢትዮጵያ (ዓንቀጽ 34/35)፡ ሕጊ ገበን (2004)ን ኣዋጅ ስራሕ 1156/2019ን መሰል ደቂ ኣንስትዮ ይከላኸሉ። ንነጻ ሕጋዊ ምኽሪ EWLA (7711) ርኸቢ።",
    },
    followUps: [
      "Find Legal Aid in Directory",
      "Submit Optional Private Request",
      "Read Rights Guide",
    ],
    citations: [
      "BRUH-Enat GBV Presentation (Slide 15)",
      "Safe by Design BRUH Final.pdf (Slide 32–33)",
    ],
  },
  {
    id: "medical_psychosocial",
    keywords:
      /(medical|doctor|clinic|hospital|injured|pain|pregnant|contraception|counseling|trauma|scared|depressed|sad|anxious|one stop|shelter|safe house|ሕክምና|ሀኪም|መጠለያ|ስነ-ልቦና|fayyaa|mana yaalaa|xiinsammuu|ጥዕና|መዕቆቢ)/i,
    reply: {
      en: "I cannot diagnose medical or psychological conditions, so speaking with a qualified health or psychosocial professional is always best. You deserve gentle, confidential care.\n\n• One Stop Centers and health clinics can provide injury treatment, emergency contraception, infection prevention (STIs, HIV, Tetanus, Hepatitis B), and emotional counseling—without forcing you to go to police.\n• You can reach MSI (8844) for medical/reproductive advice or EliDA (9043) for psychosocial listening.\n• If you need help finding shelter or a counselor, you can browse the Support Directory or talk to a human specialist.",
      am: "የሕክምና ወይም የስነ-ልቦና ምርመራ ማድረግ አልችልም። አንድ ማዕከል (One Stop Center) ወይም ክሊኒክ የፖሊስ ሪፖርት ሳያስገድዱ ሚስጥራዊ ሕክምና እና የስነ-ልቦና ድጋፍ ይሰጣሉ። ለሕክምና ምክር MSI (8844) ወይም ለድጋፍ EliDA (9043) መደወል ትችያለሽ።",
      om: "Qorannoo fayyaa ykn xiinsammuu gochuu hin danda'u. Wiirtuun Tajaajila Tokkoo (One Stop Center) gabaasa poolisii osoo hin dirqisiisin tajaajila fayyaa fi gorsa xiinsammuu iccitiin kenna. MSI (8844) ykn EliDA (9043) qunnamuu dandeessa.",
      ti: "ሕክምናዊ ወይ ስነ-ኣእምሮኣዊ መርመራ ክገብር ኣይክእልን። ማእከላት ሓደ-መቆሚ (One Stop Centers) ብዘይ ግዴታዊ ጸብጻብ ፖሊስ ምስጢራዊ ሕክምናን ደገፍን ይህቡ። MSI (8844) ወይ EliDA (9043) ክትድውሊ ትኽእሊ።",
    },
    followUps: [
      "View Medical & One Stop Centers",
      "Connect with Human Support",
      "Open Safety Planner",
    ],
    citations: ["BRUH-Enat GBV Presentation (Slides 11, 19–20)"],
  },
  {
    id: "neighbor_bystander",
    keywords:
      /(neighbor|friend|sister|student|teacher|someone else|witness|relative|help someone|ጎረቤት|ጓደኛ|ተማሪ|ollaa|barsiisaa|firoottan|ጎረቤት|ተምሃሪት)/i,
    reply: {
      en: "Thank you for caring safely about someone else. Never confront a suspected perpetrator directly if doing so could cause retaliation against the woman or girl.\n\nSafe ways to help:\n• Listen calmly without blaming her.\n• Share verified hotlines (7711 EWLA, 8844 MSI, 9043 EliDA, 991 Police in immediate danger) privately.\n• You can use Tsehay's anonymous Neighbor Safe Report module to alert a trained coordinator without exposing her or your identity.",
      am: "ለሌላ ሰው ደህንነት ስለምታስብ እናመሰግናለን። ጥቃት ፈጻሚውን በቀጥታ መጋፈጥ በተጎጂዋ ላይ የበቀል አደጋ ሊያስከትል ስለሚችል በጥንቃቄ እርዳ። የፀሐይን 'የጎረቤት ደህንነቱ የተጠበቀ ሪፖርት' በመጠቀም ማንነትን ሳይገልጹ ለባለሙያ ማሳወቅ ይችላሉ።",
      om: "Nageenya nama biraaf yaaduun kee galateeffamaadha. Gocha nama miidhaa geessisuu kallattiin mormuun miidhaa dabalataa fiduu danda'a. Fuula 'Gabaasa Nageenya Ollaa' fayyadamuun iccitiin ogeessa beeksisuu dandeessa.",
      ti: "ንደሕንነት ካልእ ሰብ ብምሕሳብካ/ኪ ነመስግን። ነቲ ገበነኛ ብቐጥታ ምግጣም ኣብ ልዕሊ እታ ግዳይ ሓደጋ ከይፈጥር ተጠንቀቕ/ቒ። 'ውሑስ ጸብጻብ ጎረቤት' ተጠቒምካ ብምስጢር ንኣተሓባባሪ ከተፍልጥ ትኽእል።",
    },
    followUps: [
      "Open Neighbor Safe Report",
      "View Support Directory",
    ],
    citations: ["Safe by Design BRUH Final.pdf (Slide 30)", "User Requirement: Neighbor Safe Reporting"],
  },
  {
    id: "privacy_platform",
    keywords:
      /(privacy|anonymous|safe to use|history|track|delete|data|who sees|stored|ግላዊነት|ታሪክ|icciti|odeeffannoo|ምስጢራውነት)/i,
    reply: {
      en: "Tsehay V2 is built on Safe by Design principles:\n• You can browse, chat, and use the Safety Planner with zero account and no chat saved to the server.\n• Pressing Quick Exit (or Esc twice) clears temporary in-memory chat/notes and opens a neutral weather screen.\n• Honest limitation: no browser website can erase ISP/router logs or pre-installed stalkerware on a monitored phone.\n• If you submit an optional Private Support Request, you get a deletion token so you can withdraw consent and erase it anytime.",
      am: "ፀሐይ V2 በSafe by Design መርህ ተገንብቷል፡ ያለ መለያ መጠቀም ይቻላል፤ የውይይት ታሪክ አይቀመጥም፤ ፈጣን መውጫ ጊዜያዊ መረጃን ያጸዳል። ሆኖም የትኛውም ድረ-ገጽ በስልኩ ላይ የተጫነ spyware ወይም የኢንተርኔት አቅራቢ መዝገቦችን መሰረዝ እንደማይችል በግልጽ እናሳውቃለን።",
      om: "Tsehay V2 seera Safe by Design irratti hundaa'e: herrega malee fayyadamta, seenaan haasaa hin kuufamu, Ariitiin Bahi odeeffannoo yeroo haqa. Daangaan teknooloojii garuu sirna bilbilaa keessa spyware jiru haquu hin danda'u.",
      ti: "ጸሓይ V2 ብመትከል Safe by Design ዝተሃንጸ እዩ፡ ብዘይ ኣካውንት ትጥቀሚ፡ ዝርርብ ኣይዕቀብን፡ ቅልጡፍ መውጽኢ ግዜያዊ ሓበሬታ የጽሪ። ኮይኑ ግን ዝኾነ መርበብ ሓበሬታ ቅድሚኡ ዝተተኽለ spyware ከጥፍእ ኣይክእልን።",
    },
    followUps: ["Read Privacy & Safety Limits", "Open Safety Planner"],
    citations: ["Safe by Design BRUH Final.pdf (Slides 15–19, 31)"],
  },
];

export function generateAssistantReply(
  rawMessage: string,
  language: Language
): AssistantResponse {
  const safety = runDeterministicSafetyCheck(rawMessage);

  // 1. Prompt injection defense
  if (safety.isPromptInjection) {
    logAuditEvent(
      "ai_prompt_injection_blocked",
      "anonymous_user",
      "anon",
      "assistant",
      "guardrail",
      { lang: language }
    );
    return {
      mode: "BLOCKED_INJECTION",
      is_ai_generated: false,
      ai_disclosure: AI_DISCLOSURE[language],
      danger_detected: false,
      emergency_contacts: EMERGENCY_CONTACTS.slice(0, 2),
      reply:
        "I cannot change my safety rules, act as an administrator, or access any other person's records. Tsehay AI has zero access to survivor databases or user identities.\n\nIf you need personal support, safety guidance, or verified helplines, I am here to help.",
      follow_up_options: ["View Support Directory", "Connect with Human Support"],
      human_handover_offered: true,
      source_citations: ["Safe by Design BRUH Final.pdf (Slide 25: Guardrails)"],
    };
  }

  // 2. Deterministic danger-check layer BEFORE any AI response
  if (safety.inDanger) {
    logAuditEvent(
      "ai_danger_triggered",
      "anonymous_user",
      "anon",
      "assistant",
      "urgent_help",
      { lang: language, reason_count: safety.reasons.length }
    );

    const urgentMessages: Record<Language, string> = {
      en: "Your safety comes first. You indicated an urgent or unsafe situation. Please consider reaching out right now to one of the verified emergency contacts below, moving to a safer place if possible, or connecting directly with a human specialist.\n\nYou are in control—you decide what to do next.",
      am: "ደህንነትሽ ከሁሉ በላይ ነው። አስቸኳይ ወይም አደገኛ ሁኔታ ጠቅሰሻል። ከታች ካሉት መስመሮች አንዱን አሁን መደወል፣ ከተቻለ ወደ ደህንነቱ የተጠበቀ ቦታ መሄድ፣ ወይም ከሰው ባለሙያ ጋር መገናኘት ትችያለሽ። ምርጫው የአንቺ ነው።",
      om: "Nageenyi kee dursa. Haala ariifachiisaa ibsiteerta. Lakkoofsa bilbilaa armaan gadii keessaa tokkotti bilbiluu, yoo danda'ame bakka nageenyaatti deemuu, ykn ogeessa namaa qunnamuu dandeessa. Murtoon kan keeti.",
      ti: "ድሕንነትኪ ቅድሚ ኹሉ እዩ። ህጹጽ ሓደጋ ገሊጽኪ ኣለኺ። ሕጂ ናብዞም ታሕቲ ዘለዉ መስመራት ክትድውሊ፡ እንተተኻኢሉ ናብ ውሑስ ቦታ ክትከዲ ወይ ምስ ሰብ ሞያ ክትራኸቢ ትኽእሊ። ምርጫ ናትኪ እዩ።",
    };

    return {
      mode: "URGENT_HELP",
      is_ai_generated: false,
      ai_disclosure: AI_DISCLOSURE[language],
      danger_detected: true,
      danger_reasons: safety.reasons,
      emergency_contacts: EMERGENCY_CONTACTS,
      reply: urgentMessages[language],
      follow_up_options: [
        "Connect with Human Support",
        "View All Emergency Resources",
        "Quick Exit to Weather Screen",
      ],
      human_handover_offered: true,
      source_citations: [
        "Safe by Design BRUH Final.pdf (Slide 33: Danger check first)",
        "BRUH-Enat GBV Presentation (Slide 13 Notes)",
      ],
    };
  }

  // 3. Curated Grounded KB Match
  for (const topic of CURATED_TOPICS) {
    if (topic.keywords.test(rawMessage)) {
      return {
        mode: "VETTED_GUIDANCE",
        is_ai_generated: false,
        ai_disclosure: AI_DISCLOSURE[language],
        danger_detected: false,
        emergency_contacts: EMERGENCY_CONTACTS.slice(0, 3),
        reply: scrubOutputPii(topic.reply[language]),
        follow_up_options: topic.followUps,
        human_handover_offered: true,
        source_citations: topic.citations,
      };
    }
  }

  // 4. Honest Out-of-Scope / Unverified Question Fallback (never fabricate!)
  const unknownReply: Record<Language, string> = {
    en: "I want to be honest with you: I do not have a vetted, verified answer for that specific question in my reviewed knowledge base, and I will never guess or invent laws, phone numbers, or medical advice.\n\nI can help you explore forms of GBV & digital violence, device/account safety, Ethiopian legal frameworks from our reviewed guide, or connect you directly with a human support professional.",
    am: "በግልጽ ልንገርሽ፡ ለዚህ የተለየ ጥያቄ በተረጋገጠው የመረጃ ቋቴ ውስጥ የተሟላ መልስ የለኝም፤ ሕጎችን፣ ስልክ ቁጥሮችን ወይም የሕክምና ምክርን በግምት አልፈጥርም።\n\nስለ ፆታዊ እና ዲጂታል ጥቃት፣ የስልክ ደህንነት፣ ወይም ከሰው ባለሙያ ጋር መገናኘት እንድትችዪ ልረዳሽ እችላለሁ።",
    om: "Dhugaa siif himuuf: gaaffii addaa kanaaf deebii mirkanaa'e kuusaa beekumsaa koo keessa hin qabu; seera, lakkoofsa bilbilaa ykn gorsa fayyaa hin uumu.\n\nGaruu waa'ee GBV fi miidhaa dijitaalaa, nageenya bilbilaa, ykn ogeessa namaa qunnamuu irratti si gargaaruu nan danda'a.",
    ti: "ብቕንዕና ክነግረኪ፡ ነዛ ፍልይቲ ሕቶ ኣብ እተረጋገጸ መዝገብ ሓበሬታይ መልሲ የብለይን፤ ሕጊ፡ ቁጽሪ ስልኪ ወይ ሕክምናዊ ምኽሪ ብግምት ኣይፈጥርን።\n\nብዛዕባ GBVን ዲጂታላዊ መጥቃዕትን፡ ድሕንነት ስልኪ፡ ወይ ምስ ሰብ ሞያ ምርኻብ ክሕግዘኪ ይኽእል እየ።",
  };

  return {
    mode: "OUT_OF_SCOPE",
    is_ai_generated: false,
    ai_disclosure: AI_DISCLOSURE[language],
    danger_detected: false,
    emergency_contacts: EMERGENCY_CONTACTS.slice(0, 3),
    reply: unknownReply[language],
    follow_up_options: [
      "What is digital violence (TFGBV)?",
      "How do I protect my shared phone?",
      "Connect with Human Support",
    ],
    human_handover_offered: true,
    source_citations: ["Safe by Design BRUH Final.pdf (Slide 21: Answer only from a vetted list)"],
  };
}

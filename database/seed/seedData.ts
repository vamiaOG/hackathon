import crypto from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import {
  ETHIOPIA_LEGAL_FRAMEWORKS,
} from "@shared/constants/gbvContent";
import {
  SERVICE_CATEGORY_DEFINITIONS,
  VERIFIED_SOURCE_HOTLINES,
} from "@shared/constants/helplines";
import { encryptField, hashPassword, hashToken } from "@backend/security/crypto";

export const SYNTHETIC_DEMO_CREDENTIALS = [
  {
    username: "worker.selam.demo",
    display_name: "Selam T. (SYNTHETIC Support Worker)",
    role_code: "support_worker",
    assigned_region: "Addis Ababa",
    organization_name: "Sample One Stop Support Unit (SYNTHETIC)",
    mfa_secret: "JBSWY3DPEHPK3PXP",
  },
  {
    username: "coord.liya.demo",
    display_name: "Liya B. (SYNTHETIC Case Coordinator)",
    role_code: "case_coordinator",
    assigned_region: "National",
    organization_name: "Tsehay Coordination Desk (SYNTHETIC)",
    mfa_secret: "KRSXG5CTMVRXEZLU",
  },
  {
    username: "admin.hanna.demo",
    display_name: "Hanna M. (SYNTHETIC System Admin)",
    role_code: "system_admin",
    assigned_region: "National",
    organization_name: "Tsehay Platform Governance (SYNTHETIC)",
    mfa_secret: "MFRGGZDFMZTWQ2LK",
  },
] as const;

export const DEMO_STAFF_PASSWORD = process.env.DEMO_STAFF_PASSWORD || "TsehayDemo!2026";

export function seedDatabase(db: DatabaseSync): void {
  const roleCount = db
    .prepare("SELECT COUNT(*) AS cnt FROM staff_roles")
    .get() as { cnt: number };
  if (roleCount.cnt > 0) {
    return;
  }

  db.exec("BEGIN IMMEDIATE");
  try {

  // 1. Staff Roles (Least Privilege)
  const insertRole = db.prepare(
    "INSERT INTO staff_roles (code, name, description, permissions_json) VALUES (?, ?, ?, ?)"
  );
  insertRole.run(
    "support_worker",
    "Support Worker",
    "Views only assigned support requests, updates follow-up progress, and writes restricted notes on assigned cases.",
    JSON.stringify([
      "cases:read_assigned",
      "cases:update_assigned",
      "cases:add_note_assigned",
      "referrals:read_assigned",
      "directory:read",
    ])
  );
  insertRole.run(
    "case_coordinator",
    "Case Coordinator",
    "Triages incoming survivor & neighbor/bystander requests, assigns cases, creates consent-verified referrals, and updates directory entries.",
    JSON.stringify([
      "cases:read_region_or_unassigned",
      "cases:assign",
      "cases:update_status",
      "referrals:create",
      "referrals:update",
      "directory:read",
      "directory:manage",
    ])
  );
  insertRole.run(
    "system_admin",
    "System Administrator",
    "Manages staff user status, reviews anonymized aggregate audit events, and maintains educational articles — zero access to survivor narratives or callback contacts.",
    JSON.stringify([
      "staff:manage",
      "audit:read_anonymized",
      "knowledge:manage",
      "directory:read",
      "directory:manage",
    ])
  );

  // 2. Staff Users (SYNTHETIC)
  const roleRows = db
    .prepare("SELECT id, code FROM staff_roles")
    .all() as Array<{ id: number; code: string }>;
  const roleMap = new Map(roleRows.map((r) => [r.code, r.id]));

  const insertStaff = db.prepare(
    `INSERT INTO staff_users
     (id, username, display_name, role_id, assigned_region, organization_name, password_hash, mfa_secret_enc, mfa_enabled, is_active, is_synthetic)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 1)`
  );

  const staffIds = new Map<string, string>();
  for (const user of SYNTHETIC_DEMO_CREDENTIALS) {
    const id = crypto.randomUUID();
    staffIds.set(user.role_code, id);
    const encMfa = encryptField(user.mfa_secret);
    insertStaff.run(
      id,
      user.username,
      user.display_name,
      roleMap.get(user.role_code)!,
      user.assigned_region,
      user.organization_name,
      hashPassword(DEMO_STAFF_PASSWORD),
      JSON.stringify(encMfa)
    );
  }

  // 3. Service Categories
  const insertCat = db.prepare(
    `INSERT INTO service_categories (slug, name_en, name_am, name_om, name_ti, sort_order)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  for (const cat of SERVICE_CATEGORY_DEFINITIONS) {
    insertCat.run(
      cat.slug,
      cat.name_en,
      cat.name_am,
      cat.name_om,
      cat.name_ti,
      cat.sort_order
    );
  }
  const catRows = db
    .prepare("SELECT id, slug FROM service_categories")
    .all() as Array<{ id: number; slug: string }>;
  const catMap = new Map(catRows.map((c) => [c.slug, c.id]));

  // 4. Service Providers (Source hotlines + clearly labeled SYNTHETIC regional entries)
  const insertProvider = db.prepare(
    `INSERT INTO service_providers
     (id, category_id, name, hotline, secondary_contact, region, city, services_summary, languages_supported, opening_hours, verification_status, verified_source, last_reviewed_at, is_emergency, is_synthetic)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (const h of VERIFIED_SOURCE_HOTLINES) {
    insertProvider.run(
      crypto.randomUUID(),
      catMap.get(h.categorySlug)!,
      h.name,
      h.hotline,
      null,
      h.region,
      h.city,
      h.services_summary,
      h.languages_supported,
      h.opening_hours,
      h.verification_status,
      h.verified_source,
      h.last_reviewed_at,
      h.is_emergency ? 1 : 0,
      0
    );
  }

  const syntheticProviders = [
    {
      categorySlug: "emergency-protection",
      name: "Sample Emergency Safe-Dispatch Desk (SYNTHETIC DEMO)",
      hotline: "0900000001",
      region: "Sample Zone (Synthetic Demo)",
      city: "Demo City",
      services_summary:
        "SYNTHETIC DEMO ENTRY: Demonstrates 24/7 rapid safety coordination and emergency shelter intake.",
      languages_supported: "Amharic, Afaan Oromoo, Tigrinya, English",
      opening_hours: "24/7 (Synthetic Demo)",
      is_emergency: 1,
    },
    {
      categorySlug: "one-stop-centers",
      name: "Addis Integrated One Stop Support Center (SYNTHETIC DEMO)",
      hotline: "0900000002",
      region: "Addis Ababa",
      city: "Addis Ababa",
      services_summary:
        "SYNTHETIC DEMO ENTRY: Integrated medical care, forensic support, psychosocial counseling, and optional justice referral under one roof.",
      languages_supported: "Amharic, Afaan Oromoo, English",
      opening_hours: "Mon–Sun 08:00–20:00 (Synthetic Demo)",
      is_emergency: 0,
    },
    {
      categorySlug: "shelters-safe-houses",
      name: "Oromia Regional Safe Shelter (SYNTHETIC DEMO)",
      hotline: "0900000003",
      region: "Oromia",
      city: "Adama (Synthetic)",
      services_summary:
        "SYNTHETIC DEMO ENTRY: Confidential temporary safe housing, child-friendly space, and livelihood planning.",
      languages_supported: "Afaan Oromoo, Amharic",
      opening_hours: "Intake by referral (Synthetic Demo)",
      is_emergency: 0,
    },
    {
      categorySlug: "womens-rights-orgs",
      name: "Tigray Women's Digital & Legal Solidarity Desk (SYNTHETIC DEMO)",
      hotline: "0900000004",
      region: "Tigray",
      city: "Mekelle (Synthetic)",
      services_summary:
        "SYNTHETIC DEMO ENTRY: TFGBV takedown guidance, legal rights literacy, and survivor advocacy.",
      languages_supported: "Tigrinya, Amharic, English",
      opening_hours: "Mon–Fri 08:30–17:30 (Synthetic Demo)",
      is_emergency: 0,
    },
    {
      categorySlug: "psychosocial-support",
      name: "Amhara Trauma & Listening Center (SYNTHETIC DEMO)",
      hotline: "0900000005",
      region: "Amhara",
      city: "Bahir Dar (Synthetic)",
      services_summary:
        "SYNTHETIC DEMO ENTRY: Trauma-informed counseling, peer circles, and safety planning support.",
      languages_supported: "Amharic, English",
      opening_hours: "Mon–Sat 09:00–18:00 (Synthetic Demo)",
      is_emergency: 0,
    },
  ];

  for (const sp of syntheticProviders) {
    insertProvider.run(
      crypto.randomUUID(),
      catMap.get(sp.categorySlug)!,
      sp.name,
      sp.hotline,
      null,
      sp.region,
      sp.city,
      sp.services_summary,
      sp.languages_supported,
      sp.opening_hours,
      "synthetic_demo",
      "SYNTHETIC DEMO RECORD (BRUH-Enat Safe by Design rule — not a real organization)",
      "2026-12-04",
      sp.is_emergency,
      1
    );
  }

  // 5. Knowledge Articles (Based strictly on BRUH-Enat GBV & Safe by Design presentations)
  const insertArticle = db.prepare(
    `INSERT INTO knowledge_articles
     (id, slug, category, title_en, title_am, title_om, title_ti, summary_en, content_en, content_am, content_om, content_ti, quiz_json, source_reference, translation_status, last_reviewed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const articles = [
    {
      slug: "understanding-gbv",
      category: "gbv_basics",
      title_en: "Understanding Gender-Based Violence (GBV)",
      title_am: "ፆታን መሰረት ያደረገ ጥቃት (GBV) ምንድን ነው?",
      title_om: "Miidhaa Saala irratti Hundaa'e (GBV) Hubachuu",
      title_ti: "ብፆታ ዝተሰረተ መጥቃዕቲ (GBV) ምርዳእ",
      summary_en:
        "Learn what GBV is, its eight main forms, and why abuse is always about misuse of power—never the survivor's fault.",
      content_en:
        "Gender-Based Violence (GBV) is any harmful act directed against a person's will based on socially ascribed gender differences. It involves abuse of power, threats, coercion, or lack of informed consent.\n\nForms of GBV include:\n1. Physical violence (assault, physical harm)\n2. Sexual violence and coercion\n3. Emotional/psychological abuse (threats, intimidation, humiliation)\n4. Economic violence (controlling money, blocking work or education)\n5. Harmful practices (FGM/C, child/early marriage)\n6. Digital violence / Technology-Facilitated GBV\n7. Trafficking and exploitation\n8. Femicide (gender-related killing)\n\nIn Ethiopia, national survey data shared in the BRUH-Enat brief shows 30% of ever-partnered women have experienced intimate partner violence, yet 58% never told anyone or sought help. Abuse is never caused by what a survivor wore, said, or did.",
      content_am:
        "ፆታን መሰረት ያደረገ ጥቃት (GBV) በማህበራዊ የፆታ ሚናዎች ላይ ተመስርቶ ያለ ፈቃድ የሚፈጸም ጉዳት ነው። አካላዊ፣ ፆታዊ፣ ስሜታዊ፣ ኢኮኖሚያዊ፣ ጎጂ ልማዳዊ ድርጊቶች (እንደ ያለዕድሜ ጋብቻ እና ግርዛት)፣ ዲጂታል ጥቃት፣ የሰዎች ዝውውር እና ሌሎችን ያካትታል። ጥቃት የፈጻሚው የሥልጣን አላግባብ መጠቀም እንጂ የተጎጂዋ ጥፋት አይደለም።",
      content_om:
        "Miidhaan saala irratti hundaa'e (GBV) gocha humnaa, sodaachisaa fi fedhii malee raawwatamu kamiyyuu dha. Gosa qaamaa, saalaa, xiinsammuu, dinagdee, gochaalee miidhaa geessisan, fi miidhaa dijitaalaa dabalata. Dogoggorri kan nama miidhaa geessisuuti malee kan miidhamtuu miti.",
      content_ti:
        "ብፆታ ዝተሰረተ መጥቃዕቲ (GBV) ብዘይ ፍቓድ ዝፍጸም ኣካላዊ፡ ፆታዊ፡ ስነ-ኣእምሮኣዊ፡ ቁጠባዊ፡ ጎዳእቲ ልምድታትን ዲጂታላዊ መጥቃዕትን ዘጠቓልል እዩ። ተሓታትነት ናይ ፈጻሚ እምበር ናይ ግዳይ ኣይኮነን።",
      quiz: [
        {
          question: "Who is responsible when gender-based violence occurs?",
          options: [
            "The survivor for arguing or going out",
            "The person who abuses their power to cause harm",
            "Both equally",
          ],
          correctIndex: 1,
          explanation:
            "GBV is rooted in power imbalance and abuse of power. Survivors are never to blame.",
        },
        {
          question: "Where can GBV happen?",
          options: [
            "Only in dark public streets",
            "Only at home",
            "Across private spaces, digital spaces, and workplaces—which often overlap",
          ],
          correctIndex: 2,
          explanation:
            "Violence happens across private, digital, and work spaces, and these spaces frequently overlap.",
        },
      ],
      source: "BRUH-Enat GBV Presentation (Slides 3–6, 13)",
      translation_status: "draft_for_native_review",
    },
    {
      slug: "recognizing-digital-violence-tfgbv",
      category: "tfgbv",
      title_en: "Recognizing Digital Violence (TFGBV)",
      title_am: "የዲጂታል ፆታዊ ጥቃትን (TFGBV) መለየት",
      title_om: "Miidhaa Dijitaalaa (TFGBV) Addaan Baasuu",
      title_ti: "ዲጂታላዊ መጥቃዕቲ (TFGBV) ምልላይ",
      summary_en:
        "Understand cyberstalking, sextortion, doxxing, deepfake abuse, impersonation, and non-consensual image sharing.",
      content_en:
        "Technology-Facilitated GBV (TFGBV) is any act committed, assisted, or amplified using phones, social media, messaging apps, AI, or digital tools that causes physical, sexual, psychological, social, or economic harm.\n\nCommon forms include:\n• Cyberstalking & monitoring: Tracking your phone, reading messages, or installing stalkerware.\n• Sextortion: Threatening to share intimate photos/videos unless demands (money, silence, sexual acts) are met.\n• Non-consensual intimate image sharing (image-based abuse): Creating or sharing intimate images without consent.\n• Doxxing: Publishing your phone number, home address, or workplace online to endanger you.\n• Impersonation & Deepfake abuse: Fake profiles or AI-manipulated photos/videos used to defame or harass.\n• Gendered disinformation & astroturfing: Coordinated online hate campaigns.\n\nImportant: TFGBV often happens alongside offline abuse on shared phones.",
      content_am:
        "በቴክኖሎጂ የሚታገዝ ፆታዊ ጥቃት (TFGBV) በስልክ፣ በማህበራዊ ሚዲያ ወይም በAI አማካኝነት የሚፈጸም ክትትል፣ በግላዊ ምስል ማስፈራራት (Sextortion)፣ የግል መረጃን በይፋ ማውጣት (Doxxing)፣ የውሸት አካውንት መክፈት እና ዲፕፌክን ያካትታል።",
      content_om:
        "Miidhaan saalaa teeknooloojiin deeggarame (TFGBV) bilbila, miidiyaa hawaasaa ykn AI fayyadamuun hordoffii dhokataa, suuraa iccitiin doorsisuu (sextortion), odeeffannoo dhuunfaa saaxiluu (doxxing), fi eenyummaa sobaa uumuu dabalata.",
      content_ti:
        "ብቴክኖሎጂ ዝተሓገዘ ፆታዊ መጥቃዕቲ (TFGBV) ብስልኪ፡ ማሕበራዊ ሚድያ ወይ AI ኣቢሉ ዝፍጸም ምክትታል፡ ብምስሊ ምፍርራሕ፡ ምቅላዕ ውልቃዊ ሓበሬታን ናይ ሓሶት ኣካውንትን የጠቓልል።",
      quiz: [
        {
          question:
            "Someone threatens to post private photos unless you send money or stay silent. What is this called?",
          options: ["Normal conflict", "Sextortion", "Harmless teasing"],
          correctIndex: 1,
          explanation:
            "Sextortion is threatening to distribute intimate images or information unless demands are met. You can seek confidential help.",
        },
      ],
      source: "BRUH-Enat GBV Presentation (Slides 7–9)",
      translation_status: "draft_for_native_review",
    },
    {
      slug: "digital-account-and-phone-safety",
      category: "digital_safety",
      title_en: "Digital Account & Shared-Phone Protection",
      title_am: "በጋራ ስልክ ላይ የዲጂታል መለያ እና ግላዊነት ጥበቃ",
      title_om: "Eegumsa Bilbila Waliinii fi Herrega Dijitaalaa",
      title_ti: "ኣብ ሓባራዊ ስልኪ ድሕንነት ዲጂታላዊ ኣካውንት",
      summary_en:
        "Practical Safe-by-Design steps when an abuser may check your phone, PIN, cloud backup, or notifications.",
      content_en:
        "For many women, the biggest digital risk is someone close who can pick up their phone, knows their PIN, or shares a cloud login.\n\nSafe steps you can review privately:\n1. Check cloud sync: Google Photos / iCloud can sync screenshots across devices.\n2. Review logged-in sessions: In Telegram, Facebook, TikTok, and Gmail settings, check 'Active Sessions' or 'Devices' and sign out unknown devices only if safe to do so.\n3. Notification previews: Turn off lock-screen message previews so alerts cannot be read when your phone is locked.\n4. Browser limits: Incognito mode does NOT hide activity from your home Wi-Fi router, ISP, or spyware already installed on the device.\n5. Quick Exit: Use Tsehay's Quick Exit (or double-tap Esc) whenever someone walks near your screen.",
      content_am:
        "ጥቃት ፈጻሚው ስልክዎን ወይም ፒንዎን ሊያውቅ ይችላል። የመልእክት ቅድመ-እይታን በመቆለፊያ ማያ ገጽ ላይ ያጥፉ፣ የክላውድ (Google/iCloud) ማመሳሰልን ይፈትሹ፣ እና አጠራጣሪ የመግቢያ መሳሪያዎችን ያረጋግጡ።",
      content_om:
        "Namni si miidhu bilbila kee ykn PIN kee beekuu danda'a. Beeksisa fuula cufaa irratti mul'atu cufi, kuusaa duumessaa (cloud sync) sakatta'i, fi yeroo namni dhiyaatu Ariitiin Bahi (Quick Exit) fayyadami.",
      content_ti:
        "ገበነኛ ስልክኺ ወይ PIN ክፈልጥ ይኽእል እዩ። ኣብ ዝተዓጽወ ስክሪን መልእኽቲ ከይረአ ዓጽዊ፡ ናይ ክላውድ ምትእስሳር ፈትሺ፡ ሰብ እንተቐሪቡ ድማ ቅልጡፍ መውጽኢ ተጠቐሚ።",
      quiz: [
        {
          question: "Does Private/Incognito browsing erase all network traces or spyware?",
          options: [
            "Yes, 100% invisible everywhere",
            "No — it reduces local browser history, but cannot stop pre-installed stalkerware or router logs",
          ],
          correctIndex: 1,
          explanation:
            "Being honest about technical limits helps survivors make safer choices on shared or monitored phones.",
        },
      ],
      source: "Safe by Design BRUH Final.pdf (Slides 28–31)",
      translation_status: "draft_for_native_review",
    },
    {
      slug: "consent-boundaries-and-rights-ethiopia",
      category: "consent_rights",
      title_en: "Consent, Personal Rights & Ethiopian Legal Protections",
      title_am: "ፈቃድ፣ የግል መብቶች እና በኢትዮጵያ ያሉ የሕግ ጥበቃዎች",
      title_om: "Walii Galtee, Mirga Dhuunfaa fi Eegumsa Seeraa Itoophiyaa",
      title_ti: "ፍቓድ፡ ውልቃዊ መሰላትን ሕጋዊ ሓለዋ ኢትዮጵያን",
      summary_en:
        "Overview of informed consent and key Ethiopian, regional, and international protections from the BRUH-Enat brief.",
      content_en:
        "Informed consent means freely agreeing without fear, pressure, manipulation, or threat. Consent can be withdrawn at any time—both in personal life and when sharing information with support services.\n\nKey Frameworks Highlighted in the BRUH-Enat Brief:\n• " +
        ETHIOPIA_LEGAL_FRAMEWORKS.national.join("\n• ") +
        "\n\nRegional & International Treaties:\n• " +
        ETHIOPIA_LEGAL_FRAMEWORKS.regional.join("\n• ") +
        "\n• " +
        ETHIOPIA_LEGAL_FRAMEWORKS.international.join("\n• ") +
        "\n\nNote: " +
        ETHIOPIA_LEGAL_FRAMEWORKS.note,
      content_am:
        "በፈቃደኝነት ላይ የተመሰረተ ስምምነት ያለ ፍርሃት፣ ማስፈራራት ወይም ማታለል የሚሰጥ ነው። የኢትዮጵያ ሕገ-መንግሥት (አንቀጽ 34 እና 35)፣ የተሻሻለው የቤተሰብ ሕግ፣ የወንጀል ሕግ (2004)፣ የአሰሪና ሰራተኛ አዋጅ 1156/2019 እና የግል መረጃ ጥበቃ አዋጅ 1321/2024 የሴቶችን መብትና ደህንነት ይደግፋሉ።",
      content_om:
        "Hayyamni bilisaa sodaa fi dhiibbaa malee kennama. Heera Mootummaa (Keewwata 34 fi 35), Seera Maatii Fooyya'e, Seera Yakkaa (2004), Labsii Hojjetaa 1156/2019 fi Labsii Eegumsa Odeeffannoo Dhuunfaa 1321/2024 mirga dubartootaa ni deeggaru.",
      content_ti:
        "ናጻ ፍቓድ ብዘይ ፍርሕን ጸቕጥን ዝውሃብ እዩ። ሕገ-መንግስቲ ኢትዮጵያ (ዓንቀጽ 34ን 35ን)፡ ሕጊ ገበን (2004)፡ ኣዋጅ ስራሕ 1156/2019 ከምኡ'ውን ኣዋጅ ሓለዋ ውልቃዊ መረዳእታ 1321/2024 መሰላት ደቂ ኣንስትዮ ይድግፉ።",
      quiz: [
        {
          question: "When you seek medical care or counseling, must you automatically file a police report?",
          options: [
            "Yes, always",
            "No — survivor-centred support lets you choose what steps to take and when",
          ],
          correctIndex: 1,
          explanation:
            "Survivor-centred care respects your choice, confidentiality, and safety first.",
        },
      ],
      source: "BRUH-Enat GBV Presentation (Slide 15) & Safe by Design (Slide 19)",
      translation_status: "draft_for_native_review",
    },
    {
      slug: "support-services-four-pillars",
      category: "support_services",
      title_en: "Available Support Services & Survivor Needs",
      title_am: "ያሉ የድጋፍ አገልግሎቶች እና የተጎጂዎች ፍላጎቶች",
      title_om: "Tajaajila Deeggarsaa fi Fedhiiwwan Miidhamtootaa",
      title_ti: "ዝርከቡ ኣገልግሎታት ደገፍን ድሌታት ግዳያትን",
      summary_en:
        "How Health, Psychosocial, Legal/Justice, and Safety/Security support work together—and what One Stop Centers offer.",
      content_en:
        "Every survivor's journey is unique and non-linear. Support needs generally cluster into four areas:\n1. Health: Treatment for injuries, emergency contraception, prevention of infections (STIs, Tetanus, HIV, Hepatitis B), and forensic evidence collection if desired.\n2. Psychosocial: Trauma-informed counseling, case management, and emotional support.\n3. Legal / Justice: Education on legal rights and optional help navigating police or courts (such as EWLA).\n4. Safety / Security: Safe space / shelter, risk assessment, and personal safety planning.\n\nOne Stop Centers bring medical, psychosocial, legal, and protective services into one confidential location.",
      content_am:
        "የድጋፍ ፍላጎቶች በ4 ዋና ዘርፎች ይከፈላሉ፡ ጤና (ሕክምና እና የኢንፌክሽን መከላከያ)፣ ስነ-ልቦና እና ማህበራዊ ድጋፍ፣ ሕግ እና ፍትህ፣ እና ደህንነት/መጠለያ። አንድ ማዕከል አገልግሎቶች (One Stop Centers) እነዚህን በአንድ ቦታ ያቀርባሉ።",
      content_om:
        "Fedhiin deeggarsaa damee 4 qaba: Fayyaa, Xiinsammuu fi Hawaasummaa, Seeraa fi Haqaa, akkasumas Nageenya fi Mana Eegumsaa.",
      content_ti:
        "ድሌታት ደገፍ ኣብ 4 ዓበይቲ ዓውድታት ይምደቡ፡ ጥዕና፡ ስነ-ኣእምሮኣዊ ደገፍ፡ ሕግን ፍትሕን፡ ከምኡ'ውን ድሕንነትን መዕቆብን።",
      quiz: [],
      source: "BRUH-Enat GBV Presentation (Slides 18–20, SmartArt Data 2 & 3)",
      translation_status: "draft_for_native_review",
    },
    {
      slug: "prevention-empowerment-16-days",
      category: "prevention",
      title_en: "Prevention, Bystander Solidarity & 16 Days of Activism",
      title_am: "መከላከል፣ የማህበረሰብ አጋርነት እና የ16 ቀናት ዘመቻ",
      title_om: "Ittisa, Tumsa Hawaasaa fi Duula Guyyaa 16",
      title_ti: "ምክልኻል፡ ምትሕግጋዝ ሕብረተሰብን ወፍሪ 16 መዓልታትን",
      summary_en:
        "Primary, secondary, and tertiary prevention—plus how neighbors, relatives, and teachers can help safely without causing harm.",
      content_en:
        "Violence prevention works at three levels:\n• Primary Prevention: Changing harmful norms and power inequalities before violence happens.\n• Secondary Prevention: Immediate, confidential crisis care right after violence occurs.\n• Tertiary Prevention: Long-term healing, economic empowerment, and preventing recurrence.\n\nHow Neighbors, Relatives & Teachers Help Safely:\nNever confront an abuser directly in a way that puts the woman or girl in danger. Listen without judgment, respect her privacy, share verified helpline numbers discreetly, or submit an anonymous Neighbor Safe Concern so trained coordinators can assess safe outreach.",
      content_am:
        "ጥቃትን መከላከል በ3 ደረጃዎች ይከፈላል (ቅድመ-ጥቃት፣ ፈጣን ምላሽ፣ እና የረጅም ጊዜ ማገገም)። ጎረቤቶች፣ ዘመዶች እና መምህራን ሳይፈርዱ በማዳመጥ እና የተጎጂዋን ደህንነት አደጋ ላይ ሳይጥሉ በደህና ሪፖርት በማድረግ መርዳት ይችላሉ።",
      content_om:
        "Ittisni sadarkaa 3 qaba. Olloonni, firoonni fi barsiisonni sodaa malee dhaggeeffachuun fi nageenya miidhamtuu osoo hin balaalefatin deeggarsa barbaachisaa qunnamsiisuu danda'u.",
      content_ti:
        "ምክልኻል ኣብ 3 ብርክታት ይፍጸም። ጎረባብቲ፡ ኣዝማድን መማህራንን ብዘይ ፍርዲ ብምስማዕን ድሕንነት ግዳይ ኣብ ሓደጋ ከየእተዉ ውሑስ ጸብጻብ ብምሃብን ክሕግዙ ይኽእሉ።",
      quiz: [],
      source: "BRUH-Enat GBV Presentation (Slides 16, 23–25)",
      translation_status: "draft_for_native_review",
    },
  ];

  for (const a of articles) {
    insertArticle.run(
      crypto.randomUUID(),
      a.slug,
      a.category,
      a.title_en,
      a.title_am,
      a.title_om,
      a.title_ti,
      a.summary_en,
      a.content_en,
      a.content_am,
      a.content_om,
      a.content_ti,
      JSON.stringify(a.quiz),
      a.source,
      a.translation_status,
      "2026-12-04"
    );
  }

  // 6. Silence Breaker Daily Affirmations (Multilingual)
  const insertAff = db.prepare(
    `INSERT INTO affirmations
     (quote_en, quote_am, quote_om, quote_ti, theme, action_prompt_en, translation_status, source_note)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const affirmations = [
    {
      quote_en:
        "What happened to you is not your shame to carry. Your voice matters, and support is available whenever you are ready.",
      quote_am:
        "የደረሰብሽ ነገር የአንቺ እፍረት አይደለም። ድምፅሽ ዋጋ አለው፤ ዝግጁ ስትሆኚ ድጋፍ አለ።",
      quote_om:
        "Wanti si mudate qaanyii kee miti. Sagaleen kee gatii qaba; yeroo qophii taatu deeggarsi jira.",
      quote_ti:
        "ዝበጽሓኪ ነገር ናትኪ ሕፍረት ኣይኮነን። ድምጽኺ ዋጋ ኣለዎ፤ ድልውቲ ምስ ኮንኪ ደገፍ ኣሎ።",
      theme: "No Self-Blame",
      action_prompt_en: "Explore your options privately at your own pace.",
    },
    {
      quote_en:
        "Breaking silence does not have to mean telling everyone at once. One safe message, one trusted person, or one question is already courage.",
      quote_am:
        "ዝምታን መስበር ለሁሉም በአንድ ጊዜ መናገር ማለት አይደለም። አንድ ደህንነቱ የተጠበቀ ጥያቄ ወይም አንድ የታመነ ሰው ራሱ ድፍረት ነው።",
      quote_om:
        "Callisa cabsuun hundumaatti yeroo tokkotti himuu miti. Gaaffii iccitii tokko ykn nama amanamaa tokko qunnamuun iyyuu jabina.",
      quote_ti:
        "ስቕታ ምስባር ንኹሉ ሰብ ብሓንሳብ ምንጋር ማለት ኣይኮነን። ሓንቲ ውሑስ ሕቶ ምሕታት ባዕላ ትብዓት እያ።",
      theme: "Small Safe Steps",
      action_prompt_en: "Try asking Tsehay AI a question with zero account needed.",
    },
    {
      quote_en:
        "You deserve safety in your home, at your workplace, and online. Digital threats and monitoring are real violence—and you do not have to face them alone.",
      quote_am:
        "በቤትሽ፣ በስራ ቦታሽ እና በመስመር ላይ ደህንነት ይገባሻል። የዲጂታል ማስፈራራት እውነተኛ ጥቃት ነው፤ ብቻሽን መጋፈጥ የለብሽም።",
      quote_om:
        "Mana kee keessatti, bakka hojiitti fi toora interneetiirratti nageenyi siif mala. Doorsisni dijitaalaa miidhaa dhugaa dha; kophaa hin dhiibamin.",
      quote_ti:
        "ኣብ ገዛኺ፡ ስራሕክን መስመርን ድሕንነት ይግብኣኪ። ዲጂታላዊ ምፍርራሕ ሓቀኛ መጥቃዕቲ እዩ፤ በይንኺ ክትገጥምዮ የብልክን።",
      theme: "Digital & Offline Dignity",
      action_prompt_en: "Review the 8-step Personal Safety Planner.",
    },
    {
      quote_en:
        "58% of women who face violence never tell anyone. When you reach out for information or care, you step toward healing and reclaim your choice.",
      quote_am:
        "58% የሚሆኑ ተጎጂዎች ለማንም አይናገሩም። መረጃ ወይም እርዳታ ስትፈልጊ ወደ ፈውስ እና ወደ ራስሽ ምርጫ ትቀርቢያለሽ።",
      quote_om:
        "Dubartoota miidhaman keessaa %58 eenyuttis hin himan. Odeeffannoo ykn gargaarsa barbaaduun kee gara fayyinaatti fi filannoo keetti tarkaanfii jalqabaati.",
      quote_ti:
        "58% ግዳያት ንዝኾነ ኣይነግራን። ሓበሬታ ወይ ሓገዝ ክትደልዪ ከለኺ ናብ ምሕዋይን ምርጫኽን ትቀርቢ ኣለኺ።",
      theme: "Reclaiming Choice",
      action_prompt_en: "Check verified support hotlines or request a private callback.",
    },
  ];
  for (const af of affirmations) {
    insertAff.run(
      af.quote_en,
      af.quote_am,
      af.quote_om,
      af.quote_ti,
      af.theme,
      af.action_prompt_en,
      "draft_for_native_review",
      "Tsehay V2 Silence Breaker — aligns with BRUH-Enat Survivor Journey Phase 1 (Recognition & Breaking Silence)"
    );
  }

  // 7. Synthetic Support Requests, Consent Records, Referrals, Audit Events
  const insertConsent = db.prepare(
    `INSERT INTO consent_records
     (id, deletion_token_hash, purpose_storage, purpose_callback, purpose_partner_share, shared_organization, language, status, retention_days)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'active', 30)`
  );
  const insertReq = db.prepare(
    `INSERT INTO support_requests
     (id, reference_code, reporter_type, bystander_relationship, violence_type, urgency_level, region, age_range, encrypted_payload, payload_iv, payload_tag, callback_requested, consent_id, assigned_staff_id, status, is_synthetic, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now', '+30 days'))`
  );
  const insertReferral = db.prepare(
    `INSERT INTO referrals
     (id, support_request_id, provider_id, organization_name, created_by_staff_id, consent_verified, status, follow_up_date, encrypted_handoff_note, note_iv, note_tag, is_synthetic)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
  );
  const insertAudit = db.prepare(
    `INSERT INTO audit_events (id, event_type, actor_type, actor_id, target_type, target_id, metadata_json)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );

  const workerId = staffIds.get("support_worker")!;
  const coordId = staffIds.get("case_coordinator")!;

  const syntheticCases = [
    {
      ref: "TSH-SYN-1001",
      reporter_type: "survivor",
      bystander_relationship: null,
      violence_type: "tfgbv_sextortion",
      urgency_level: "urgent",
      region: "Addis Ababa",
      age_range: "18–24",
      callback_requested: 1,
      purpose_partner_share: 1,
      shared_org: "EWLA (Ethiopian Women Lawyers Association)",
      assigned_staff_id: workerId,
      status: "in_review",
      payload: {
        display_name: "Test User 01 (SYNTHETIC)",
        optional_description:
          "SYNTHETIC DEMO RECORD: Experiencing online threats and non-consensual image blackmail on Telegram.",
        callback_contact: "0900000000 (SYNTHETIC)",
        safe_contact_window: "Weekdays 10:00–12:00 only",
        internal_notes: [
          {
            author_name: "Selam T. (SYNTHETIC Support Worker)",
            note: "SYNTHETIC NOTE: Verified consent for legal referral. Guided on session security.",
            created_at: "2026-12-03T09:15:00Z",
          },
        ],
      },
    },
    {
      ref: "TSH-SYN-1002",
      reporter_type: "bystander",
      bystander_relationship: "teacher",
      violence_type: "harmful_practice",
      urgency_level: "urgent",
      region: "Oromia",
      age_range: "Under 18",
      callback_requested: 0,
      purpose_partner_share: 1,
      shared_org: "Oromia Regional Safe Shelter (SYNTHETIC DEMO)",
      assigned_staff_id: null,
      status: "new",
      payload: {
        display_name: "Synthetic Teacher Concern",
        optional_description:
          "SYNTHETIC DEMO RECORD: Neighbor/teacher reports concern about imminent forced early marriage for a student in Sample Zone.",
        bystander_safety_note:
          "SYNTHETIC NOTE: Do not call family home phone; student meets school counselor safely at school.",
        internal_notes: [],
      },
    },
    {
      ref: "TSH-SYN-1003",
      reporter_type: "survivor",
      bystander_relationship: null,
      violence_type: "physical",
      urgency_level: "standard",
      region: "Sample Zone (Synthetic Demo)",
      age_range: "25–34",
      callback_requested: 1,
      purpose_partner_share: 0,
      shared_org: null,
      assigned_staff_id: workerId,
      status: "follow_up",
      payload: {
        display_name: "Test User 03 (SYNTHETIC)",
        optional_description:
          "SYNTHETIC DEMO RECORD: Seeking confidential psychosocial counseling and safety plan review without police referral.",
        callback_contact: "0900000099 (SYNTHETIC)",
        safe_contact_window: "Afternoons after 14:00",
        internal_notes: [],
      },
    },
  ];

  const firstCaseId = crypto.randomUUID();
  syntheticCases.forEach((sc, idx) => {
    const consentId = crypto.randomUUID();
    const reqId = idx === 0 ? firstCaseId : crypto.randomUUID();
    insertConsent.run(
      consentId,
      hashToken(`TSH-DEL-SYNTHETIC-${idx + 1}`),
      1,
      sc.callback_requested,
      sc.purpose_partner_share,
      sc.shared_org,
      "en"
    );
    const enc = encryptField(JSON.stringify(sc.payload));
    insertReq.run(
      reqId,
      sc.ref,
      sc.reporter_type,
      sc.bystander_relationship,
      sc.violence_type,
      sc.urgency_level,
      sc.region,
      sc.age_range,
      enc.ciphertext,
      enc.iv,
      enc.tag,
      sc.callback_requested,
      consentId,
      sc.assigned_staff_id,
      sc.status
    );
    insertAudit.run(
      crypto.randomUUID(),
      sc.reporter_type === "bystander"
        ? "bystander_report_submitted"
        : "report_submitted",
      "anonymous_user",
      "anon",
      "support_request",
      sc.ref,
      JSON.stringify({ region: sc.region, is_synthetic: true })
    );
  });

  // Add one synthetic referral on TSH-SYN-1001
  const handoffEnc = encryptField(
    "SYNTHETIC REFERRAL NOTE: Survivor explicitly consented to EWLA warm handoff for TFGBV legal advice."
  );
  insertReferral.run(
    crypto.randomUUID(),
    firstCaseId,
    null,
    "EWLA (Ethiopian Women Lawyers Association)",
    coordId,
    1,
    "accepted",
    "2026-12-08",
    handoffEnc.ciphertext,
    handoffEnc.iv,
    handoffEnc.tag
  );
  db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

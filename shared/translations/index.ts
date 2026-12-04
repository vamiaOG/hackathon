import type { Language } from "@shared/types";

export interface UIStrings {
  langName: string;
  translationBadge: string;
  brandTitle: string;
  disguisedBrandTitle: string;
  tagline: string;
  quickExit: string;
  quickExitHint: string;
  emergencyHelpBtn: string;
  urgentBannerTitle: string;
  urgentBannerBody: string;
  navHome: string;
  navAssistant: string;
  navDirectory: string;
  navPlanner: string;
  navReport: string;
  navNeighborReport: string;
  navLearn: string;
  navPrivacy: string;
  navStaff: string;
  lowBandwidthLabel: string;
  camouflageLabel: string;
  pinLockLabel: string;
  speakLabel: string;
  stopSpeakLabel: string;
  heroHeading: string;
  heroSubheading: string;
  ctaAssistant: string;
  ctaDirectory: string;
  ctaSafetyPlan: string;
  silenceBreakerTitle: string;
  silenceBreakerSubtitle: string;
  nextQuote: string;
  privacyGuaranteeNote: string;
}

export const TRANSLATIONS: Record<Language, UIStrings> = {
  en: {
    langName: "English",
    translationBadge: "Reviewed source language (English)",
    brandTitle: "Tsehay V2",
    disguisedBrandTitle: "Addis Study & Weather",
    tagline: "Your Safety. Your Voice. Your Choice.",
    quickExit: "Quick Exit",
    quickExitHint: "Clears session & opens neutral weather screen (or press Esc twice)",
    emergencyHelpBtn: "Emergency Help",
    urgentBannerTitle: "Need Immediate Help?",
    urgentBannerBody:
      "You do not have to explain anything first. If you are in danger right now, reach out directly.",
    navHome: "Overview",
    navAssistant: "Tsehay AI",
    navDirectory: "Support Directory",
    navPlanner: "Safety Planner",
    navReport: "Private Support Request",
    navNeighborReport: "Neighbor Safe Report",
    navLearn: "Learn & Rights",
    navPrivacy: "Privacy & Limits",
    navStaff: "Staff Portal",
    lowBandwidthLabel: "Low-Bandwidth",
    camouflageLabel: "Discreet Tab",
    pinLockLabel: "Session PIN",
    speakLabel: "Listen",
    stopSpeakLabel: "Stop Audio",
    heroHeading: "Private, survivor-centred support — on your terms.",
    heroSubheading:
      "Browse anonymously without an account. Understand your options, check digital safety, find verified Ethiopian support hotlines, or connect with a human specialist only if and when you choose.",
    ctaAssistant: "Talk with Tsehay AI",
    ctaDirectory: "Find Support Services",
    ctaSafetyPlan: "Open Safety Planner",
    silenceBreakerTitle: "Silence Breaker · Daily Encouragement",
    silenceBreakerSubtitle:
      "58% of survivors in Ethiopia never tell anyone. You deserve support without judgment — whenever you feel ready.",
    nextQuote: "Another encouragement",
    privacyGuaranteeNote:
      "Zero-trace design: No chat history saved by default. No automatic GPS. No notification previews.",
  },
  am: {
    langName: "አማርኛ (Amharic)",
    translationBadge: "ረቂቅ ትርጉም — ከሕዝብ ስርጭት በፊት በአፍ መፍቻ ቋንቋ ተናጋሪዎች መገምገም አለበት",
    brandTitle: "ፀሐይ V2",
    disguisedBrandTitle: "የአዲስ የአየር ሁኔታ እና ማስታወሻ",
    tagline: "ደህንነትዎ። ድምፅዎ። ምርጫዎ።",
    quickExit: "ፈጣን መውጫ",
    quickExitHint: "ጊዜያዊ መረጃን ያጸዳል እና ወደ መደበኛ የአየር ሁኔታ ገጽ ይወስዳል",
    emergencyHelpBtn: "አስቸኳይ እርዳታ",
    urgentBannerTitle: "አስቸኳይ እርዳታ ይፈልጋሉ?",
    urgentBannerBody:
      "አሁን አደጋ ላይ ከሆኑ ምንም ሳያብራሩ በቀጥታ ከታመኑ የድጋፍ መስመሮች ጋር መገናኘት ይችላሉ።",
    navHome: "መግቢያ",
    navAssistant: "ፀሐይ AI",
    navDirectory: "የድጋፍ አገልግሎቶች",
    navPlanner: "የደህንነት ዕቅድ",
    navReport: "ሚስጥራዊ የድጋፍ ጥያቄ",
    navNeighborReport: "የጎረቤት ደህንነቱ የተጠበቀ ሪፖርት",
    navLearn: "ትምህርት እና መብቶች",
    navPrivacy: "ግላዊነት እና ገደቦች",
    navStaff: "የባለሙያዎች መግቢያ",
    lowBandwidthLabel: "ዝቅተኛ ኢንተርኔት",
    camouflageLabel: "ስውር ስም",
    pinLockLabel: "የክፍለ ጊዜ ፒን",
    speakLabel: "ያዳምጡ",
    stopSpeakLabel: "ድምፅ አቁም",
    heroHeading: "በራስዎ ምርጫ የሚመራ ሚስጥራዊ እና አስተማማኝ ድጋፍ።",
    heroSubheading:
      "ያለ ምዝገባ በስም አልባነት ይጠቀሙ። አማራጮችዎን ይረዱ፣ የዲጂታል ደህንነትዎን ይጠብቁ፣ የድጋፍ መስመሮችን ያግኙ፣ ወይም ሲፈልጉ ብቻ ከሰው ባለሙያ ጋር ይገናኙ።",
    ctaAssistant: "ከፀሐይ AI ጋር ይነጋገሩ",
    ctaDirectory: "የድጋፍ አገልግሎቶችን ያግኙ",
    ctaSafetyPlan: "የደህንነት ዕቅድ ይክፈቱ",
    silenceBreakerTitle: "ዝምታን መስበር · ዕለታዊ ማበረታቻ",
    silenceBreakerSubtitle:
      "58% የሚሆኑ ተጎጂዎች ለማንም አይናገሩም። ያለ ፍርድ ድጋፍ ማግኘት ይገባዎታል — ዝግጁ ሲሆኑ።",
    nextQuote: "ሌላ ማበረታቻ",
    privacyGuaranteeNote:
      "ዜሮ-ዱካ ንድፍ፡ የውይይት ታሪክ በነባሪ አይቀመጥም። ራስ-ሰር GPS የለም። የማሳወቂያ ቅድመ-እይታ የለም።",
  },
  om: {
    langName: "Afaan Oromoo",
    translationBadge: "Hiika qophii — tajaajila uummataaf osoo hin dhiyaatin ogeeyyii afaaniin mirkanaa'uu qaba",
    brandTitle: "Tsehay V2",
    disguisedBrandTitle: "Haala Qilleensaa fi Yaadannoo",
    tagline: "Nageenya Kee. Sagalee Kee. Filannoo Kee.",
    quickExit: "Ariitiin Bahi",
    quickExitHint: "Odeeffannoo yeroo haqee fuula haala qilleensaa bana",
    emergencyHelpBtn: "Gargaarsa Ariifachiisaa",
    urgentBannerTitle: "Gargaarsa Ariifachiisaa Barbaaddaa?",
    urgentBannerBody:
      "Yeroo ammaa balaa keessa yoo jiraatte, waan tokko osoo hin ibsin kallattiin bilbili.",
    navHome: "Seensa",
    navAssistant: "Tsehay AI",
    navDirectory: "Tajaajila Deeggarsaa",
    navPlanner: "Karoora Nageenyaa",
    navReport: "Gaaffii Deeggarsa Iccitii",
    navNeighborReport: "Gabaasa Nageenya Ollaa",
    navLearn: "Barumsaa fi Mirga",
    navPrivacy: "Iccitii fi Daangaa",
    navStaff: "Seensa Hojjettootaa",
    lowBandwidthLabel: "Interneetii Xiqqaa",
    camouflageLabel: "Maqaa Dhokataa",
    pinLockLabel: "PIN Yeroo",
    speakLabel: "Dhaggeeffadhu",
    stopSpeakLabel: "Sagalee Dhaabi",
    heroHeading: "Deeggarsa iccitii fi nageenya qabu — filannoo keetiin.",
    heroSubheading:
      "Galmaa'uun osoo hin barbaachisin maqaa dhoksaan fayyadami. Filannoo kee bari, nageenya dijitaalaa eeggadhu, ykn yeroo feete ogeessa namaa qunnami.",
    ctaAssistant: "Tsehay AI waliin dubbadhu",
    ctaDirectory: "Tajaajila Deeggarsaa Barbaadi",
    ctaSafetyPlan: "Karoora Nageenyaa Bani",
    silenceBreakerTitle: "Callisa Cabsuu · Jajjabina Guyyaa",
    silenceBreakerSubtitle:
      "Dubartoota miidhaan irra gahe keessaa %58 eenyuttis hin himan. Qophii yoo taatu deeggarsa bilisa argachuun mirga keeti.",
    nextQuote: "Jajjabina biraa",
    privacyGuaranteeNote:
      "Iccitii guutuu: Seenaan haasaa hin kuufamu. GPS ofumaan hin fudhatamu.",
  },
  ti: {
    langName: "ትግርኛ (Tigrinya)",
    translationBadge: "ረቂቕ ትርጉም — ቅድሚ ህዝባዊ ምዝርጋሕ ብተዛረብቲ ኣፍ መፍትሒ ቋንቋ ክረጋገጽ ኣለዎ",
    brandTitle: "ጸሓይ V2",
    disguisedBrandTitle: "ኩነታት ኣየርን መዘኻኸርን",
    tagline: "ድሕንነትኪ። ድምጽኺ። ምርጫኺ።",
    quickExit: "ቅልጡፍ መውጽኢ",
    quickExitHint: "ግዜያዊ ሓበሬታ የጽርን ናብ ንቡር ገጽ ኩነታት ኣየር የሰጋግርን",
    emergencyHelpBtn: "ህጹጽ ሓገዝ",
    urgentBannerTitle: "ህጹጽ ሓገዝ የድልየኪ ድዩ?",
    urgentBannerBody:
      "ሕጂ ኣብ ሓደጋ እንተሃሊኺ፡ ምንም ከይገለጽኪ ብቐጥታ ምስ እሙናት መስመራት ሓገዝ ክትራኸቢ ትኽእሊ።",
    navHome: "መእተዊ",
    navAssistant: "ጸሓይ AI",
    navDirectory: "ማውጫ ደገፍ",
    navPlanner: "መደብ ድሕንነት",
    navReport: "ምስጢራዊ ሕቶ ደገፍ",
    navNeighborReport: "ውሑስ ጸብጻብ ጎረቤት",
    navLearn: "ትምህርትን መሰላትን",
    navPrivacy: "ምስጢራውነትን ገደባትን",
    navStaff: "መእተዊ ሰራሕተኛታት",
    lowBandwidthLabel: "ትሑት ኢንተርኔት",
    camouflageLabel: "ስውር ስም",
    pinLockLabel: "PIN ግዜ",
    speakLabel: "ስምዒ",
    stopSpeakLabel: "ድምጺ ኣቋርጺ",
    heroHeading: "ብምርጫኺ ዝምራሕ ምስጢራውን ውሑስን ደገፍ።",
    heroSubheading:
      "ብዘይ ምዝገባ ብስውር ተጠቐሚ። ኣማራጺታትኪ ተረድኢ፡ ዲጂታላዊ ድሕንነትኪ ሓልዊ፡ ወይ ምስ ሰብ ሞያ ባዕልኺ ክትራኸቢ ምረጺ።",
    ctaAssistant: "ምስ ጸሓይ AI ተዘራረቢ",
    ctaDirectory: "ኣገልግሎታት ደገፍ ድለዪ",
    ctaSafetyPlan: "መደብ ድሕንነት ክፈቲ",
    silenceBreakerTitle: "ስቕታ ምስባር · መዓልታዊ ምትብባዕ",
    silenceBreakerSubtitle:
      "58% ግዳያት ንዝኾነ ሰብ ኣይነግሩን። ብዘይ ፍርዲ ደገፍ ክትረኽቢ ይግብኣኪ — ድልውቲ ምስ ኮንኪ።",
    nextQuote: "ካልእ ምትብባዕ",
    privacyGuaranteeNote:
      "ዜሮ-ኣሰር ንድፊ፡ ታሪኽ ዝርርብ ብነባሪ ኣይዕቀብን። ርእሰ-ምምሕዳር GPS የለን።",
  },
};

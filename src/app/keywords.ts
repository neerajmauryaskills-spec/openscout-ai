// Speech services can return Devanagari, Roman Hindi or both in a single result.
const words: Record<string, string> = {
  पायथन: "python",
  पाइथन: "python",
  पाइथॉन: "python",
  पायथॉन: "python",
  पाइथोन: "python",
  हिंदी: "hindi",
  पीडीएफ: "pdf",
  पीडीऍफ़: "pdf",
  चैट: "chat",
  बॉट: "bot",
  बोट: "bot",
  चैटबॉट: "chatbot",
  चैटबोट: "chatbot",
  चैटजीपीटी: "chatgpt",
  चैटजिपिटी: "chatgpt",
  ऑफलाइन: "offline",
  ऑफ़लाइन: "offline",
  लोकल: "local",
  लोकली: "local",
  लैपटॉप: "local",
  एआई: "ai",
  एजेंट: "agent",
  एजेंट्स: "agents",
  कोडिंग: "coding",
  डैशबोर्ड: "dashboard",
  डैशबोर्ड्स: "dashboard",
  रिएक्ट: "react",
  रीएक्ट: "react",
  जावास्क्रिप्ट: "javascript",
  जावा: "java",
  टाइपस्क्रिप्ट: "typescript",
  वेब: "web",
  वेबसाइट: "website",
  एप्लीकेशन: "app",
  ऐप: "app",
  ऐप्स: "apps",
  एप: "app",
  एंड्रॉयड: "android",
  एंड्रॉइड: "android",
  मोबाइल: "mobile",
  डेटा: "data",
  एनालिसिस: "analysis",
  साइबर: "cyber",
  सिक्योरिटी: "security",
  सुरक्षा: "security",
  नेटवर्क: "network",
  मशीन: "machine",
  लर्निंग: "learning",
  ऑटोमेशन: "automation",
  आटोमेशन: "automation",
  टूल: "tool",
  टूल्स: "tools",
  कोड: "code",
  डॉकर: "docker",
  इमेज: "image",
  फोटो: "photo",
  वीडियो: "video",
  एडिटर: "editor",
  ट्रैकर: "tracker",
  मैनेजमेंट: "management",
  इन्वेंटरी: "inventory",
  क्लाउड: "cloud",
  फ्री: "free",
  मुफ्त: "free",
  मुफ़्त: "free",
  विकल्प: "alternative",
  कर्सर: "cursor",
  क्लॉड: "claude",
  कोडेक्स: "codex",
  चैटिंग: "chat",
  स्टोर: "store",
  ईकॉमर्स: "ecommerce",
  एक्सेल: "excel",
  शॉपिंग: "shopping",
  बिलिंग: "billing",
  मौसम: "weather",
  खर्च: "expense",
  खर्चा: "expense",
  दुकान: "shop",
  पोर्टफोलियो: "portfolio",
  ब्लॉग: "blog",
  स्कूल: "school",
  कॉलेज: "college",
  रिज्यूमे: "resume",
  आवाज: "voice",
  आवाज़: "voice",
  नोट्स: "notes",
  आधारित: "based",
};
const filler = new Set(
  "in of is are have would like some get bna bnao dikhaiye dijiye boliye aap hame hamko mujhe muje mere meri mera ek koi kuch aisa aisi jaisa jaisi jaise banana bana banao banani banane bnana chahiye chaiye chahie karna karo kare karu karke chal chale chalta chalne wala wali wale hai hain ho jo aur ka ke ki ko ko liye mein mai me main par se pe aur do dikhao batao dhundo khojo github repository repositories project projects open source please find show suggest need want build make create give i a an to that the for on with using works runs can it my free locally".split(
    " ",
  ),
);
export function keywords(raw: string) {
  const input = raw
    .toLowerCase()
    .replace(/पी\s*डी\s*एफ[़]?/g, "pdf")
    .replace(/ए\s*आई/g, "ai")
    .replace(/चैट\s*जी\s*पी\s*टी/g, "chatgpt")
    .replace(/जी\s*पी\s*टी/g, "gpt")
    .replace(/चैट\s*जीपीटी/g, "chatgpt")
    .replace(/चैट\s*ब[ॉो]ट/g, "chatbot")
    .replace(/गिट\s*हब/g, "github")
    .replace(/\bchat\s+gpt\b/g, "chatgpt")
    .replace(/\bchat\s*(?:board|boat|bought)\b/g, "chatbot")
    .replace(/पी\s*डी\s*ऐफ/g, "pdf")
    .replace(/\bp\s+d\s+f\b/g, "pdf")
    .replace(/\ba i\b/g, "ai")
    .replace(/\blocally\b/g, "local");
  const tokens = (input.match(/[\p{L}\p{N}\p{M}+#.-]+/gu) || [])
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ""))
    .filter(Boolean)
    .map((t) => (Object.hasOwn(words, t) ? words[t] : t))
    .filter((t) => !/[\u0900-\u097F]/u.test(t) && !filler.has(t));
  const out = [...new Set(tokens)]
    .join(" ")
    .replace(/chatgpt/g, "chatbot")
    .replace(/chat bot/g, "chatbot")
    .replace(/\bchatbot local\b/g, "local chatbot")
    .trim();
  return out || raw.toLowerCase();
}

import { APP_NAME, MEDICAL_DISCLAIMER } from "../config/brand.js";

export const SLOTS = [
  { key: "waking", label: "On waking, empty stomach", short: "Waking", h: 6.5 },
  { key: "with_bf", label: "Breakfast", short: "Breakfast", h: 8.5 },
  { key: "lunch", label: "Lunch", short: "Lunch", h: 13 },
  { key: "dinner", label: "Dinner", short: "Dinner", h: 20 },
  { key: "bedtime", label: "Bedtime", short: "Bedtime", h: 22.5 },
];
const ALL_SLOT_LOOKUP = [
  ...SLOTS,
  { key: "before_bf", label: "Before breakfast", short: "Before bf", h: 7.5 },
  { key: "evening", label: "Evening", short: "Evening", h: 17 },
];
export const SLOT_BY_KEY = Object.fromEntries(ALL_SLOT_LOOKUP.map((s) => [s.key, s]));

export const FREQS = [
  { key: "", label: "Not sure", n: null, abbr: "" },
  { key: "od", label: "OD — once a day", n: 1, abbr: "OD" },
  { key: "bd", label: "BD — twice a day", n: 2, abbr: "BD" },
  { key: "tds", label: "TDS — three times a day", n: 3, abbr: "TDS" },
  { key: "qid", label: "QID — four times a day", n: 4, abbr: "QID" },
  { key: "hs", label: "HS — at bedtime", n: 1, abbr: "HS" },
  { key: "sos", label: "SOS — only if needed", n: 0, abbr: "SOS" },
  { key: "weekly", label: "Once a week", n: 1, abbr: "weekly" },
];
export const FREQ_BY_KEY = Object.fromEntries(FREQS.map((f) => [f.key, f]));

export const SINCE_OPTIONS = [
  { key: "lt2w", label: "Less than 2 weeks", r: [0, 14] },
  { key: "2_4w", label: "2 to 4 weeks", r: [14, 30] },
  { key: "1_3m", label: "1 to 3 months", r: [30, 90] },
  { key: "3_6m", label: "3 to 6 months", r: [90, 180] },
  { key: "6_12m", label: "6 to 12 months", r: [180, 365] },
  { key: "1_3y", label: "1 to 3 years", r: [365, 1095] },
  { key: "gt3y", label: "More than 3 years", r: [1095, 3650] },
  { key: "exact", label: "I know the exact date", r: null },
];
export const SINCE_BY_KEY = Object.fromEntries(SINCE_OPTIONS.map((o) => [o.key, o]));

export const SEX_OPTIONS = [
  { key: "F", label: "Female" },
  { key: "M", label: "Male" },
  { key: "O", label: "Other / prefer not to say" },
];

export const CONDITIONS = [
  { key: "dm", label: "Diabetes", aliases: ["sugar", "glucose", "t2dm", "insulin"] },
  { key: "htn", label: "High BP", aliases: ["hypertension", "blood pressure", "bp"] },
  { key: "thyroid", label: "Thyroid", aliases: ["hypothyroid", "hyperthyroid", "tsh"] },
  { key: "ckd", label: "Kidney disease", aliases: ["ckd", "renal", "creatinine"] },
  { key: "hf", label: "Heart failure", aliases: ["heart", "cardiac", "chf"] },
  { key: "asthma_copd", label: "Asthma / COPD", aliases: ["breathing", "inhaler", "lung"] },
  { key: "cad", label: "Heart / CAD", aliases: ["coronary", "angina", "stent", "bypass"] },
  { key: "liver", label: "Liver disease", aliases: ["hepatic", "fatty liver", "cirrhosis"] },
  { key: "ulcer", label: "Past stomach ulcer", aliases: ["gi bleed", "peptic", "gastritis", "acidity"] },
  { key: "epilepsy", label: "Epilepsy / seizures", aliases: ["fits", "seizure"] },
  { key: "arthritis", label: "Arthritis", aliases: ["joint pain", "osteoarthritis", "rheumatoid"] },
];

export function searchConditions(query, limit = 6) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return CONDITIONS.slice(0, limit);
  return CONDITIONS.filter(
    (c) =>
      c.label.toLowerCase().includes(q) ||
      c.key.includes(q) ||
      (c.aliases || []).some((a) => a.includes(q))
  ).slice(0, limit);
}

export const SYMPTOM_OPTIONS = [
  { key: "heartburn", label: "Heartburn, acidity or gastritis" },
  { key: "ankle_swell", label: "Swelling of feet or ankles" },
  { key: "dizziness", label: "Dizziness" },
  { key: "drowsiness", label: "Drowsiness" },
  { key: "constipation", label: "Constipation" },
  { key: "other", label: "Other" },
];
export const SYMPTOM_LABEL = Object.fromEntries(SYMPTOM_OPTIONS.map((s) => [s.key, s.label]));

const KEEP_WHOLE_SALTS = new Set([
  "calcium carbonate", "calcium acetate", "calcium gluconate", "calcium citrate",
  "potassium chloride", "potassium citrate", "sodium chloride", "sodium bicarbonate",
  "sodium citrate", "magnesium sulphate", "magnesium sulfate", "magnesium hydroxide",
  "aluminium hydroxide", "ferrous sulphate", "ferrous sulfate", "ferrous fumarate",
  "ferrous ascorbate", "zinc sulphate", "zinc sulfate", "zinc acetate",
]);

const STRIP_SALT_SUFFIXES = new Set([
  "hydrochloride", "dihydrochloride", "hcl", "hydrobromide", "sodium", "potassium",
  "calcium", "magnesium", "besylate", "besilate", "maleate", "tartrate", "succinate",
  "mesylate", "mesilate", "phosphate", "sulphate", "sulfate", "acetate", "citrate",
  "fumarate", "oxalate", "erbumine", "decanoate", "diethylamine", "dihydrate",
  "monohydrate", "trihydrate", "hemihydrate", "sesquihydrate", "anhydrous",
  "axetil", "proxetil", "medoxomil",
]);

const SALT_SYNONYMS = {
  thyroxine: "levothyroxine",
  "l-thyroxine": "levothyroxine",
  acetaminophen: "paracetamol",
  frusemide: "furosemide",
  glyburide: "glibenclamide",
  amoxycillin: "amoxicillin",
  amoxicilin: "amoxicillin",
  adrenaline: "epinephrine",
  noradrenaline: "norepinephrine",
  albuterol: "salbutamol",
  rifampin: "rifampicin",
  lignocaine: "lidocaine",
  meperidine: "pethidine",
  "acetylsalicylic acid": "aspirin",
  "acetyl salicylic acid": "aspirin",
  phenobarbitone: "phenobarbital",
  chlorphenamine: "chlorpheniramine",
  sulphamethoxazole: "sulfamethoxazole",
  sulphasalazine: "sulfasalazine",
  oestradiol: "estradiol",
  "ethinyl estradiol": "ethinylestradiol",
  "ethinyl oestradiol": "ethinylestradiol",
};

export function normalizeSalt(raw) {
  let s = String(raw || "").toLowerCase().trim().replace(/\s+/g, " ");
  if (!s) return "";
  if (SALT_SYNONYMS[s]) return SALT_SYNONYMS[s];
  if (!KEEP_WHOLE_SALTS.has(s)) {
    const words = s.split(" ");
    while (words.length > 1 && STRIP_SALT_SUFFIXES.has(words[words.length - 1])) {
      words.pop();
    }
    s = words.join(" ");
  }
  return SALT_SYNONYMS[s] || s;
}

export function normalizeSaltList(salts) {
  const out = [];
  const seen = new Set();
  (salts || []).forEach((raw) => {
    const s = normalizeSalt(raw);
    if (s && !seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
  });
  return out;
}

const CLASS_SETS = {
  NSAID: ["aceclofenac", "diclofenac", "etoricoxib", "flurbiprofen", "ibuprofen", "indomethacin", "ketoprofen", "dexketoprofen", "ketorolac", "mefenamic acid", "meloxicam", "naproxen", "nimesulide", "piroxicam", "celecoxib", "nabumetone", "lornoxicam"],
  PPI: ["dexlansoprazole", "esomeprazole", "lansoprazole", "omeprazole", "pantoprazole", "rabeprazole"],
  ARB: ["losartan", "telmisartan", "valsartan", "olmesartan", "irbesartan", "candesartan", "azilsartan"],
  "ACE-inhibitor": ["enalapril", "lisinopril", "ramipril", "captopril", "perindopril"],
  statin: ["atorvastatin", "rosuvastatin", "simvastatin", "pravastatin", "pitavastatin", "fluvastatin", "lovastatin"],
  TCA: ["amitriptyline", "nortriptyline", "imipramine", "clomipramine", "doxepin"],
  gabapentinoid: ["pregabalin", "gabapentin"],
  sedative: ["alprazolam", "clonazepam", "diazepam", "lorazepam", "nitrazepam", "chlordiazepoxide", "clobazam", "oxazepam", "zolpidem"],
  sulfonylurea: ["glibenclamide", "glimepiride", "glipizide", "gliclazide"],
  corticosteroid: ["prednisolone", "prednisone", "methylprednisolone", "dexamethasone", "hydrocortisone", "deflazacort", "betamethasone"],
  decongestant: ["pseudoephedrine", "phenylephrine"],
  tetracycline: ["doxycycline", "tetracycline", "minocycline", "lymecycline", "oxytetracycline"],
  "non-selective beta-blocker": ["propranolol", "nadolol", "timolol"],
  valproate: ["valproic acid", "sodium valproate", "divalproex", "divalproex sodium", "valproate"],
  "antihistamine-1st-gen": ["chlorpheniramine", "chlorpheniramine maleate", "promethazine", "hydroxyzine", "diphenhydramine", "cyproheptadine", "pheniramine", "triprolidine", "dimenhydrinate"],
  "dopamine-blocker": ["metoclopramide", "prochlorperazine", "haloperidol", "chlorpromazine", "risperidone", "trifluoperazine"],
  "loop diuretic": ["furosemide", "torsemide", "bumetanide"],
};

function classesOf(salt) {
  const out = [];
  for (const c in CLASS_SETS) {
    if (CLASS_SETS[c].includes(salt)) out.push(c);
  }
  return out;
}

function matchKey(salt, key) {
  if (key.startsWith("class:")) return classesOf(salt).includes(key.slice(6));
  return salt === key;
}

const DUP_CLASSES = ["NSAID", "PPI", "statin"];

const LOCAL_INTERACTIONS = [
  { id: "lt4-calcium", a: "levothyroxine", b: "calcium carbonate", sev: "moderate", gap: 4, title: "Levothyroxine and calcium", what: "Calcium can bind levothyroxine in the gut and reduce how much is absorbed.", do: "Keep the two doses about 4 hours apart." },
  { id: "lt4-iron", a: "levothyroxine", b: "class:iron", sev: "moderate", gap: 4, title: "Levothyroxine and iron", what: "Iron can bind levothyroxine in the gut and reduce how much is absorbed.", do: "Keep the two doses about 4 hours apart." },
  { id: "lt4-ppi", a: "levothyroxine", b: "class:PPI", sev: "moderate", sameSlotNote: "Both are entered at the same time of day, which makes this worse.", title: "Levothyroxine and an acid-reducing drug (PPI)", what: "Acid-reducing drugs can lower levothyroxine absorption, and taking them together is worse than spacing them.", do: "Levothyroxine first on waking with water, and the PPI later, about 30 to 60 minutes before a meal." },
  { id: "nsaid-aspirin", a: "class:NSAID", b: "aspirin", sev: "moderate", title: "An NSAID with aspirin", what: "Some NSAIDs can interfere with the heart-protective effect of low-dose aspirin, and together they raise the risk of stomach bleeding.", do: "Ask the prescriber whether both are needed, and how they should be timed." },
  { id: "nsaid-arb", a: "class:NSAID", b: "class:ARB", sev: "moderate", title: "An NSAID with an ARB (blood-pressure drug)", what: "NSAIDs can weaken the blood-pressure effect of ARBs and add strain on the kidneys.", do: "Keep the NSAID course as short as possible, and monitor blood pressure and kidney function." },
  { id: "tca-gabapentinoid", a: "class:TCA", b: "class:gabapentinoid", sev: "minor", title: "A tricyclic antidepressant with pregabalin or gabapentin", what: "Both can cause drowsiness and dizziness, and the effect adds up.", do: "Watch for excess sedation, especially in older patients and at bedtime doses." },
  { id: "mtx-nsaid", a: "methotrexate", b: "class:NSAID", sev: "moderate", title: "Methotrexate with an NSAID", what: "NSAIDs can reduce the kidneys' clearance of methotrexate and raise its toxicity.", do: "If both are needed, watch blood counts and kidney function, and keep the NSAID course short." },
  { id: "mtx-trimethoprim", a: "methotrexate", b: "trimethoprim", sev: "major", title: "Methotrexate with trimethoprim (including co-trimoxazole)", what: "Both block folate, and together they can cause severe bone-marrow suppression.", do: "This combination is usually avoided. Ask the prescriber about an alternative antibiotic." },
  { id: "mtx-ppi", a: "methotrexate", b: "class:PPI", sev: "minor", title: "Methotrexate with an acid-reducing drug (PPI)", what: "PPIs can slow the clearance of methotrexate, mainly at high doses.", do: "Low-dose weekly methotrexate is less affected. Mention it if blood counts or liver tests change." },
  { id: "levodopa-iron", a: "levodopa", b: "class:iron", sev: "moderate", gap: 2, title: "Levodopa and iron", what: "Iron can bind levodopa in the gut and reduce how much is absorbed.", do: "Keep the two at least 2 hours apart." },
  { id: "levodopa-blocker", a: "levodopa", b: "class:dopamine-blocker", sev: "major", title: "Levodopa with a dopamine-blocking medicine", what: "Medicines such as metoclopramide and haloperidol block dopamine and can make Parkinson's symptoms worse.", do: "Ask the prescriber about an alternative; domperidone is generally preferred for nausea in Parkinson's disease." },
];

const LOCAL_TIMING = [
  { id: "lt4-food", key: "levothyroxine", bad: ["with_bf", "lunch", "dinner"], sev: "moderate", title: "Levothyroxine taken with a meal", what: "Food can reduce how much levothyroxine is absorbed.", do: "It is usually taken on an empty stomach, about 30 to 60 minutes before breakfast." },
  { id: "ppi-meal", key: "class:PPI", bad: ["with_bf", "lunch", "dinner", "bedtime"], sev: "minor", title: "Acid-reducing drug (PPI) not before a meal", what: "PPIs work best when taken before a meal.", do: "Usually about 30 to 60 minutes before breakfast." },
];

export const LOCAL_FOOD_TAGS = {
  levothyroxine: ["tea_coffee", "dairy"],
  iron: ["tea_coffee"],
  "ferrous ascorbate": ["tea_coffee"],
  "ferrous sulphate": ["tea_coffee"],
  warfarin: ["leafy_greens"],
  amitriptyline: ["alcohol"],
  metformin: ["alcohol"],
  methotrexate: ["alcohol"],
  atorvastatin: ["grapefruit"],
  levodopa: ["high_protein"],
  glimepiride: ["skipping_meals"],
  glibenclamide: ["skipping_meals"],
  gliclazide: ["skipping_meals"],
  glipizide: ["skipping_meals"],
};

export const FOOD_TAG_LABEL = {
  tea_coffee: "Drink tea, coffee or caffeine daily",
  dairy: "Take milk, curd or dairy daily",
  calcium: "Take calcium-rich foods or supplements",
  leafy_greens: "Eat leafy greens daily (spinach, saag)",
  alcohol: "Drink alcohol",
  grapefruit: "Have grapefruit or its juice",
  salt_substitute: "Use potassium-rich foods or salt substitutes",
  tyramine: "Eat aged cheese or fermented foods (tyramine)",
  "vitamin a": "Take vitamin A supplements",
  vitamin_a: "Take vitamin A supplements",
  high_protein: "Eat high-protein meals",
  smoking: "Smoke tobacco",
  skipping_meals: "Skip or delay meals",
};

const BACKEND_FOOD_TO_UI = {
  "vitamin k": "leafy_greens",
  potassium: "salt_substitute",
  caffeine: "tea_coffee",
  "vitamin a": "vitamin_a",
};

const UI_FOOD_TO_BACKEND = {
  leafy_greens: ["leafy_greens", "vitamin k"],
  salt_substitute: ["salt_substitute", "potassium"],
  tea_coffee: ["tea_coffee", "caffeine"],
  vitamin_a: ["vitamin_a", "vitamin a"],
};

const FOOD_DISPLAY_LABEL = {
  "vitamin k": "vitamin K / leafy greens",
  leafy_greens: "leafy greens (vitamin K)",
  potassium: "potassium-rich foods / salt substitutes",
  salt_substitute: "potassium salt substitutes",
  caffeine: "caffeine (tea or coffee)",
  tea_coffee: "tea or coffee",
  calcium: "calcium",
  dairy: "dairy",
  alcohol: "alcohol",
  grapefruit: "grapefruit",
  tyramine: "tyramine-rich foods",
  "vitamin a": "vitamin A supplements",
  vitamin_a: "vitamin A supplements",
  high_protein: "high-protein meals",
  smoking: "tobacco smoking",
};

export function normalizeFoodTag(tag) {
  const t = String(tag || "").trim().toLowerCase();
  return BACKEND_FOOD_TO_UI[t] || t;
}

export function expandDietTagsForBackend(uiTags) {
  const out = new Set();
  (uiTags || []).forEach((t) => {
    (UI_FOOD_TO_BACKEND[t] || [t]).forEach((x) => out.add(x));
  });
  return Array.from(out);
}

const LOCAL_DIET_RULES = [
  { id: "lt4-tea", salt: "levothyroxine", tag: "tea_coffee", sev: "minor", title: "Levothyroxine and tea or coffee", what: "Coffee, and possibly tea, can reduce levothyroxine absorption when taken close together.", do: "Take levothyroxine with water and wait 30 to 60 minutes before tea or coffee." },
  { id: "lt4-dairy", salt: "levothyroxine", tag: "dairy", sev: "minor", title: "Levothyroxine and milk or curd", what: "Dairy contains calcium, which can reduce absorption if taken at the same time.", do: "Keep levothyroxine away from milk and curd for a few hours." },
  { id: "iron-tea", salt: "class:iron", tag: "tea_coffee", sev: "minor", title: "Iron and tea or coffee", what: "Tannins in tea and coffee reduce iron absorption.", do: "Keep tea and coffee an hour or two away from iron tablets." },
  { id: "warfarin-greens", salt: "warfarin", tag: "leafy_greens", sev: "moderate", title: "Warfarin and leafy greens", what: "Leafy greens are rich in vitamin K, which works against warfarin. The concern is a sudden change, not the greens themselves.", do: "Keep portions steady day to day, and tell the prescriber about big changes." },
  { id: "tca-alcohol", salt: "amitriptyline", tag: "alcohol", sev: "moderate", title: "Amitriptyline and alcohol", what: "Alcohol adds to drowsiness and can worsen side effects.", do: "Advise avoiding alcohol, or keeping it minimal." },
  { id: "metformin-alcohol", salt: "metformin", tag: "alcohol", sev: "moderate", title: "Metformin and alcohol", what: "Heavy drinking raises the risk of lactic acidosis with metformin.", do: "Advise limiting alcohol, and avoiding binge drinking." },
  { id: "mtx-alcohol", salt: "methotrexate", tag: "alcohol", sev: "moderate", title: "Methotrexate and alcohol", what: "Alcohol adds to the risk of liver damage with methotrexate.", do: "Advise avoiding alcohol, or keeping it minimal." },
  { id: "statin-grapefruit", salt: "atorvastatin", tag: "grapefruit", sev: "minor", title: "Atorvastatin and grapefruit", what: "Large amounts of grapefruit juice can raise atorvastatin levels.", do: "Advise keeping grapefruit intake small." },
  { id: "levodopa-protein", salt: "levodopa", tag: "high_protein", sev: "moderate", title: "Levodopa and high-protein meals", what: "Protein can compete with levodopa for absorption and reduce its effect.", do: "Taking levothyroxine/levodopa 30 to 60 minutes before meals often helps. Do not cut protein without advice." },
  { id: "su-skip-meals", salt: "class:sulfonylurea", tag: "skipping_meals", sev: "moderate", title: "Low blood sugar risk if meals are skipped", what: "Sulfonylurea diabetes medicines lower blood sugar even if a meal is delayed or skipped.", do: "Ask your doctor whether the dose should change on days when meals are irregular." },
];

const LOCAL_CASCADES = [
  { id: "nsaid-gi", trigger: "class:NSAID", symptom: "heartburn", added: "class:PPI", title: "Possible prescribing cascade: NSAID, then heartburn, then acid-reducer", what: "NSAIDs can irritate the stomach lining, so the new symptom may be a side effect of the pain drug rather than a new problem.", do: "Before adding an acid-reducer, ask whether the NSAID is still needed, or can be given at a lower dose or for a shorter time." },
  { id: "ccb-edema", trigger: "amlodipine", symptom: "ankle_swell", added: "class:loop diuretic", title: "Possible prescribing cascade: amlodipine, then ankle swelling, then diuretic", what: "Amlodipine commonly causes ankle swelling, which can be mistaken for a new problem and treated with a diuretic.", do: "Before adding a diuretic, ask whether the swelling started after amlodipine, and whether a different blood-pressure drug would suit." },
  { id: "mtx-gi", trigger: "methotrexate", symptom: "heartburn", added: "class:PPI", title: "Possible prescribing cascade: methotrexate, then stomach upset, then acid-reducer", what: "Methotrexate commonly causes stomach upset and nausea, so new heartburn may be a side effect rather than a new problem.", do: "Before adding an acid-reducer, ask whether the symptom started after methotrexate, and whether the dose or timing needs review." },
];

const FREQ_RULES = [
  { id: "mtx-weekly", salt: "methotrexate", ok: ["weekly"], sev: "major", title: "Methotrexate should be a once-a-week medicine", what: "Low-dose methotrexate is taken once a week, and taking it daily by mistake can be fatal.", do: "Check the prescription and confirm the weekly day with the prescriber or pharmacist." },
];

const CONDITION_RULES = [
  { id: "ckd-nsaid", cond: "ckd", salt: "class:NSAID", sev: "major", title: "An NSAID in chronic kidney disease", what: "NSAIDs can reduce blood flow to the kidneys and worsen kidney function.", do: "Ask about an alternative pain treatment, and check kidney function if unavoidable." },
  { id: "ckd-metformin", cond: "ckd", salt: "metformin", sev: "moderate", title: "Metformin in chronic kidney disease", what: "Metformin is cleared by the kidneys and needs a lower dose, or avoidance, when kidney function is reduced.", do: "Check the latest eGFR and confirm the dose is right for it." },
  { id: "hf-nsaid", cond: "hf", salt: "class:NSAID", sev: "moderate", title: "An NSAID in heart failure", what: "NSAIDs cause salt and water retention and can worsen heart failure.", do: "Avoid where possible, and ask about alternatives." },
  { id: "hf-pio", cond: "hf", salt: "pioglitazone", sev: "major", title: "Pioglitazone in heart failure", what: "Pioglitazone causes fluid retention and is contraindicated in established heart failure.", do: "Ask about a different diabetes medicine." },
  { id: "asthma-bb", cond: "asthma_copd", salt: "class:non-selective beta-blocker", sev: "major", title: "A non-selective beta-blocker in asthma or COPD", what: "These can trigger bronchospasm and are generally avoided in asthma.", do: "Ask about a heart-selective alternative, or a different class." },
  { id: "liver-mtx", cond: "liver", salt: "methotrexate", sev: "major", title: "Methotrexate in chronic liver disease", what: "Methotrexate can damage the liver and is usually avoided when the liver is already diseased.", do: "Ask whether it is still appropriate, and check liver tests." },
  { id: "dm-steroid", cond: "dm", salt: "class:corticosteroid", sev: "moderate", title: "A steroid in diabetes", what: "Steroids raise blood sugar and can make diabetes harder to control.", do: "Monitor blood sugar closely; diabetes medicines may need adjusting." },
  { id: "htn-nsaid", cond: "htn", salt: "class:NSAID", sev: "moderate", title: "An NSAID in hypertension", what: "NSAIDs can raise blood pressure and weaken blood-pressure medicines.", do: "Keep the NSAID course short, and monitor blood pressure." },
  { id: "ulcer-nsaid", cond: "ulcer", salt: "class:NSAID", sev: "major", title: "An NSAID after a peptic ulcer or GI bleed", what: "NSAIDs greatly raise the risk of a repeat ulcer or bleed.", do: "Ask about an alternative; if essential, stomach protection and close review are needed." },
  { id: "epilepsy-tramadol", cond: "epilepsy", salt: "tramadol", sev: "moderate", title: "Tramadol in epilepsy", what: "Tramadol can lower the seizure threshold.", do: "Ask about a different pain medicine." },
];

const PREG_RULES = [
  { id: "preg-arb", salt: "class:ARB", sev: "major", title: "An ARB in pregnancy", what: "Can harm the developing baby, particularly later in pregnancy.", do: "Ask for a pregnancy-safe alternative." },
  { id: "preg-ace", salt: "class:ACE-inhibitor", sev: "major", title: "An ACE inhibitor in pregnancy", what: "Can harm the developing baby, particularly later in pregnancy.", do: "Ask for a pregnancy-safe alternative." },
  { id: "preg-mtx", salt: "methotrexate", sev: "major", title: "Methotrexate in pregnancy", what: "Can cause miscarriage and birth defects.", do: "Needs urgent review by the prescriber." },
  { id: "preg-warfarin", salt: "warfarin", sev: "major", title: "Warfarin in pregnancy", what: "Can cause birth defects and bleeding in the baby, especially early on.", do: "Needs urgent review about an alternative blood thinner." },
  { id: "preg-valproate", salt: "class:valproate", sev: "major", title: "Valproate in pregnancy", what: "Carries a high risk of birth defects and developmental problems.", do: "Needs urgent specialist review. Do not stop an anti-seizure medicine without advice." },
  { id: "preg-nsaid", salt: "class:NSAID", sev: "moderate", title: "An NSAID in pregnancy", what: "Generally avoided, especially after about 30 weeks.", do: "Ask about an alternative such as paracetamol." },
  { id: "preg-lt4", salt: "levothyroxine", sev: "moderate", title: "Levothyroxine in pregnancy", what: "Needs usually rise early in pregnancy.", do: "Do not stop it. Ask the prescriber to check thyroid function and adjust the dose." },
];

const AGE_RULES = [
  { id: "age-antihist", min: 65, salt: "class:antihistamine-1st-gen", sev: "moderate", title: "A first-generation antihistamine at age 65 or over", what: "Can cause drowsiness, confusion and raise fall risk in older adults.", do: "Ask about a newer, less sedating antihistamine." },
  { id: "age-sedative", min: 65, salt: "class:sedative", sev: "moderate", title: "A sedative at age 65 or over", what: "Older adults are more sensitive; raises confusion and fall risk.", do: "Ask about the lowest dose, a time limit, or non-drug options." },
  { id: "age-tca", min: 65, salt: "class:TCA", sev: "moderate", title: "A tricyclic antidepressant at age 65 or over", what: "Can cause confusion, dry mouth, constipation and falls in older adults.", do: "Ask about a safer alternative or the lowest effective dose." },
  { id: "age-nsaid", min: 65, salt: "class:NSAID", sev: "moderate", title: "An NSAID at age 65 or over", what: "Higher risk of stomach bleeding, kidney injury and raised blood pressure.", do: "Keep the course as short as possible." },
];

const POLY_RULE = {
  min: 65,
  count: 5,
  sev: "minor",
  title: "Five or more medicines at age 65 or over",
  what: "The more medicines someone takes, the higher the risk of interactions, falls and side effects.",
  do: "Review with the prescriber whether each medicine is still needed.",
};

export const SEV_RANK = { major: 0, moderate: 1, minor: 2 };
export const SEV_LABEL = { major: "Major", moderate: "Moderate", minor: "Minor" };
export const SEV_HINT = { major: "Discuss soon", moderate: "Worth asking", minor: "Good to know" };

export function cap(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}

export function joinNames(a) {
  return a.length <= 1 ? a[0] || "" : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`;
}

function fmtHours(h) {
  const r = Math.round(h * 10) / 10;
  return `${r} hour${r === 1 ? "" : "s"}`;
}

function daysBetween(d1, d2) {
  return Math.round((new Date(d2) - new Date(d1)) / 86400000);
}

function rangeOf(since, date, todayISO) {
  if (!since) return null;
  if (since === "exact") {
    if (!date) return null;
    const d = Math.max(0, daysBetween(date, todayISO));
    return [d, d];
  }
  const o = SINCE_BY_KEY[since];
  return o && o.r ? o.r : null;
}

export function agoText(since, date) {
  if (since === "exact") return date || "";
  const o = SINCE_BY_KEY[since];
  return o ? `${o.label.toLowerCase()} ago` : "";
}

function fmtDate(s) {
  const d = new Date(s);
  return Number.isNaN(d.getTime())
    ? s
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function slotLabel(k) {
  return SLOT_BY_KEY[k] ? SLOT_BY_KEY[k].label.toLowerCase() : "";
}

function minGap(A, B) {
  if (!A.slots.length || !B.slots.length) return null;
  let best = Infinity;
  A.slots.forEach((a) =>
    B.slots.forEach((b) => {
      best = Math.min(best, Math.abs(SLOT_BY_KEY[a].h - SLOT_BY_KEY[b].h));
    })
  );
  return best;
}

function shareSlot(A, B) {
  return A.slots.some((s) => B.slots.includes(s));
}

function rowMatches(row, key) {
  return row.salts.some((s) => matchKey(s, key));
}

export function medDisplay(m) {
  return m.matched ? m.matched.name : (m.query || "").trim();
}

export function medSalts(m) {
  return m.matched ? normalizeSaltList(m.matched.salts) : [];
}

export function formatMatchedSalts(matched) {
  if (matched.strengths && matched.strengths.length) {
    return matched.strengths
      .map((s) => (s.val != null && s.unit ? `${s.salt} (${s.val} ${s.unit})` : s.salt))
      .join(", ");
  }
  return (matched.salts || []).join(", ");
}

export function needsManualMg(m) {
  if (!m.matched || !m.matched.strengths || m.matched.strengths.length !== 1) return false;
  const s = m.matched.strengths[0];
  const r = m.matched.route || "unknown";
  return s.val == null && (r === "oral" || r === "unknown");
}

export function relevantFoodTags(meds) {
  const tags = new Set();
  meds.forEach((m) => {
    if (!m.matched) return;
    (m.matched.food_tags || []).forEach((t) => tags.add(normalizeFoodTag(t)));
    if ((m.matched.lifestyle_tags || []).includes("smoking")) tags.add("smoking");
    medSalts(m).forEach((s) => {
      (LOCAL_FOOD_TAGS[s] || []).forEach((t) => tags.add(t));
    });
  });
  return Array.from(tags);
}

export function whichDrugsForTag(meds, tag) {
  return meds
    .filter(
      (m) =>
        m.matched &&
        ((m.matched.food_tags || []).some((t) => normalizeFoodTag(t) === tag) ||
          (tag === "smoking" && (m.matched.lifestyle_tags || []).includes("smoking")) ||
          medSalts(m).some((s) => (LOCAL_FOOD_TAGS[s] || []).includes(tag)))
    )
    .map((m) => medDisplay(m));
}

export function symDisplay(s) {
  if (s.cat === "other" && (s.customText || "").trim()) return s.customText.trim();
  return SYMPTOM_LABEL[s.cat] || "symptom";
}

export function runLocalRules(meds, dietAnswers, symptoms, symptomsOn, patient, todayISO) {
  const flags = [];
  const oks = [];
  const rows = meds
    .map((m) => ({ ...m, salts: normalizeSaltList(m.salts) }))
    .filter((m) => m.salts.length);

  const seen = {};
  rows.forEach((r) =>
    r.salts.forEach((s) => {
      seen[s] = seen[s] || [];
      if (!seen[s].includes(r)) seen[s].push(r);
    })
  );
  Object.keys(seen).forEach((s) => {
    if (seen[s].length >= 2) {
      const names = seen[s].map((r) => r.display);
      flags.push({
        sev: "major",
        kind: "Duplicate",
        source: "local",
        _salt: s,
        title: `${cap(s)} appears in more than one medicine`,
        what: `${s} is in ${joinNames(names)}. Taken together they may add up to more than the intended dose.`,
        do: "Ask the prescribers which one to keep, and confirm the total daily dose.",
        involves: names,
      });
    }
  });

  DUP_CLASSES.forEach((cls) => {
    const inCls = rows.filter((r) => rowMatches(r, `class:${cls}`));
    if (inCls.length < 2) return;
    const set = [];
    inCls.forEach((r) =>
      r.salts.forEach((s) => {
        if (matchKey(s, `class:${cls}`) && !set.includes(s)) set.push(s);
      })
    );
    if (set.length < 2) return;
    const names = inCls.map((r) => r.display);
    flags.push({
      sev: "moderate",
      kind: "Duplicate",
      source: "local",
      _classBrands: names.slice().sort().join("|"),
      title: `Two medicines from the same class (${cls})`,
      what: `${joinNames(names)} are both in the ${cls} class (${joinNames(set)}).`,
      do: "Ask the prescribers whether both are needed.",
      involves: names,
    });
  });

  for (let i = 0; i < rows.length; i += 1) {
    for (let j = i + 1; j < rows.length; j += 1) {
      LOCAL_INTERACTIONS.forEach((rule) => {
        const fwd = rowMatches(rows[i], rule.a) && rowMatches(rows[j], rule.b);
        const rev = rowMatches(rows[j], rule.a) && rowMatches(rows[i], rule.b);
        if (!fwd && !rev) return;
        const A = fwd ? rows[i] : rows[j];
        const B = fwd ? rows[j] : rows[i];
        let extra = "";
        if (rule.gap) {
          const g = minGap(A, B);
          if (g === null) extra = "Times of day are missing, so the spacing could not be checked.";
          else if (g >= rule.gap) {
            oks.push(`${A.display} and ${B.display} are entered about ${fmtHours(g)} apart, which meets the usual gap of about ${rule.gap} hours.`);
            return;
          } else extra = g === 0 ? "They are entered at the same time." : `They are entered only about ${fmtHours(g)} apart.`;
        }
        if (rule.sameSlotNote && shareSlot(A, B)) extra = rule.sameSlotNote;
        const pairKey = [A.display, B.display].sort().join("|");
        flags.push({
          sev: rule.sev,
          kind: "Interaction",
          source: "local",
          _pairKey: pairKey,
          _extra: extra,
          title: rule.title,
          what: `${rule.what} ${extra}`.trim(),
          do: rule.do,
          involves: [A.display, B.display],
        });
      });
    }
  }

  rows.forEach((r) =>
    LOCAL_TIMING.forEach((rule) => {
      if (!rowMatches(r, rule.key)) return;
      const bad = r.slots.filter((s) => rule.bad.includes(s));
      if (bad.length) {
        flags.push({
          sev: rule.sev,
          kind: "Timing",
          source: "local",
          title: rule.title,
          what: `${rule.what} ${r.display} is entered for: ${joinNames(bad.map(slotLabel))}.`,
          do: rule.do,
          involves: [r.display],
        });
      }
    })
  );

  LOCAL_DIET_RULES.forEach((rule) => {
    if (!dietAnswers[rule.tag]) return;
    const hit = rows.filter((r) => rowMatches(r, rule.salt));
    if (!hit.length) return;
    const hitNames = hit.map((r) => r.display);
    flags.push({
      sev: rule.sev,
      kind: "Diet",
      source: "local",
      _dietTag: rule.tag,
      title: rule.title,
      what: rule.what,
      do: rule.do,
      involves: hitNames,
    });
  });

  FREQ_RULES.forEach((rule) =>
    rows.forEach((r) => {
      if (!rowMatches(r, rule.salt)) return;
      if (rule.ok.includes(r.freq)) return;
      if (!r.freq) {
        flags.push({
          sev: "minor",
          kind: "Dose frequency",
          source: "local",
          title: `Confirm how often ${r.display} is taken`,
          what: `How often it is taken was not entered. ${rule.what}`,
          do: rule.do,
          involves: [r.display],
        });
      } else {
        flags.push({
          sev: rule.sev,
          kind: "Dose frequency",
          source: "local",
          title: rule.title,
          what: `${rule.what} It is entered as: ${FREQ_BY_KEY[r.freq].label.toLowerCase()}.`,
          do: rule.do,
          involves: [r.display],
        });
      }
    })
  );

  if (symptomsOn) {
    LOCAL_CASCADES.forEach((c) => {
      const trig = rows.filter((r) => rowMatches(r, c.trigger));
      const syms = symptoms.filter((s) => s.cat === c.symptom);
      if (!trig.length || !syms.length) return;
      const added = rows.filter((r) => rowMatches(r, c.added));
      trig.forEach((t) =>
        syms.forEach((s) => {
          const sr = rangeOf(s.since, s.sinceDate, todayISO);
          const tr = rangeOf(t.since, t.sinceDate, todayISO);
          let timing = "";
          let sev = "moderate";
          if (tr && sr) {
            if (sr[1] <= tr[0]) {
              timing =
                tr[0] === tr[1] && sr[0] === sr[1]
                  ? `The symptom began ${tr[0] - sr[0] === 0 ? "the same day as" : `${tr[0] - sr[0]} day${tr[0] - sr[0] === 1 ? "" : "s"} after`} ${t.display} was started.`
                  : `The symptom began after ${t.display} was started (times are approximate).`;
            } else if (sr[0] >= tr[1]) return;
            else {
              timing = "The order is uncertain because the times are approximate.";
              sev = "minor";
            }
          } else {
            timing = "Start times are missing, so the order of events could not be checked.";
            sev = "minor";
          }
          const addedText = added.length ? ` ${joinNames(added.map((a) => a.display))} is already on the list.` : "";
          flags.push({
            sev,
            kind: "Cascade",
            source: "local",
            title: c.title,
            what: `${c.what} ${timing}${addedText}`,
            do: c.do,
            involves: [t.display].concat(added.map((a) => a.display)),
          });
        })
      );
    });
  }

  const ageN = parseInt(patient.age, 10);
  const hasAge = !Number.isNaN(ageN) && ageN >= 0 && ageN <= 120;
  CONDITION_RULES.forEach((rule) => {
    if (!patient.conds[rule.cond]) return;
    const hit = rows.filter((r) => rowMatches(r, rule.salt));
    if (!hit.length) return;
    flags.push({ sev: rule.sev, kind: "Condition", source: "local", title: rule.title, what: rule.what, do: rule.do, involves: hit.map((r) => r.display) });
  });
  if (patient.pregnant) {
    PREG_RULES.forEach((rule) => {
      const hit = rows.filter((r) => rowMatches(r, rule.salt));
      if (!hit.length) return;
      flags.push({ sev: rule.sev, kind: "Pregnancy", source: "local", title: rule.title, what: rule.what, do: rule.do, involves: hit.map((r) => r.display) });
    });
  }
  const notices = [];
  if (hasAge) {
    AGE_RULES.forEach((rule) => {
      if (ageN < rule.min) return;
      const hit = rows.filter((r) => rowMatches(r, rule.salt));
      if (!hit.length) return;
      flags.push({ sev: rule.sev, kind: "Age", source: "local", title: rule.title, what: rule.what, do: rule.do, involves: hit.map((r) => r.display) });
    });
    if (ageN >= POLY_RULE.min && rows.length >= POLY_RULE.count) {
      flags.push({ sev: POLY_RULE.sev, kind: "Age", source: "local", title: POLY_RULE.title, what: POLY_RULE.what, do: POLY_RULE.do, involves: [] });
    }
    if (ageN < 18) notices.push("The built-in rules are written for adults. Children's doses are not checked.");
  }
  return { flags, oks, notices };
}

function cleanSnippet(raw, maxLen = 315) {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (s.length < maxLen || /[.!?]$/.test(s)) return s;
  const lastPeriod = s.lastIndexOf(". ");
  if (lastPeriod > 100) return s.slice(0, lastPeriod + 1);
  const lastSpace = s.lastIndexOf(" ");
  return (lastSpace > 40 ? s.slice(0, lastSpace) : s) + "…";
}

function brandNamesFrom(list) {
  const seen = new Set();
  const out = [];
  (list || []).forEach((x) => {
    const n = x && x.drug_name;
    if (n && !seen.has(n)) {
      seen.add(n);
      out.push(n);
    }
  });
  return out;
}

export function mergeResults(backendResult, localResult) {
  const flags = [];
  const sharedDupSalts = new Set();
  const sharedClassBrands = new Set();
  const sharedInteractionByPair = new Map();
  const sharedDietPairs = new Set();

  (backendResult.duplicates || []).forEach((d) => {
    const saltName = d.salt || d.name || "";
    if (saltName) sharedDupSalts.add(normalizeSalt(saltName));
    const brands = brandNamesFrom(d.found_in);
    flags.push({
      sev: "major",
      kind: "Duplicate",
      source: "shared",
      title: `${saltName ? cap(saltName) : "An ingredient"} appears in more than one medicine`,
      what: d.message || "The same salt appears more than once in this list.",
      do: "Ask the prescribers which one to keep.",
      involves: brands.length ? brands : d.drugs || [],
    });
  });

  (backendResult.class_duplicates || []).forEach((cd) => {
    const brands = brandNamesFrom(cd.found_in);
    if (brands.length >= 2) sharedClassBrands.add(brands.slice().sort().join("|"));
    flags.push({
      sev: cd.severity === "severe" ? "major" : "moderate",
      kind: "Class duplicate",
      source: "shared",
      title: `Same class: ${cd.drug_class || "Similar medicines"}`,
      what: cd.message || "More than one medicine belongs to the same therapeutic class.",
      do: "Confirm with the prescriber whether taking multiple medicines from the same class is intended.",
      involves: brands.length ? brands : cd.salts || [],
    });
  });

  (backendResult.drug_drug_interactions || []).forEach((x) => {
    const salts = x.drugs || [];
    let brands = [];
    if (x.brands_involved && typeof x.brands_involved === "object") {
      const flat = Object.values(x.brands_involved).reduce((acc, arr) => acc.concat(arr || []), []);
      brands = brandNamesFrom(flat);
    }
    const sevTier =
      x.severity_tier === "major" || x.severity_tier === "moderate" || x.severity_tier === "minor"
        ? x.severity_tier
        : x.severity === "severe"
          ? "major"
          : x.severity === "minor"
            ? "minor"
            : "moderate";
    const item = {
      sev: sevTier,
      kind: "Interaction",
      source: "shared",
      title: `Interaction: ${salts.join(" + ")}`,
      what: x.message || "A known interaction was found between these medicines.",
      do: x.action || "Discuss with the prescriber.",
      involves: brands.length ? brands : salts,
    };
    if (brands.length >= 2) {
      for (let i = 0; i < brands.length; i += 1) {
        for (let j = i + 1; j < brands.length; j += 1) {
          sharedInteractionByPair.set([brands[i], brands[j]].sort().join("|"), item);
        }
      }
    }
    flags.push(item);
  });

  (backendResult.drug_food_interactions || []).forEach((x) => {
    const brands = brandNamesFrom(x.brands_involved);
    const drugLabel = brands.length ? joinNames(brands) : x.salt || x.drug || "a medicine";
    const normFood = normalizeFoodTag(x.food);
    brands.forEach((b) => sharedDietPairs.add(`${normFood}::${b}`));
    const foodLabel = FOOD_DISPLAY_LABEL[x.food] || x.food || "a food";
    flags.push({
      sev: x.severity === "severe" ? "major" : "moderate",
      kind: "Diet",
      source: "shared",
      title: `Food interaction: ${drugLabel} and ${foodLabel}`,
      what: x.message || "A known food interaction was found.",
      do: "Discuss with the prescriber.",
      involves: brands.length ? brands : [x.salt || x.drug].filter(Boolean),
    });
  });

  (backendResult.dose_warnings || []).forEach((w) => {
    flags.push({
      sev: "major",
      kind: "Daily dose ceiling",
      source: "shared",
      title: `${cap(w.salt || "Ingredient")} daily dose above reference limit`,
      what: w.message || "Estimated total daily dose exceeds the reference adult limit.",
      do: "Confirm the tablet strength and how many times a day it is taken with the prescriber.",
      involves: w.brands_involved && w.brands_involved.length ? w.brands_involved : [w.salt].filter(Boolean),
    });
  });

  (backendResult.cdsco_warnings || []).forEach((c) => {
    flags.push({
      sev: c.severity === "severe" ? "major" : "moderate",
      kind: "CDSCO alert",
      source: "shared",
      title: `${c.brand_name || "Combination"} (${c.action || "restricted"} in India)`,
      what: c.message || "Listed under CDSCO Section 26A.",
      do: "Show this to the prescriber to review an approved alternative.",
      involves: [c.brand_name].filter(Boolean),
    });
  });

  (backendResult.lifestyle_warnings || []).forEach((l) => {
    const brands = brandNamesFrom(l.brands_involved);
    flags.push({
      sev: l.severity === "severe" ? "major" : l.severity === "minor" ? "minor" : "moderate",
      kind: "Lifestyle",
      source: "shared",
      title: l.title || `Lifestyle note: ${l.salt || ""}`,
      what: l.message || "Lifestyle precaution noted.",
      do: l.action || "Discuss with the prescriber.",
      involves: brands.length ? brands : [l.salt].filter(Boolean),
    });
  });

  const localTimingTitles = new Set(
    (localResult.flags || []).filter((f) => f.kind === "Timing").map((f) => f.title)
  );
  (backendResult.timing_warnings || []).forEach((t) => {
    if (localTimingTitles.has(t.title)) return;
    flags.push({
      sev: t.severity === "severe" ? "major" : t.severity === "minor" ? "minor" : "moderate",
      kind: "Timing",
      source: "shared",
      title: t.title || `Timing note: ${t.brand_name || t.salt || ""}`,
      what: t.message || "Check dose timing relative to meals.",
      do: t.action || "Confirm the best time of day with the prescriber.",
      involves: [t.brand_name || t.salt].filter(Boolean),
    });
  });

  (backendResult.pregnancy_lactation_notes || []).forEach((n) => {
    const brands = brandNamesFrom(n.brands_involved);
    const parts = [];
    if (n.pregnancy_note) parts.push(`FDA Pregnancy: ${cleanSnippet(n.pregnancy_note, 215)}`);
    if (n.lactation_note) parts.push(`NIH LactMed: ${cleanSnippet(n.lactation_note, 215)}`);
    flags.push({
      sev: n.pregnancy_flag === "avoid_or_review" || n.lactation_flag === "caution_or_avoid" ? "moderate" : "minor",
      kind: "Pregnancy / Lactation",
      source: "shared",
      title: `${cap(n.salt || "Medicine")} in pregnancy or breastfeeding`,
      what: parts.join(" | ") || "Review pregnancy and breastfeeding reference notes.",
      do: "Review pregnancy and breastfeeding compatibility with the prescriber.",
      involves: brands.length ? brands : [n.salt].filter(Boolean),
    });
  });

  (backendResult.geriatric_notes || []).forEach((g) => {
    const brands = brandNamesFrom(g.brands_involved);
    flags.push({
      sev: g.severity === "moderate" ? "moderate" : "minor",
      kind: "Age 65+ note",
      source: "shared",
      title: `${cap(g.salt || "Medicine")} — FDA age 65+ note`,
      what: cleanSnippet(g.geriatric_note, 315) || "Review FDA geriatric prescribing precaution.",
      do: "Ask the prescriber whether a lower dose or extra monitoring is appropriate at age 65+.",
      involves: brands.length ? brands : [g.salt].filter(Boolean),
    });
  });

  (backendResult.symptom_side_effect_hints || []).forEach((s) => {
    const brands = brandNamesFrom(s.brands_involved);
    flags.push({
      sev: "minor",
      kind: "Side-effect note",
      source: "shared",
      title: `${s.symptom || "Symptom"} — reported side effect of ${cap(s.salt || "medicine")}`,
      what: s.message || "This symptom appears among known side effects for this medicine. It does not confirm the cause.",
      do: "Mention this timing and symptom to your doctor; do not stop any medicine on your own.",
      involves: brands.length ? brands : [s.salt].filter(Boolean),
    });
  });

  const dedupedLocal = (localResult.flags || []).filter((lf) => {
    if (lf._salt && sharedDupSalts.has(lf._salt)) return false;
    if (lf._classBrands && sharedClassBrands.has(lf._classBrands)) return false;
    if (lf._dietTag && (lf.involves || []).length && lf.involves.every((b) => sharedDietPairs.has(`${lf._dietTag}::${b}`))) return false;
    if (lf._pairKey && sharedInteractionByPair.has(lf._pairKey)) {
      const sh = sharedInteractionByPair.get(lf._pairKey);
      if (lf._extra && !sh.what.includes(lf._extra)) sh.what = `${sh.what} ${lf._extra}`.trim();
      return false;
    }
    return true;
  });

  const all = flags.concat(dedupedLocal).sort((a, b) => SEV_RANK[a.sev] - SEV_RANK[b.sev]);
  return {
    flags: all,
    oks: localResult.oks,
    notices: localResult.notices,
    unknown_drugs: backendResult.unknown_drugs || [],
  };
}

export function timelineEvents(meds, symptoms, symptomsOn) {
  const today = new Date().toISOString().slice(0, 10);
  const ev = [];
  function add(sym, text, since, date) {
    const r = rangeOf(since, date, today);
    if (!r) return;
    ev.push({ mid: (r[0] + r[1]) / 2, sym, text, when: since === "exact" ? fmtDate(date) : agoText(since, date) });
  }
  meds.forEach((m) => {
    if ((m.query || "").trim()) add(false, `Started ${medDisplay(m)}${m.reason ? ` (${m.reason})` : ""}`, m.since, m.sinceDate);
  });
  if (symptomsOn) {
    symptoms.forEach((s) => add(true, `Symptom began: ${symDisplay(s).toLowerCase()}`, s.since, s.sinceDate));
  }
  ev.sort((a, b) => b.mid - a.mid);
  return ev;
}

export function buildSummaryText({ patient, meds, diet, symptomsOn, symptoms, results, backendFailed }) {
  const bits = [];
  bits.push((patient.label || "").trim() || "Anonymous case");
  const ageN = parseInt(patient.age, 10);
  if (!Number.isNaN(ageN) && ageN >= 0 && ageN <= 120) bits.push(`Age ${ageN}`);
  const sexObj = SEX_OPTIONS.find((x) => x.key === patient.sex);
  if (sexObj) bits.push(sexObj.label);
  if (patient.pregnant) bits.push("Pregnant / breastfeeding");
  const conds = CONDITIONS.filter((c) => patient.conds[c.key]).map((c) => c.label);
  const customConds = patient.customConds || [];
  const allConds = [...conds, ...customConds];
  if (allConds.length) bits.push(`Conditions: ${allConds.join(", ")}`);

  const lines = [
    `${APP_NAME} — Summary for Doctor`,
    `Patient: ${bits.join(" | ")}`,
    `Date: ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`,
    "",
    "Medicines:",
  ];

  const unchecked = meds.filter((m) => (m.query || "").trim() && !m.matched);
  const checkedCount = meds.filter((m) => m.matched).length;

  meds
    .filter((m) => (m.query || "").trim())
    .forEach((m) => {
      const info = [];
      const salts = m.matched ? formatMatchedSalts(m.matched) : "";
      if (salts) info.push(salts);
      else info.push("Not checked — not in database");
      const f = FREQ_BY_KEY[m.freq || ""];
      if (f && f.abbr) info.push(f.abbr);
      if (m.manualMg && Number(m.manualMg) > 0) info.push(`${m.manualMg} mg/dose`);
      if (m.slots && m.slots.length) info.push(`times: ${m.slots.map(slotLabel).join(", ")}`);
      if ((m.reason || "").trim()) info.push(`for ${m.reason.trim()}`);
      const ago = agoText(m.since, m.sinceDate);
      if (ago) info.push(`since ${ago.replace(/ ago$/, "")}`);
      lines.push(`- ${medDisplay(m)}${info.length ? ` (${info.join("; ")})` : ""}`);
    });

  const dietPicked = Object.keys(diet).filter((t) => diet[t]).map((t) => FOOD_TAG_LABEL[t] || t);
  if (dietPicked.length) lines.push(`Diet & habits: ${dietPicked.join(", ")}`);
  if (symptomsOn && symptoms.length) {
    lines.push(
      `New symptoms: ${symptoms
        .map((s) => {
          const a = agoText(s.since, s.sinceDate);
          return symDisplay(s) + (a ? ` (${a})` : "");
        })
        .join(", ")}`
    );
  }

  lines.push("");
  if (backendFailed) lines.push("Note: Shared drug database could not be reached; built-in checks only.");
  if (unchecked.length) {
    lines.push(
      `Not checked (not in database): ${unchecked.map((m) => medDisplay(m)).join(", ")}. Ask your doctor or pharmacist directly.`
    );
  }
  if (results && results.flags.length) {
    lines.push(`Items to double-check (${results.flags.length}):`);
    results.flags.forEach((f, i) => {
      lines.push(`${i + 1}. [${SEV_LABEL[f.sev]} / ${f.kind}] ${f.title}`);
      lines.push(`   Why: ${f.what}`);
      lines.push(`   Consider: ${f.do}`);
    });
  } else if (checkedCount === 0) {
    lines.push("None of these medicines could be checked automatically because none matched our database.");
  } else if (unchecked.length > 0) {
    lines.push(
      `Checked ${checkedCount} medicine(s); nothing was flagged among those checked. ${unchecked.length} unlisted medicine(s) were not checked. This does not mean the list is safe.`
    );
  } else {
    lines.push("Nothing was flagged in our database. This does not mean the list is safe.");
  }
  if (results.oks.length) {
    lines.push("");
    lines.push(`Spacing looks fine: ${results.oks.join(" ")}`);
  }
  const tl = timelineEvents(meds, symptoms, symptomsOn);
  if (tl.length) {
    lines.push("");
    lines.push("Timeline (oldest first, approximate):");
    tl.forEach((e) => lines.push(`- ${cap(e.when)}: ${e.text}`));
  }
  lines.push("");
  lines.push(MEDICAL_DISCLAIMER);
  return lines.join("\n");
}

export const QUICK_MED_PRESETS = [
  {
    key: "dolo-650",
    name: "Dolo 650",
    backendQuery: "Dolo 650 Tablet",
    salts: ["paracetamol"],
    freq: "sos",
    slots: [],
    reason: "Fever / pain",
    timingLabel: "As needed",
  },
  {
    key: "zerodol-p",
    name: "Zerodol-P",
    backendQuery: "Zerodol-P Tablet",
    salts: ["aceclofenac", "paracetamol"],
    freq: "bd",
    slots: ["with_bf", "dinner"],
    reason: "Joint pain",
    timingLabel: "After meals",
  },
  {
    key: "telma-40",
    name: "Telma-40",
    backendQuery: "Telma 40 Tablet",
    salts: ["telmisartan"],
    freq: "od",
    slots: ["waking"],
    reason: "High BP",
    timingLabel: "Morning",
  },
  {
    key: "glycomet-gp1",
    name: "Glycomet-GP1",
    backendQuery: "Glycomet-GP 1 Tablet PR",
    salts: ["glimepiride", "metformin"],
    freq: "od",
    slots: ["with_bf"],
    reason: "Diabetes",
    timingLabel: "Before breakfast",
  },
  {
    key: "ecosprin-75",
    name: "Ecosprin 75",
    backendQuery: "Ecosprin 75 Tablet",
    salts: ["aspirin"],
    freq: "od",
    slots: ["lunch"],
    reason: "Heart protection",
    timingLabel: "After lunch",
  },
];

export const STARTER_MED_CHIPS = QUICK_MED_PRESETS.slice(0, 4);

export function presetToMatched(preset) {
  return {
    id: null,
    name: preset.name,
    salts: preset.salts,
    route: "oral",
    strengths: [],
    food_tags: [],
    lifestyle_tags: [],
    _presetKey: preset.key,
  };
}

export function findQuickPreset(query) {
  const clean = String(query || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (clean.length < 2) return [];
  return QUICK_MED_PRESETS.filter((p) => {
    const keyClean = p.key.replace(/[^a-z0-9]/g, "");
    const nameClean = p.name.toLowerCase().replace(/[^a-z0-9]/g, "");
    return keyClean.includes(clean) || nameClean.includes(clean);
  });
}

export function detectQuickFlags(meds) {
  const localMeds = meds
    .filter((m) => m.matched)
    .map((m) => ({
      id: m.id,
      name: medDisplay(m),
      display: medDisplay(m),
      salts: medSalts(m),
      freq: m.freq || "",
      slots: m.slots || [],
      since: m.since || "",
      sinceDate: m.sinceDate || "",
    }));

  if (localMeds.length < 2) return [];

  const res = runLocalRules(localMeds, {}, [], false, { age: "", conds: {}, pregnant: false }, new Date().toISOString().slice(0, 10));
  const out = [];
  const seenKeys = new Set();

  res.flags.forEach((f) => {
    if (f.kind === "Duplicate" && f._salt) {
      const k = `dup:${f._salt}`;
      if (seenKeys.has(k)) return;
      seenKeys.add(k);
      const saltName = cap(f._salt);
      out.push({
        key: k,
        tone: "amber",
        title: `Possible overlap · ${saltName}`,
        body: `${joinNames(f.involves)} both contain ${saltName}. Worth checking with your doctor.`,
      });
    } else if (f.kind === "Duplicate" && f._classBrands) {
      const k = `cls:${f._classBrands}`;
      if (seenKeys.has(k)) return;
      seenKeys.add(k);
      out.push({
        key: k,
        tone: "amber",
        title: f.title,
        body: `${f.what} Worth checking with your doctor.`,
      });
    } else if (f.kind === "Interaction") {
      const k = `int:${f._pairKey || f.title}`;
      if (seenKeys.has(k)) return;
      seenKeys.add(k);
      out.push({
        key: k,
        tone: "slate",
        title: "Worth asking your doctor",
        body: `${joinNames(f.involves)}: ${f.what}`,
      });
    }
  });

  return out;
}

export const SAMPLES = [
  {
    id: "mom",
    label: "Mom — High BP, Diabetes & Joint pain (5 medicines)",
    patient: { label: "Mom", age: "67", sex: "F", pregnant: false, conds: { htn: true, dm: true, arthritis: true }, customConds: [] },
    diet: { skipping_meals: true },
    symptomsOn: false,
    symptoms: [],
    meds: QUICK_MED_PRESETS.map((p) => ({
      query: p.name,
      backendQuery: p.backendQuery,
      preset: p,
      reason: p.reason,
      freq: p.freq,
      slots: p.slots,
      since: "6_12m",
    })),
  },
  {
    id: "timing",
    label: "Thyroid + acidity timing clash",
    patient: { label: "Case 1", age: "66", sex: "F", pregnant: false, conds: { thyroid: true }, customConds: [] },
    diet: {},
    symptomsOn: false,
    symptoms: [],
    meds: [
      { query: "Thyronorm 50mcg Tablet", reason: "Thyroid", freq: "od", slots: ["waking"], since: "1_3y" },
      { query: "PAN 40 Tablet", reason: "Gastritis", freq: "od", slots: ["waking"], since: "2_4w" },
    ],
  },
  {
    id: "duplicate",
    label: "Hidden duplicate ingredient",
    patient: { label: "Case 2", age: "42", sex: "M", pregnant: false, conds: {}, customConds: [] },
    diet: {},
    symptomsOn: false,
    symptoms: [],
    meds: [
      { query: "Dolo 650 Tablet", reason: "Fever", freq: "tds", slots: ["with_bf", "lunch", "dinner"], since: "lt2w" },
      { query: "Combiflam Tablet", reason: "Body ache", freq: "tds", slots: ["with_bf", "lunch", "dinner"], since: "lt2w" },
    ],
  },
];

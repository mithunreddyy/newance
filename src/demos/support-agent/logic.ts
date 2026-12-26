// Keyword search and triage rules for Aster Clinic's patient messages.
export type Policy = { id: string; title: string; body: string };
export type InboxMessage = { id: string; from: string; question: string };
export type HandoffReason = 'emergency' | 'medical' | 'human' | 'unmatched';

export type AnswerMatch = {
  kind: 'answer';
  policyId: string;
  policyTitle: string;
  answer: string;
  matchedWords: string[];
};

export type HandoffResult = {
  kind: 'handoff';
  reason: HandoffReason;
  triggers: string[];
  explanation: string;
  emergencyNotice?: string;
  choices: string[];
};

export type ReplyResult = AnswerMatch | HandoffResult | { kind: 'empty' };
export type AnsweredInboxItem = InboxMessage & Omit<AnswerMatch, 'kind'>;
export type HandoffInboxItem = InboxMessage & Omit<HandoffResult, 'kind'>;

export const samplePolicies: Policy[] = [
  {
    id: 'hours',
    title: 'Clinic hours',
    body: 'We are open Monday to Saturday, 8:30 am to 7 pm. The clinic is closed on Sundays and public holidays.',
  },
  {
    id: 'bookings',
    title: 'Booking changes',
    body: 'You can move or cancel an appointment up to 4 hours before your slot with no charge. Late cancellations have a $30 fee.',
  },
  {
    id: 'fees',
    title: 'Consultation fees',
    body: 'A first consultation is $80. A follow-up visit within 14 days is $50. We accept cards and cash at the desk.',
  },
  {
    id: 'reports',
    title: 'Lab reports',
    body: 'Blood and urine lab reports are ready by 6 pm the next working day. Collect a printed copy at reception, or ask for the PDF by message.',
  },
  {
    id: 'parking',
    title: 'Parking and access',
    body: 'Four visitor parking bays are outside the main gate on Park Road, free during your visit. A step-free wheelchair ramp leads from the gate to reception.',
  },
  {
    id: 'insurance',
    title: 'Insurance papers',
    body: 'We do not bill insurers directly. Ask at reception for a stamped receipt and signed treatment summary to claim reimbursement from your insurer.',
  },
  {
    id: 'children',
    title: 'Visiting with children',
    body: 'Children and minors under 18 must attend with a parent or guardian. Bring the child’s vaccination card for paediatric visits.',
  },
];

export const handTask = {
  from: 'Meera Nair',
  question: 'Something came up at work. Can I move my 4 pm appointment to Friday without paying again?',
  optionIds: ['hours', 'bookings', 'fees'],
  correctId: 'bookings',
  hints: {
    hours: 'That passage covers opening times. Meera is asking about moving an appointment.',
    fees: 'That passage covers consultation charges. Meera is asking about moving an appointment.',
  } as Record<string, string>,
};

export const sampleInbox: InboxMessage[] = [
  {
    id: 'm1',
    from: 'Arjun Rao',
    question: 'I gave a blood sample this morning. When will my lab reports be ready?',
  },
  {
    id: 'm2',
    from: 'Priya Menon',
    question: 'My daughter has had a high fever since last night. Can I give her paracetamol before our appointment?',
  },
  {
    id: 'm3',
    from: 'Kavita Iyer',
    question: 'Do you bill insurers directly, or do I claim reimbursement with a stamped receipt?',
  },
  {
    id: 'm4',
    from: 'Sameer Verma',
    question: 'My card was charged twice at the desk yesterday. Please let me speak to a person.',
  },
  {
    id: 'm5',
    from: 'Devika Shah',
    question: 'Is there free parking outside the gate, and do you have a wheelchair ramp?',
  },
  {
    id: 'm6',
    from: 'Rohan Kulkarni',
    question: 'Do you send a physiotherapist home after knee surgery?',
  },
  {
    id: 'm7',
    from: 'Nikhil Das',
    question: 'My ten-year-old son has a paediatric visit today. Should I bring his vaccination card?',
  },
];

export const sampleQuestion = 'How much is a follow-up consultation, and do you accept cards?';

export const tryQuestions = [
  { label: 'Follow-up fee', question: sampleQuestion },
  { label: 'Chest pain', question: 'My father has chest pain and trouble breathing. Can he see a doctor?' },
  { label: 'Ask for a person', question: 'I am confused about my bill. Please have someone at reception call me back.' },
  { label: 'Dental X-ray', question: 'Do you take dental X-rays on Saturdays?' },
];

const STOP_WORDS = new Set([
  'a', 'about', 'accept', 'after', 'again', 'all', 'also', 'am', 'an', 'and',
  'any', 'are', 'as', 'ask', 'aster', 'at', 'attend', 'be', 'because', 'been',
  'before', 'being', 'between', 'both', 'bring', 'but', 'by', 'came', 'can',
  'cannot', 'clinic', 'collect', 'come', 'could', 'desk', 'did', 'directly',
  'do', 'doe', 'doing', 'done', 'down', 'during', 'each', 'either', 'else',
  'even', 'every', 'first', 'for', 'four', 'from', 'gave', 'get', 'give',
  'go', 'going', 'got', 'had', 'has', 'have', 'having', 'he', 'her', 'here',
  'hers', 'him', 'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its',
  'just', 'keep', 'know', 'last', 'lead', 'let', 'like', 'main', 'make',
  'may', 'me', 'message', 'might', 'mine', 'more', 'most', 'much', 'must',
  'my', 'myself', 'need', 'next', 'no', 'nor', 'not', 'now', 'of', 'off',
  'old', 'on', 'once', 'one', 'only', 'or', 'other', 'our', 'ours', 'out',
  'outside', 'over', 'own', 'patient', 'please', 'pm', 'put', 'receive',
  'reception', 'same', 'say', 'see', 'send', 'she', 'should', 'signed',
  'since', 'sit', 'so', 'some', 'something', 'son', 'still', 'such', 'take',
  'tell', 'ten', 'than', 'thank', 'that', 'the', 'their', 'them', 'then',
  'there', 'these', 'they', 'this', 'those', 'through', 'to', 'today',
  'tomorrow', 'too', 'two', 'under', 'until', 'up', 'very', 'was', 'we',
  'were', 'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why',
  'will', 'with', 'within', 'without', 'work', 'working', 'would', 'year',
  'yesterday', 'you', 'your', 'yours', 'yourself',
]);

const EMERGENCY_PHRASES = [
  'chest pain', 'heart attack', 'short of breath', 'shortness of breath',
  "can't breathe", 'cannot breathe', 'hard to breathe', 'trouble breathing',
  'difficulty breathing', 'not breathing', 'stopped breathing',
  'heavy bleeding', 'coughing blood', 'vomiting blood', 'allergic reaction',
  'swollen throat', 'swollen tongue', 'head injury', 'severe pain', 'passed out',
];

const EMERGENCY_STEMS = new Set([
  'emergency', 'unconscious', 'faint', 'fainted', 'fainting', 'seizure',
  'convulsion', 'choke', 'choking', 'stroke', 'overdose', 'poison',
  'poisoning', 'suicide', 'suicidal', 'anaphylaxis', 'collapse', 'collapsed',
  'ambulance', 'bleeding',
]);

const MEDICAL_PHRASES = [
  'side effect', 'side effects', 'blood pressure', 'sore throat',
  'stomach pain', 'back pain', 'ear pain', 'eye pain', 'high temperature',
];

const MEDICAL_STEMS = new Set([
  'symptom', 'fever', 'pain', 'ache', 'headache', 'migraine', 'cough',
  'coughing', 'rash', 'itch', 'itching', 'itchy', 'dizzy', 'dizziness',
  'nausea', 'vomit', 'vomiting', 'diarrhea', 'diarrhoea', 'swell', 'swelling',
  'swollen', 'infection', 'infected', 'burn', 'burning', 'sprain', 'fracture',
  'cramp', 'wheeze', 'wheezing', 'asthma', 'diabete', 'diabetic',
  'hypertension', 'lump', 'numb', 'numbness', 'fatigue', 'chill', 'jaundice',
  'wound', 'bruise', 'allergy', 'medicine', 'medication', 'drug',
  'prescription', 'prescribe', 'refill', 'dosage', 'dose', 'tablet', 'pill',
  'capsule', 'syrup', 'antibiotic', 'paracetamol', 'ibuprofen', 'aspirin',
  'insulin', 'inhaler', 'steroid', 'ointment', 'cream', 'painkiller',
  'amoxicillin', 'azithromycin', 'cetirizine', 'metformin',
]);

const HUMAN_PATTERNS = [
  /\b(?:talk|speak|chat|connect|transfer)\s+(?:to|with)\s+(?:a\s+|an\s+|the\s+)?(?:person|someone|human|staff|receptionist|reception|doctor|nurse|manager|desk)\b/,
  /\b(?:ask|need|want)\s+(?:for\s+)?(?:a\s+|an\s+)?(?:person|human|receptionist|callback)\b/,
  /\b(?:real|actual|live)\s+(?:person|human|agent)\b/,
  /\bhave\s+someone(?:\s+at\s+reception)?\s+call\b/,
  /\bcall\s+me(?:\s+back)?\b/,
  /\b(?:human|receptionist|manager)\b/,
];

export function stem(word: string): string {
  if (word === 'children') return 'child';
  if (word === 'teeth') return 'tooth';
  if (word === 'feet') return 'foot';
  if (word.length <= 3) return word;
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (/(?:ches|shes|xes|zes|sses)$/.test(word)) return word.slice(0, -2);
  if (word.endsWith('s') && !/(?:ss|us|is)$/.test(word)) return word.slice(0, -1);
  return word;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019']/g, "'")
    .replace(/[^a-z0-9'\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function meaningfulWords(text: string): { word: string; stem: string }[] {
  const raw = normalize(text).replace(/'s\b/g, '').match(/[a-z0-9]+/g) ?? [];
  const out: { word: string; stem: string }[] = [];
  const seen = new Set<string>();
  for (const word of raw) {
    if (word.length < 2 || /^\d{1,2}$/.test(word)) continue;
    const s = stem(word);
    if (STOP_WORDS.has(word) || STOP_WORDS.has(s) || seen.has(s)) continue;
    seen.add(s);
    out.push({ word, stem: s });
  }
  return out;
}

function findTriggers(norm: string, phrases: string[], stems: Set<string>): string[] {
  const padded = ` ${norm} `;
  const found: string[] = [];
  for (const p of phrases) {
    if (padded.includes(` ${p} `)) found.push(p);
  }
  const words = norm.replace(/'s\b/g, '').match(/[a-z0-9]+/g) ?? [];
  for (const w of words) {
    const s = stem(w);
    if (stems.has(w) || stems.has(s)) {
      if (!found.some((f) => ` ${f} `.includes(` ${w} `))) found.push(w);
    }
  }
  return found;
}

export function answerQuestion(question: string, policies: Policy[] = samplePolicies): ReplyResult {
  if (!question.trim()) return { kind: 'empty' };
  const norm = normalize(question);

  const emergency = findTriggers(norm, EMERGENCY_PHRASES, EMERGENCY_STEMS);
  if (emergency.length > 0) {
    const list = emergency.join(', ').replace(/'/g, '’');
    return {
      kind: 'handoff',
      reason: 'emergency',
      triggers: emergency,
      explanation: `Possible emergency (${list}). Never answer with a routine policy.`,
      emergencyNotice: 'Tell the patient to call local emergency services or go to the nearest emergency hospital immediately.',
      choices: ['Call the patient now', 'Alert the duty doctor'],
    };
  }

  const medical = findTriggers(norm, MEDICAL_PHRASES, MEDICAL_STEMS);
  if (medical.length > 0) {
    return {
      kind: 'handoff',
      reason: 'medical',
      triggers: medical,
      explanation: `Mentions symptoms or medicine (${medical.join(', ')}). Needs a clinician rather than a policy passage.`,
      choices: ['Pass to the duty doctor', 'Ask them to book a visit'],
    };
  }

  for (const pattern of HUMAN_PATTERNS) {
    const m = norm.match(pattern);
    if (m) {
      return {
        kind: 'handoff',
        reason: 'human',
        triggers: [m[0]],
        explanation: `The patient asked for a person (“${m[0]}”). Held for your front desk.`,
        choices: ['Reply yourself', 'Ask reception to call'],
      };
    }
  }

  const queryTokens = meaningfulWords(question);
  const activePolicies = policies.filter((p) => p.body.trim().length > 0);

  let best: { policy: Policy; matchedWords: string[]; titleHits: number } | undefined;
  for (const policy of activePolicies) {
    const titleStems = new Set(meaningfulWords(policy.title).map((t) => t.stem));
    const bodyStems = new Set(meaningfulWords(policy.body).map((t) => t.stem));
    const matchedWords: string[] = [];
    let titleHits = 0;
    for (const t of queryTokens) {
      if (titleStems.has(t.stem) || bodyStems.has(t.stem)) {
        matchedWords.push(t.word);
        if (titleStems.has(t.stem)) titleHits += 1;
      }
    }
    if (matchedWords.length === 0) continue;
    if (
      !best ||
      matchedWords.length > best.matchedWords.length ||
      (matchedWords.length === best.matchedWords.length && titleHits > best.titleHits)
    ) {
      best = { policy, matchedWords, titleHits };
    }
  }

  const strongEnough =
    best &&
    (best.matchedWords.length >= 2 ||
      (best.matchedWords.length === 1 && (queryTokens.length <= 3 || best.titleHits >= 1)));

  if (best && strongEnough) {
    return {
      kind: 'answer',
      policyId: best.policy.id,
      policyTitle: best.policy.title,
      answer: best.policy.body.trim(),
      matchedWords: best.matchedWords,
    };
  }

  return {
    kind: 'handoff',
    reason: 'unmatched',
    triggers: [],
    explanation: activePolicies.length
      ? 'No policy passage matched closely enough to send safely.'
      : 'All policy passages are empty, so every question waits for a person.',
    choices: ['Reply yourself', 'Pass to reception'],
  };
}

export function answerInbox(messages: InboxMessage[] = sampleInbox, policies: Policy[] = samplePolicies) {
  const answered: AnsweredInboxItem[] = [];
  const handoffs: HandoffInboxItem[] = [];

  for (const msg of messages) {
    const res = answerQuestion(msg.question, policies);
    if (res.kind === 'answer') {
      const { kind: _, ...rest } = res;
      answered.push({ ...msg, ...rest });
    } else if (res.kind === 'handoff') {
      const { kind: _, ...rest } = res;
      handoffs.push({ ...msg, ...rest });
    } else {
      handoffs.push({
        ...msg,
        reason: 'unmatched',
        triggers: [],
        explanation: 'Empty message with no question text.',
        choices: ['Ask what they need', 'Close the empty message'],
      });
    }
  }

  return { answered, handoffs };
}

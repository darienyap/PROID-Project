export type ActionId = 'boundaries' | 'think' | 'report' | 'support'
export interface ActionInfo {
  id: ActionId; n: number; name: string; short: string; color: string; hex: string; text: string; bg: string; border: string
  feature: string; verb: string; route: string; rootCause: string; rootShort: string
  meaning: string; objective: string; takeaway: string; summary: string; badge: string; badgeDesc: string
  stat: string; statSource: string; insight: string
}
export const ACTIONS: ActionInfo[] = [
  { id:'boundaries', n:1, name:'Set Boundaries Online', short:'Set Boundaries', color:'teal', hex:'#12B3A4', text:'text-teal', bg:'bg-teal', border:'border-teal',
    feature:'Live Social Media Simulator', verb:'EXPLORE', route:'/simulator',
    rootCause:'Platform & Technology Design Enable Sexual Harm', rootShort:'Platform design',
    meaning:'Managing who can contact you, comment on or tag you, and what you see, using the privacy and safety controls available to you.',
    objective:'Run a fictional account from the inside: spot unwanted contact, use blocking, restricting and privacy controls, learn their limits, then redesign the platform.',
    takeaway:'Online safety controls can help manage unwanted sexual contact, but safer platform design is also essential.',
    summary:'I understand how platform safeguards can help manage unwanted sexual interactions.',
    badge:'Boundary Builder', badgeDesc:'Completed the Live Social Media Simulator',
    stat:'68.5%', statSource:'of our youth survey respondents (n = 73) encountered unsafe online content at least sometimes. This is unsafe content in general, not sexual harm only.',
    insight:'Interviewees described unwanted sexual material arriving through feeds and anonymous accounts. Secondary sources point to weak age checks, anonymity and algorithmic feeds as design factors (MOH, 2026; IMDA, 2026a).' },
  { id:'think', n:2, name:'Think Before You Act', short:'Think Before You Act', color:'violet', hex:'#8B5CF6', text:'text-violet', bg:'bg-violet', border:'border-violet',
    feature:'SHIELDION', verb:'PLAY', route:'/shieldion',
    rootCause:'Misconceptions & Normalisation of Sexual Online Harm', rootShort:'Normalisation',
    meaning:'Pausing to recognise risk, question excuses like "it is just a joke", and make choices that respect other people\'s digital consent.',
    objective:'Name harmful misconceptions, consent violations and respectful responses. Valid, less common answers score higher, and every answer teaches you something.',
    takeaway:'Naming a misconception makes it easier to challenge. Respecting digital consent is a choice we make every time we send, forward or create something.',
    summary:'I can recognise misconceptions about sexual harassment and digital consent.',
    badge:'Smart Thinker', badgeDesc:'Completed SHIELDION',
    stat:'27%', statSource:'of respondents who experienced harmful online behaviour received unwanted sexual messages (MDDI, 2025). All ages, harmful behaviour in general.',
    insight:'Interviews described sexual jokes and inappropriate comments being treated as normal among peers, and harassment being dismissed as "just a joke".' },
  { id:'report', n:3, name:'Report Inappropriate Content', short:'Report', color:'coral', hex:'#FF6B7A', text:'text-coral', bg:'bg-coral', border:'border-coral',
    feature:'Safety Guard AI', verb:'GUIDE', route:'/safety-guard',
    rootCause:'Low Confidence in Reporting & Support Mechanisms', rootShort:'Reporting confidence',
    meaning:'Knowing how to flag harmful content to a platform, and when to go further to the Online Safety Commission or the police.',
    objective:'Explore a fictional case, learn Singapore reporting and support channels, and walk through realistic outcomes, including when reporting does not work first time.',
    takeaway:'Reporting outcomes are never guaranteed, but knowing the channels, keeping organised information and having follow-up options makes it easier to act.',
    summary:'I understand where to explore reporting and support options.',
    badge:'Reporting Ready', badgeDesc:'Completed a Safety Guard case journey',
    stat:'46.6%', statSource:'of our youth survey respondents (n = 73) believed reporting harmful online content would not make a difference. 30.1% were unsure what action to take. Online harm in general.',
    insight:'IMDA (2026a) found most platforms improved their action on legitimate user reports in 2025, though results varied and TikTok fell. Outcomes are real but uneven.' },
  { id:'support', n:4, name:'Engage & Support', short:'Engage & Support', color:'pink', hex:'#F06BB0', text:'text-pink', bg:'bg-pink', border:'border-pink',
    feature:'Online Safety Escape Room', verb:'ESCAPE', route:'/safety-room',
    rootCause:'Fear of Judgement, Shame & Victim-Blaming', rootShort:'Shame & blame',
    meaning:'Reaching out for help, and responding to someone who reaches out without blame, gossip or pressure.',
    objective:'Explore The Unsent Room, a fictional story about the barriers to speaking up, and practise being someone\'s safe person.',
    takeaway:'Fear of judgement and shame may prevent youths from seeking help. Supportive conversations and accessible resources can make reaching out feel less intimidating.',
    summary:'I can practise seeking help and responding without judgement.',
    badge:'Supportive Ally', badgeDesc:'Completed The Unsent Room',
    stat:'39.7%', statSource:'of our youth survey respondents (n = 73) feared being targeted or judged. 56.2% did not want to get involved in conflicts. Wider online safety findings.',
    insight:'Qualitative research describes shame and negative reactions as barriers to disclosure. Victim-blaming makes people less likely to speak up.' },
]
export const actionById = (id: ActionId) => ACTIONS.find(a => a.id === id)!
export const STORY: Record<ActionId, { title: string; text: string }> = {
  boundaries:{ title:'Chapter 1', text:'Ari, 19, scrolls their feed between lectures when a message request from an anonymous account lands.' },
  think:{ title:'Chapter 2', text:'In a fictional group chat, a joke about someone\'s photo gets laughs, and Ari wonders why nobody says it is wrong.' },
  report:{ title:'Chapter 3', text:'A fake, AI-generated image circulates. Ari finally looks into where it can be reported.' },
  support:{ title:'Chapter 4', text:'Ari is afraid to tell anyone. The hardest step is the first message.' },
}

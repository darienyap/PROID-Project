export const FRAGMENTS: { id: string; text: string; kind: 'open' | 'context' | 'need' | 'bad'; why?: string }[] = [
  { id:'f1', text:'Hey, can I talk to you about something?', kind:'open' },
  { id:'f2', text:'Could we talk somewhere private?', kind:'need' },
  { id:'f3', text:'Something happened online and I\'m finding it hard.', kind:'context' },
  { id:'f4', text:'I\'m not ready to explain everything yet.', kind:'context' },
  { id:'f5', text:'I just need someone to listen right now.', kind:'need' },
  { id:'f6', text:'I\'m a bit scared you\'ll judge me, so please go gently.', kind:'context' },
  { id:'f7', text:'It\'s nothing, forget I asked.', kind:'bad', why:'**Minimising can close the door** before it opens. You don\'t have to explain everything, but **you can still ask**.' },
  { id:'f8', text:'It\'s all my fault and I\'m so stupid.', kind:'bad', why:'**That is self-blame**, which belongs on the mirror, not in the message. The person responsible is **whoever caused the harm**.' },
]
export const MIRROR = [
  { q:'I should have known better.', opts:[
    { t:'Someone chose to create and share abusive material. They are responsible for that choice.', ok:true, why:'It puts **responsibility where it belongs**, on the person who chose to cause harm, instead of on Ari.' },
    { t:'You\'re right. Next time I\'ll be more careful.', ok:false, why:'That **turns the blame inward**. Responsibility belongs to **the person who caused the harm, not** to anyone\'s past choices.' },
    { t:'I should just delete everything and pretend it never happened.', ok:false, why:'That is understandable, but hiding **does not change who is responsible**, and it can **leave you carrying it alone**.' }] },
  { q:'This happened because I trusted someone.', opts:[
    { t:'Trusting people is normal. Breaking that trust is on the other person.', ok:true, why:'Trust is a **normal part of relationships**, so **the fault lies with the person who broke it**, not the person who gave it.' },
    { t:'I\'ll never trust anyone again.', ok:false, why:'Being betrayed can make that feel true, but **support and trust are still possible**, at your own pace.' },
    { t:'I should have trusted my gut and said no earlier.', ok:false, why:'Looking back makes things seem clearer than they were. It is **not a reason to blame yourself**.' }] },
  { q:'Everyone will think it\'s my fault.', opts:[
    { t:'Some people may react badly, but others will support me. Blame belongs to whoever did this.', ok:true, why:'It is honest that some reactions may hurt, while reminding Ari that **support exists** and **the blame is not theirs**.' },
    { t:'Then I\'ll just stay quiet so nobody finds out.', ok:false, why:'That is a very human reaction, but **silence can leave you alone** with it. Reaching **one safe person** is a gentler step.' },
    { t:'They\'re probably right.', ok:false, why:'Fear can make the worst reactions **feel certain. They are not.**' }] },
]
/** good = a reasonable pathway, soft = can help a little. `why` gives a one-sentence reason for every source, shown when it is picked. */
export const NEEDS: { id: string; text: string; good: string[]; soft: string[]; why: Record<string, string> }[] = [
  { id:'listen', text:'I need someone to listen.', good:['friend','parent','counsellor','prof'], soft:['teacher'], why:{
    friend:'A friend you trust already knows you and **can just listen**, without making it formal.',
    parent:'A parent or guardian who cares about you can give you **time and comfort** at home, at your pace.',
    counsellor:'Counsellors are **trained to listen without judging**, and what you share is **kept confidential** in most cases.',
    prof:'Support services like SHECARES have **people trained to listen** to exactly this kind of experience.',
    teacher:'A teacher can listen, but their role may mean they **need to act on what you share**, so someone else may suit just being heard.',
  } },
  { id:'reporting', text:'I want to understand reporting options.', good:['teacher','counsellor','prof','parent'], soft:['friend'], why:{
    teacher:'Teachers know the school\'s **reporting processes** and can help you take the next step if you want to.',
    counsellor:'Counsellors can **explain your options**, including school and police routes, **without pressuring you** to choose one.',
    prof:'Specialist services know the **reporting and takedown routes** for online harm and can guide you through them.',
    parent:'A parent or guardian can help you look into options and **come with you if you decide** to make a report.',
    friend:'A friend can keep you company while you look into it, but **may not know how the reporting routes actually work**.',
  } },
  { id:'emotional', text:'I need professional emotional support.', good:['counsellor','prof'], soft:['friend','parent','teacher'], why:{
    counsellor:'A school counsellor is a **trained professional** who can support you over time and is easy to reach at school.',
    prof:'Professional support services offer **trained counsellors who understand online harm** and how it affects people.',
    friend:'A friend can comfort you, but isn\'t trained to give professional support, so they **work best alongside a professional**.',
    parent:'A parent can care for you and **help you find professional help**, though they can\'t provide that support themselves.',
    teacher:'A teacher can **point you to the school counsellor**, but isn\'t the professional support you\'re asking for.',
  } },
  { id:'communicate', text:'I want help communicating what happened.', good:['friend','counsellor','teacher','parent'], soft:['prof'], why:{
    friend:'A friend can help you **find the words** and practise saying it, or come with you when you tell someone.',
    counsellor:'Counsellors can help you **plan what to say** and can be there when you talk to others.',
    teacher:'A teacher can help you explain what happened to the school and make sure **the right people hear it**.',
    parent:'A parent or guardian can **speak up with you, or for you**, when you\'re dealing with school or other adults.',
    prof:'Services can help you work out what to say, but they aren\'t **usually there in person** when you talk to people in your life.',
  } },
]
export const SOURCES = [
  { id:'friend', label:'Trusted friend' }, { id:'teacher', label:'Teacher' }, { id:'counsellor', label:'School counsellor' }, { id:'parent', label:'Parent or guardian' }, { id:'prof', label:'Professional support service (e.g. SHECARES)' },
]
export interface Choice { t: string; ok: boolean; why: string }
export const JAMIE_1: Choice[] = [
  { t:'"Why didn\'t you stop it earlier?"', ok:false, why:'Questions that start with "why didn\'t you" can **sound like blame** and **reinforce shame**.' },
  { t:'"Just ignore it."', ok:false, why:'It can feel like their worry is being **brushed off**. Ignoring is also not always possible when something keeps circulating.' },
  { t:'"I\'m sorry this happened. It\'s not your fault. Do you want to talk?"', ok:true, why:'It **starts with care, removes blame** and lets Ari **decide how much to share**.' },
]
export const JAMIE_2: Choice[] = [
  { t:'"I\'ll tell everyone it\'s fake so they know."', ok:false, why:'It\'s kind, but acting without asking can **take control away from Ari**. **Ask what they want first.**' },
  { t:'"I promise nobody will ever find out."', ok:false, why:'It\'s a **promise nobody can keep**, and it can **break trust** later. **Honest reassurance** works better.' },
  { t:'"That sounds really scary. I won\'t share this unless you want me to. What would help most right now?"', ok:true, why:'It **listens without blame**, respects Ari\'s privacy and **asks what support Ari actually wants**.' },
  { t:'"We can look at reporting options together whenever you\'re ready, no rush."', ok:true, why:'It offers a helpful next step **without pressure, so Ari stays in control** of the pace.' },
]

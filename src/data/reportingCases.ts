export type TopicId = 'kind' | 'steps' | 'where' | 'info' | 'fails'
export const TOPICS: { id: TopicId; label: string }[] = [
  { id:'kind', label:'What kind of harm might this be?' }, { id:'steps', label:'What are appropriate immediate steps?' },
  { id:'where', label:'Where can this be reported?' }, { id:'info', label:'What information may be relevant?' }, { id:'fails', label:'What if reporting does not work?' },
]
export interface Topic { lead: string; bullets?: string[]; steps?: { label: string; why: string }[]; note?: string }
export interface Case {
  id: string; title: string; harm: string; situation: string; opener: string
  topics: Record<TopicId, Topic>
  channels: string[]   // resource ids relevant
  harmOptions: string[]; harmAnswer: number
  info: { label: string; good: boolean; why: string }[]
  followUps: string[]
  outcomeExtra: { A: string; B: string; C: string }
}
export const CASES: Case[] = [
  { id:'harassment', title:'Case 1 · Online Sexual Harassment', harm:'Online sexual harassment', situation:'Sam, a fictional student, keeps getting unwanted sexual messages from the same account, even after saying stop.',
    opener:'This is a fictional case. Someone is repeatedly sending Sam unwanted sexual messages and ignoring requests to stop.',
    channels:['platform','osc','she','aware'],
    harmOptions:['Online sexual harassment','Sextortion','A scam that asks for money'], harmAnswer:0,
    topics:{
      kind:{ lead:'This looks like online sexual harassment: repeated, unwanted sexual messages after being told to stop.', bullets:['The behaviour is the sender\'s responsibility, not Sam\'s.','If it escalates to threats, to sharing images or to stalking, other categories may apply.','It is not "just a joke" or "attention". Unwanted is unwanted.'] },
      steps:{ lead:'There is no single correct order. Here are options Sam can consider, and why each helps.', steps:[
        { label:'Stop engaging', why:'**Replying can encourage the behaviour**. Sam **does not owe an explanation**.' },
        { label:'Block or restrict the account', why:'It **reduces contact straight away**. A new account can still appear, so it is **a first step, not the only one**.' },
        { label:'Report the messages to the platform', why:'Platform reports are **usually the first official step for harassment**, and may be needed before going further.' },
        { label:'Keep a simple record', why:'Dates, usernames and what was said **help if Sam decides to escalate**.' },
        { label:'Tell someone trusted', why:'Support makes this **easier to carry** and helps Sam decide on next steps.' }] },
      where:{ lead:'Where to report depends on the situation.', bullets:['Platform: report the messages and the account in the app.','Online Safety Commission: harassment generally needs a platform report first. If the platform does not respond adequately within 24 hours, you can report to the OSC.','Police: if there are threats, stalking or Sam feels unsafe. In immediate danger, call 999.','Support (not reporting): SHECARES and AWARE SACC offer emotional and practical support.'] },
      info:{ lead:'Information that may be relevant when reporting:', bullets:['The username and profile link','Dates and times of the messages','What was said (a short description or a screenshot kept privately)','Any report reference number from the platform','Other accounts that seem connected'] },
      fails:{ lead:'If the platform does not act, Sam still has options.', bullets:['Follow up with the platform and keep a note of when you reported.','If the platform has not responded adequately within 24 hours, consider the OSC.','Block and tighten privacy settings in the meantime.','Talk to a support service about next steps.','If threats appear, consider the police.'], note:'No outcome is guaranteed. Processes and eligibility change, so check the official sites.' } },
    info:[ { label:'Username and profile link', good:true, why:'Helps the platform identify the account.' },{ label:'Dates and times', good:true, why:'Shows the pattern and timeline.' },{ label:'Screenshots of the messages (kept privately)', good:true, why:'Evidence of what was said. Only share with the people you report to.' },{ label:'Report reference number', good:true, why:'Needed if you escalate later.' },{ label:'Reply to them to prove it happened', good:false, why:'Not needed, and may encourage more contact.' } ],
    followUps:['Follow up with the platform with your report reference','If no adequate platform response within 24 hours, consider the Online Safety Commission','Tighten message and comment settings','Reach out to SHECARES or AWARE SACC for support','Consider police if threats appear'],
    outcomeExtra:{ A:'The account may be restricted or removed. Sam can still tighten settings, since another account could appear.', B:'The platform may ask for more details, such as links or dates. A clear record makes it easier to respond.', C:'The platform may say the content does not break its rules. Sam can follow up, consider the OSC after a platform report (if the platform has not responded adequately within 24 hours), and seek support.' } },
  { id:'sextortion', title:'Case 2 · Sextortion', harm:'Sextortion', situation:'A fictional account threatens to send Sam\'s private images to their contacts unless Sam pays money or sends more.',
    opener:'This is a fictional case. An account is threatening to share private images unless Sam pays or sends more.',
    channels:['spf','platform','osc','she'],
    harmOptions:['Sextortion','Online sexual harassment only','A harmless prank'], harmAnswer:0,
    topics:{
      kind:{ lead:'This may be sextortion: threatening to share intimate images unless the person gives money, more images or something else.', bullets:['The threat is the offender\'s doing. It does not matter how the image was obtained.','Fear and shame are used as leverage. Sam is not in trouble for asking for help.','Paying or sending more often leads to more demands.'] },
      steps:{ lead:'Here are options Sam can consider, and why each helps.', steps:[
        { label:'Avoid complying with further demands', why:'Paying or sending more **usually does not end it**. The threats often continue.' },
        { label:'Consider safe disengagement', why:'Stopping replies, and blocking after information is recorded, **can reduce pressure**. Sam can do this when they feel ready.' },
        { label:'Preserve relevant information appropriately', why:'Usernames, links, dates, payment details and the wording of threats can help. **Do not forward or repost intimate images.**' },
        { label:'Explore police or other reporting assistance', why:'Threats to expose images **can be criminal**. The police can advise on next steps.' },
        { label:'Seek support from someone trusted', why:'**Isolation helps the offender.** A trusted person or a support service can steady things.' }] },
      where:{ lead:'Reporting routes for a case like this:', bullets:['Police: threats and demands for money may be criminal. In immediate danger, call 999.','Platform: report the account and the threatening messages.','Online Safety Commission: intimate image abuse can be reported directly. Check osc.gov.sg for whether your situation qualifies.','Support (not reporting): SHECARES and AWARE SACC for emotional and practical support.'] },
      info:{ lead:'Information that may be relevant:', bullets:['Usernames and profile links','Dates, times and the wording of the threats','Payment requests or account details they gave','Which platforms were used','Whether anything was already shared, and where'], note:'Do not send more images. If the person pictured is under 18, tell a trusted adult and report to the police quickly, and do not save or share the images.' },
      fails:{ lead:'If a report does not stop the threats:', bullets:['Report again with new details, and to the police if you have not.','Ask the platform to escalate, quoting the earlier report.','Report to the OSC if the situation fits its categories.','Lean on support: you do not have to handle this alone.'], note:'No outcome is guaranteed, but acting early and getting support matters.' } },
    info:[ { label:'Usernames and links', good:true, why:'Helps police and platforms identify the account.' },{ label:'Dates and the wording of the threats', good:true, why:'Shows what was demanded and when.' },{ label:'Payment details they asked for', good:true, why:'Can matter to an investigation.' },{ label:'Forwarding the intimate image to someone as proof', good:false, why:'Spreads it further. Describe it instead and let the authorities advise.' },{ label:'Sending money so they delete it', good:false, why:'Usually does not end the demands.' } ],
    followUps:['Report to the police if you have not, and keep any reference number','Escalate to the platform quoting your earlier report','Ask about the Online Safety Commission for intimate image abuse','Tell a trusted adult or friend','Contact SHECARES or AWARE SACC for support'],
    outcomeExtra:{ A:'The account may be removed and the threats may stop. Staying alert and keeping settings tight still helps.', B:'Police or the platform may ask for more details. A clear timeline helps.', C:'The platform may not act quickly. Sam can report to the police, try the OSC where it applies, and keep support close.' } },
  { id:'ncii', title:'Case 3 · Non-Consensual Image Sharing', harm:'Non-consensual intimate image sharing', situation:'A fictional intimate image of Sam, once shared privately, is forwarded through a group chat without Sam\'s permission.',
    opener:'This is a fictional case. An intimate image that was shared privately has been forwarded to a group chat without permission.',
    channels:['osc','platform','spf','she'],
    harmOptions:['Non-consensual intimate image sharing','A simple privacy setting problem','Normal sharing between friends'], harmAnswer:0,
    topics:{
      kind:{ lead:'This looks like non-consensual intimate image sharing, also called intimate image abuse.', bullets:['Sharing was agreed for one person, not for a group.','Responsibility lies with the people who forward it, not with Sam.','Each extra share increases the harm, so stopping the spread matters.'] },
      steps:{ lead:'Options Sam, or a friend helping Sam, can consider:', steps:[
        { label:'Do not forward or repost it', why:'**Every share spreads it.** **Everyone in the chat can stop here.**' },
        { label:'Ask people to delete it', why:'**A direct request can stop some copies.** It is okay if Sam would rather someone else ask.' },
        { label:'Report it on the platform', why:'Many platforms have a **specific route for intimate image abuse**.' },
        { label:'Report to the Online Safety Commission', why:'Intimate image abuse is one of the harms that can be reported directly to the OSC. It can direct removal where its criteria are met.' },
        { label:'Get support from someone trusted', why:'This can feel overwhelming. Support helps Sam decide **at their own pace**.' }] },
      where:{ lead:'Reporting routes for a case like this:', bullets:['Platform: report the post or message using the intimate image option.','Online Safety Commission: intimate image abuse can be reported directly, with no prior platform report needed. See osc.gov.sg.','Police: if there are threats, if the person is under 18 or if it is a crime. In immediate danger, call 999.','Support (not reporting): SHECARES and AWARE SACC.'] },
      info:{ lead:'Information that may be relevant:', bullets:['Links or locations where it appears','Dates, and which accounts shared it','A short description of what happened','Whether it was shared with consent for one person only'], note:'Do not copy or forward the image to "prove" it. If the person pictured is under 18, do not save or share it, and tell the police or a trusted adult.' },
      fails:{ lead:'If copies remain after a report:', bullets:['Report each location and ask the platform to escalate.','Go to the OSC, which can direct that harmful content be removed.','Keep a list of links so removal requests are organised.','Use support: one place at a time, at your own pace.'], note:'Content can reappear, so removal can take persistence. That is not Sam\'s failure.' } },
    info:[ { label:'Links or locations where it appears', good:true, why:'Makes takedown requests precise.' },{ label:'Dates and the accounts that shared it', good:true, why:'Builds a timeline.' },{ label:'A short written description', good:true, why:'Lets you report without re-sharing the image.' },{ label:'A copy of the image itself, forwarded to others', good:false, why:'Spreads it further. Describe it and provide links instead.' },{ label:'Confronting the sharers publicly', good:false, why:'Can escalate and draw more attention to the image.' } ],
    followUps:['Report each location, and note your references','Report to the Online Safety Commission','Consider the police if threats or under-18','Ask trusted people to delete and not forward','Reach out to SHECARES or AWARE SACC'],
    outcomeExtra:{ A:'The content may be removed from that location. Check whether copies exist elsewhere and report those too.', B:'The reviewer may ask for links or details. A list of locations helps.', C:'If a platform does not act, the OSC is a further route for intimate image abuse, and support services can help with next steps.' } },
  { id:'deepfake', title:'Case 4 · AI-Generated Deepfake Abuse', harm:'AI-generated sexual deepfake abuse', situation:'A fictional manipulated, AI-generated intimate image that appears to show Sam is shared online.',
    opener:'This is a fictional case. A fake, AI-generated intimate image that looks like Sam is circulating online.',
    channels:['platform','osc','spf','she'],
    harmOptions:['AI-generated sexual deepfake abuse','It is harmless because it is fake','A normal photo edit'], harmAnswer:0,
    topics:{
      kind:{ lead:'This looks like a sexual deepfake: an AI-made or edited intimate image that appears to show a real person who never agreed.', bullets:['The image is fake. The harm is real: reputation, fear and distress.','Creating or sharing it is not harmless, and it is not Sam\'s fault.','Because it is not a "real" photo, people may wrongly dismiss it. That is a misconception.'] },
      steps:{ lead:'Options Sam can consider:', steps:[
        { label:'Do not forward or engage with it', why:'**Sharing, even to condemn it, spreads it.** Responding in public may draw more attention.' },
        { label:'Report it on the platform', why:'Many platforms have **rules on sexual deepfakes** and non-consensual intimate imagery.' },
        { label:'Explore the Online Safety Commission', why:'Check osc.gov.sg for whether this falls under its harms, such as intimate image abuse. **Eligibility depends on the situation.**' },
        { label:'Consider police reporting', why:'Depending on the circumstances, such as threats, a minor or a school case, this **may be a criminal matter**.' },
        { label:'Talk to someone you trust', why:'Having someone alongside you **makes every other step easier**.' }] },
      where:{ lead:'Reporting routes for a case like this:', bullets:['Platform: report the image and the account that posted it.','Online Safety Commission: check osc.gov.sg to see whether your case is covered. Rules differ by harm type.','Police: if there are threats, if a minor is involved or if it was made in a school or workplace. In immediate danger, call 999.','School or institution: if classmates created or shared it, a trusted staff member or counsellor can step in.','Support (not reporting): SHECARES and AWARE SACC.'] },
      info:{ lead:'Information that may be relevant:', bullets:['Where it appears (links) and which accounts posted it','Dates and when you first saw it','Who may have made or shared it, if known (as facts, not guesses)','A note that the image is manipulated, with any original context you can describe'], note:'Do not save or forward the image. If a minor is pictured, tell the police or a trusted adult and avoid saving or sharing the image at all.' },
      fails:{ lead:'If a report does not remove it:', bullets:['Say clearly in a follow-up that the image is a manipulated sexual image of a real person.','Report every location, and escalate to the OSC where it fits.','Ask your school or workplace to act if people there are involved.','Use support: SHECARES can help with practical next steps.'], note:'Removal can take persistence. Needing more than one attempt does not mean the harm is not taken seriously.' } },
    info:[ { label:'Links to where it appears', good:true, why:'Lets platforms and authorities find it.' },{ label:'Dates and your first sighting', good:true, why:'Builds a timeline.' },{ label:'Who made or shared it, stated as facts you know', good:true, why:'Helps. Avoid guesses about who did it.' },{ label:'Posting your own counter-image to disprove it', good:false, why:'Can spread it further and cost you control of your own images.' },{ label:'Forwarding the deepfake to friends to ask if it looks fake', good:false, why:'Spreads the image. Describe it instead.' } ],
    followUps:['Report every location and escalate to the platform','Check the Online Safety Commission for eligibility','Involve your school or workplace if people there are involved','Consider the police, particularly if a minor is involved or there are threats','Reach out to SHECARES or AWARE SACC for support'],
    outcomeExtra:{ A:'The image may be removed from that platform. Check for other places it appears.', B:'The platform may ask you to confirm it is manipulated and to give links. Clear details speed this up.', C:'If the platform says it is not a breach, follow up, ask about the OSC, involve your school if relevant, and seek support.' } },
]
export const OUTCOMES = [
  { id:'A', title:'Action taken', tag:'The fictional platform removes the harmful content', color:'#20B8A5', body:'The content or account is removed or restricted. This is a good outcome, and it is not guaranteed in every case.', next:['Check whether copies or new accounts have appeared','Keep your records until you are sure things have settled','Tighten privacy settings','Consider talking to someone about how you feel'] },
  { id:'B', title:'Further review needed', tag:'The report requires additional information', color:'#8B72D9', body:'The platform needs more details. This does not mean the report is ignored or that you did something wrong.', next:['Reply with the links, dates and usernames you recorded','Keep the report reference','Ask a trusted person to help gather details','Know you can pause and take breaks'] },
  { id:'C', title:'Limited or no action', tag:'The platform does not remove the reported content', color:'#FF8066', body:'Sometimes content stays up or the answer is slow. That is frustrating, and it is not the end of your options.', next:['Follow up and quote your report reference','Consider government routes where they apply, such as the OSC','Consider the police for threats or crimes','Lean on support services, and tell someone you trust'] },
]
export interface NavRoute { id: string; label: string; routes: { res: string; role: string; note: string }[]; caution?: string }
export const NAVIGATOR: NavRoute[] = [
  { id:'harass', label:'Unwanted sexual messages or comments', routes:[
    { res:'platform', role:'Start here', note:'Report the messages or comments and the account in the app.' },
    { res:'osc', role:'If the platform does not respond adequately', note:'Online harassment generally needs a platform report first. If there is no adequate response within 24 hours, you can report to the OSC.' },
    { res:'spf', role:'If there are threats or you feel unsafe', note:'Call 999 if in immediate danger.' },
    { res:'she', role:'For support', note:'Emotional and practical support. Not a reporting authority.' }] },
  { id:'sext', label:'Someone is threatening to share my images', routes:[
    { res:'spf', role:'Consider first', note:'Threats and demands for money may be criminal. 999 if in immediate danger.' },
    { res:'platform', role:'Report the account', note:'Use the report tool for blackmail or threats.' },
    { res:'osc', role:'Check eligibility', note:'Intimate image abuse can be reported directly to the OSC.' },
    { res:'she', role:'For support', note:'You do not have to carry this alone.' }] },
  { id:'ncii', label:'My intimate image was shared without my consent', routes:[
    { res:'osc', role:'Can report directly', note:'Intimate image abuse can be reported immediately, with no prior platform report needed.' },
    { res:'platform', role:'Report the post or message', note:'Many platforms have a **specific route for intimate image abuse**.' },
    { res:'spf', role:'If there are threats or someone is under 18', note:'Contact police for crimes, threats or images of minors.' },
    { res:'she', role:'For support', note:'Support is available at your own pace.' }] },
  { id:'deepfake', label:'A fake, AI-generated sexual image of me', routes:[
    { res:'platform', role:'Report the image', note:'Say it is a manipulated sexual image of a real person.' },
    { res:'osc', role:'Check whether it is covered', note:'Rules differ by harm type. Check osc.gov.sg for current categories.' },
    { res:'spf', role:'If threats, minors or school involvement', note:'It can be a criminal matter depending on the circumstances.' },
    { res:'she', role:'For support', note:'Practical and emotional support.' }] },
  { id:'groom', label:'An older or unknown contact is pressuring or grooming me', routes:[
    { res:'spf', role:'If you are under 18 or feel unsafe', note:'Tell a trusted adult and consider police. 999 if in immediate danger.' },
    { res:'platform', role:'Report and block', note:'Stop contact, and report the account.' },
    { res:'osc', role:'Check eligibility', note:'Image-based child abuse can be reported directly. Check osc.gov.sg.' },
    { res:'aware', role:'For support', note:'Support for sexual harassment and sexual violence.' }] },
]

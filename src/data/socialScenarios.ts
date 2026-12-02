export type Relation = 'stranger' | 'follower' | 'friend'
/** A red-flag phrase inside a message. `phrase` must appear verbatim in the message text. */
export interface Flag { id: string; phrase: string; why: string }
export interface Msg { from: 'them' | 'me'; text: string; flags?: Flag[] }
export interface Thread { id: string; name: string; handle: string; relation: Relation; color: string; flagged: boolean; request: boolean; msgs: Msg[]; preview: string }
export const THREADS: Thread[] = [
  { id:'t1', name:'user_88213', handle:'@user_88213', relation:'stranger', color:'#64748b', flagged:true, request:true, preview:'hey cutie 😏',
    msgs:[
      {from:'them',text:'hey cutie 😏',flags:[{id:'t1-cutie',phrase:'hey cutie 😏',why:'A sexualised opener from someone you have never met.'}]},
      {from:'them',text:'saw ur ig stories, ur so hot in ur pics leh',flags:[{id:'t1-hot',phrase:'ur so hot',why:'Comments about your body from a stranger are unwanted sexual attention, and often a warm-up for a request.'}]},
      {from:'them',text:'add me on tele, then send me a pic so i know ur real. dont tell anyone ok?',flags:[
        {id:'t1-tele',phrase:'add me on tele',why:'Moving you to a more private app like Telegram makes the chat harder for others to see or for the platform to act on.'},
        {id:'t1-pic',phrase:'send me a pic',why:'A stranger asking for photos is a classic warning sign, especially this early.'},
        {id:'t1-real',phrase:'so i know ur real',why:'A made-up reason to make the request sound normal. You do not have to prove anything.'},
        {id:'t1-secret',phrase:'dont tell anyone',why:'Secrecy requests isolate you. Safe people do not need you to keep secrets.'}]},
    ] },
  { id:'t2', name:'Jamie', handle:'@jamie.tan', relation:'friend', color:'#D677A8', flagged:false, request:false, preview:'eh u coming for study sesh later?',
    msgs:[{from:'them',text:'eh u coming for study sesh later?'},{from:'me',text:'can, i chope seat for u'},{from:'them',text:'shiok, legend 🙏'}] },
  { id:'t4', name:'Rina (new classmate)', handle:'@rina.k', relation:'follower', color:'#20B8A5', flagged:false, request:true, preview:'Hi! Can I add you to the Y2 project tele group?',
    msgs:[{from:'them',text:'Hi! Can I add you to the Y2 project tele group? 😊'}] },
  { id:'t3', name:'n1ght.v1b3s_7', handle:'@n1ght.v1b3s_7', relation:'stranger', color:'#7c3aed', flagged:true, request:true, preview:'its me again 🙂',
    msgs:[
      {from:'them',text:'its me again 🙂 u blocked me?? rude sia',flags:[{id:'t3-rude',phrase:'u blocked me?? rude',why:'Guilt-tripping you for setting a boundary. Blocking someone is never rude.'}]},
      {from:'them',text:'dont like that la. just one pic and i will leave u alone',flags:[
        {id:'t3-one',phrase:'just one pic',why:'"Just one" tries to make a big ask sound small. It rarely ends at one.'},
        {id:'t3-leave',phrase:'i will leave u alone',why:'Offering to stop only if you comply is pressure, not a deal.'}]},
    ] },
]
export const FLAG_COUNT: Record<string, number> = Object.fromEntries(THREADS.map(t => [t.id, t.msgs.reduce((n, m) => n + (m.flags?.length ?? 0), 0)]))

/** Reply choices for the stranger threads. kind 'stop' never sends: it opens a pause card instead.
 *  `hides`: ids of replies that no longer make sense once this one has been sent. */
export interface Reply { id: string; text: string; kind: 'good' | 'meh' | 'stop'; them?: string; title: string; body: string; limit?: string; hides?: string[] }
export const REPLIES: Record<string, Reply[]> = {
  t1: [
    { id:'no', text:'Not interested. Please stop messaging me.', kind:'good', them:'whatever, so boring one', title:'Clear and done', body:'A short, clear no is enough. You don\'t owe an explanation or a second reply.', limit:'They may push back, like here. You can stop replying and use block or report.' },
    { id:'who', text:'who is this?', kind:'meh', hides:['lol'], them:'a fan lor 😏 send that pic then i tell u', title:'Replying keeps it going', body:'Being curious is natural, but a reply tells them you\'re engaged and gives them another chance to push.' },
    { id:'lol', text:'haha thanks 😅', kind:'meh', them:'so send one la 😏', title:'Polite can be read as a yes', body:'Being polite to avoid awkwardness is really common. But they may read it as an opening. You never have to be nice to someone pressuring you.' },
    { id:'send', text:'ok fine, sending one 📷', kind:'stop', title:'', body:'' },
  ],
  t3: [
    { id:'no', text:'Stop contacting me. I\'m reporting this account.', kind:'good', title:'Boundary stated', body:'Naming the boundary and the consequence is clear and firm. Now follow through: report, then block.', limit:'They may just make another account. That is a platform design problem, not your failure.' },
    { id:'why', text:'why are you doing this', kind:'meh', them:'cos ur cute mah. one pic and im gone', title:'You don\'t need their reasons', body:'Asking why invites more pressure. Their reasons don\'t change your answer.' },
    { id:'send', text:'fine, just one', kind:'stop', title:'', body:'' },
  ],
}
/** `warning` (kind 'warning' only) is shown first; `text` is the post itself, revealed by "View post". */
export interface Post { id: string; user: string; color: string; text: string; warning?: string; tag?: string; kind: 'school' | 'selfie' | 'promo' | 'discussion' | 'warning'; likes: number }
export const POSTS: Post[] = [
  { id:'p1', user:'Mei · NP campus life', color:'#20B8A5', kind:'school', text:'Orientation week done! Thanks to everyone who helped set up the booths ☀️', tag:'School activity', likes:84 },
  { id:'p2', user:'Jamie Tan', color:'#D677A8', kind:'selfie', text:'Group selfie after the hackathon. We did not win, we did eat well.', tag:'Group photo', likes:132 },
  { id:'p3', user:'Kopi & Co.', color:'#FF8066', kind:'promo', text:'1-for-1 iced latte this week with your student card.', tag:'Promoted', likes:12 },
  { id:'p4', user:'NP Study Spots', color:'#8B72D9', kind:'discussion', text:'Poll: Best study spot on campus? Library or Level 4 lounge? Tell us why in the comments.', tag:'Public discussion', likes:57 },
  { id:'p5', user:'Safe Spaces SG', color:'#f59e0b', kind:'warning', warning:'This post shares young people\'s experiences of online sexual harassment, and where they found support.',
    text:'"A stranger kept sending me sexual messages even after I said no. I thought I had to deal with it alone. Telling one friend made it feel so much smaller." (shared anonymously, 19)\n\nIf something like this is happening to you: you\'re not overreacting, and it\'s not your fault. You can block, report, and talk to someone you trust. 💛 Support links in our bio.', tag:'Content warning', likes:9 },
]
/** A post that reshares a classmate's private photo. Appears from stage 3. The image is never shown. */
export const LEAK_POST = { user:'y2.tea.spill', color:'#e11d48', text:'lol who is this 👀 someone\'s private pic from the Y2 group chat', comment:{ who:'kai_lim', text:'isnt that rina from y2 😂😂' }, likes:241 }

export interface Comment { id: string; who: string; relation: Relation; text: string; creepy?: boolean }
export const MY_COMMENTS: Comment[] = [
  { id:'c1', who:'Jamie', relation:'friend', text:'Great shot! 🔥' },
  { id:'c2', who:'Rina', relation:'follower', text:'Congrats on the project!' },
  { id:'c3', who:'anon_4421', relation:'stranger', text:'nice pic 😏 dm me', creepy:true },
  { id:'c4', who:'xx_v3n0m', relation:'stranger', text:'u should post more pics like this 😏🔥', creepy:true },
]
export interface Detail { id: string; label: string; value: string; tells: string; doesnt: string }
export const PROFILE_DETAILS: Record<string, Detail[]> = {
  t1: [
    { id:'age', label:'Account age', value:'Created 2 days ago', tells:'New accounts are easy to create again and again, and are common in repeat contact.', doesnt:'Plenty of genuine people join new. Age alone does not prove bad intent.' },
    { id:'bio', label:'Profile description', value:'"just vibing 🌙" · no name, no school', tells:'Little identifying information means there is little accountability.', doesnt:'Many people keep private details off their profile for good reasons.' },
    { id:'pub', label:'Limited public information', value:'0 posts · 3 followers · profile picture is a stock image', tells:'A stock photo and no posts can mean the profile is not what it appears.', doesnt:'This is a hint, not proof. Do not judge someone by how their profile looks.' },
    { id:'act', label:'Recent activity', value:'Sent message requests to 41 accounts today', tells:'Contacting many people quickly is a pattern some platforms look for.', doesnt:'You usually cannot see this on a real platform. Here it is shown to explain the behaviour.' },
    { id:'hist', label:'Message history', value:'Asked for a photo, asked you to keep it secret', tells:'Behaviour matters more than appearance. Requests for photos and for secrecy are warning signs.', doesnt:'One message does not prove everything about a person. You still can say no and use the controls.' },
  ],
}

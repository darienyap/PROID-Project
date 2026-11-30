export type Relation = 'stranger' | 'follower' | 'friend'
export interface Msg { from: 'them' | 'me'; text: string }
export interface Thread { id: string; name: string; handle: string; relation: Relation; color: string; flagged: boolean; request: boolean; msgs: Msg[]; preview: string }
export const THREADS: Thread[] = [
  { id:'t1', name:'user_88213', handle:'@user_88213', relation:'stranger', color:'#64748b', flagged:true, request:true, preview:'hey cutie 😏',
    msgs:[{from:'them',text:'hey cutie 😏'},{from:'them',text:'ur so hot in ur pics'},{from:'them',text:'send me a pic so i know ur real. dont tell anyone ok?'}] },
  { id:'t2', name:'Jamie', handle:'@jamie.tan', relation:'friend', color:'#D677A8', flagged:false, request:false, preview:'are you coming to the study session later?',
    msgs:[{from:'them',text:'are you coming to the study session later?'},{from:'me',text:'yep, saving you a seat'},{from:'them',text:'legend 🙏'}] },
  { id:'t4', name:'Rina (new classmate)', handle:'@rina.k', relation:'follower', color:'#20B8A5', flagged:false, request:true, preview:'Hi! Adding you to the Y2 project chat. Is that ok?',
    msgs:[{from:'them',text:'Hi! Adding you to the Y2 project chat. Is that ok?'}] },
  { id:'t3', name:'n1ght.v1b3s_7', handle:'@n1ght.v1b3s_7', relation:'stranger', color:'#7c3aed', flagged:true, request:true, preview:'its me again 🙂',
    msgs:[{from:'them',text:'its me again 🙂 u blocked me?? rude'},{from:'them',text:'dont be like that. just one pic and i will leave u alone'}] },
]
export interface Post { id: string; user: string; color: string; text: string; tag?: string; kind: 'school' | 'selfie' | 'promo' | 'discussion' | 'warning'; likes: number }
export const POSTS: Post[] = [
  { id:'p1', user:'Mei · NP campus life', color:'#20B8A5', kind:'school', text:'Orientation week done! Thanks to everyone who helped set up the booths ☀️', tag:'School activity', likes:84 },
  { id:'p2', user:'Jamie Tan', color:'#D677A8', kind:'selfie', text:'Group selfie after the hackathon. We did not win, we did eat well.', tag:'Group photo', likes:132 },
  { id:'p3', user:'Kopi & Co.', color:'#FF8066', kind:'promo', text:'1-for-1 iced latte this week with your student card.', tag:'Promoted', likes:12 },
  { id:'p4', user:'NP Study Spots', color:'#8B72D9', kind:'discussion', text:'Poll: Best study spot on campus? Library or Level 4 lounge? Tell us why in the comments.', tag:'Public discussion', likes:57 },
  { id:'p5', user:'Safe Spaces SG', color:'#f59e0b', kind:'warning', text:'Content warning: this post discusses online harassment experiences. Tap to view.', tag:'Content warning', likes:9 },
]
export interface Comment { id: string; who: string; relation: Relation; text: string }
export const MY_COMMENTS: Comment[] = [
  { id:'c1', who:'Jamie', relation:'friend', text:'Great shot! 🔥' },
  { id:'c2', who:'Rina', relation:'follower', text:'Congrats on the project!' },
  { id:'c3', who:'anon_4421', relation:'stranger', text:'nice pic 😏 dm me' },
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

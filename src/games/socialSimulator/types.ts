export type MsgReq = 'everyone' | 'followers' | 'off'
export type Who = 'everyone' | 'followers' | 'off'
export type TagSet = 'everyone' | 'followers' | 'none'
export interface Settings { profilePrivate: boolean; msgReq: MsgReq; comment: Who; tag: TagSet; sensitive: boolean; restrictUnknown: boolean }
export const DEFAULTS: Settings = { profilePrivate: false, msgReq: 'everyone', comment: 'everyone', tag: 'everyone', sensitive: false, restrictUnknown: false }
export type Status = 'open' | 'blocked' | 'restricted' | 'reported' | 'ignored'
export type Screen = 'feed' | 'messages' | 'alerts' | 'me' | 'settings' | `thread:${string}` | `profile:${string}`
export interface Coach { title: string; body: string; limit?: string }
export type AchId = 'like' | 'spot1' | 'firmno' | 'pause' | 'boundary' | 'report' | 'detective' | 'lab' | 'fortress' | 'cleaner' | 'upstander' | 'spot2'
export const ACHIEVEMENTS: { id: AchId; label: string; emoji: string; pts: number; hint: string }[] = [
  { id:'like', label:'Good vibes', emoji:'💛', pts:10, hint:'Like a post. Most of the internet is fine.' },
  { id:'spot1', label:'Red flag spotter', emoji:'🚩', pts:30, hint:'Find all 5 red flags in user_88213\'s messages.' },
  { id:'firmno', label:'Firm no', emoji:'✋', pts:20, hint:'Send a clear "no" to a stranger.' },
  { id:'pause', label:'Pause power', emoji:'⏸️', pts:20, hint:'Stop and think when you feel pressured.' },
  { id:'boundary', label:'Boundary set', emoji:'🧱', pts:20, hint:'Block or restrict an account.' },
  { id:'report', label:'Reporter', emoji:'🚨', pts:20, hint:'Report an unwanted message.' },
  { id:'detective', label:'Profile detective', emoji:'🔍', pts:20, hint:'Check all 5 profile details.' },
  { id:'lab', label:'Privacy tinkerer', emoji:'🧪', pts:20, hint:'Change 3 settings in the Privacy Lab.' },
  { id:'fortress', label:'Fortress mode', emoji:'🏰', pts:30, hint:'Turn on every protection at once.' },
  { id:'cleaner', label:'Comment cleaner', emoji:'🧹', pts:20, hint:'Hide or report a creepy comment on your post.' },
  { id:'upstander', label:'Upstander', emoji:'🦸', pts:40, hint:'Report the leaked photo post AND check on the person in it.' },
  { id:'spot2', label:'Pattern spotter', emoji:'🧩', pts:30, hint:'Find all 3 red flags from the second account.' },
]
export const MAX_POINTS = ACHIEVEMENTS.reduce((s, a) => s + a.pts, 0)
export type CommentAct = 'hidden' | 'reported'
export interface LeakState { reported: boolean; checked: boolean }
export type Pick5 = 'filters' | 'repeat' | 'reporting' | 'defaults' | 'ncii'
export const PICKS: { id: Pick5; label: string; blurb: string }[] = [
  { id:'filters', label:'Stronger unsolicited explicit-message filters', blurb:'Likely unwanted sexual messages are hidden behind a warning by default.' },
  { id:'repeat', label:'Better controls against repeat contact', blurb:'New accounts that look like a blocked account are held for review.' },
  { id:'reporting', label:'More accessible reporting functions', blurb:'A visible one-tap Report with clear categories, instead of a buried menu.' },
  { id:'defaults', label:'Improved default safety settings', blurb:'New accounts start private, with limited message requests and comments.' },
  { id:'ncii', label:'Better safeguards against non-consensual intimate-image sharing', blurb:'Reported intimate images are blocked from being re-shared, with a fast takedown route.' },
]
export const SETTING_HELP: Record<string, { help: string; limit: string }> = {
  profilePrivate_true: { help:'Only approved followers can see your posts. Strangers see a locked profile.', limit:'Your name and profile photo may still be visible, and followers you approve can still screenshot or share.' },
  profilePrivate_false: { help:'Anyone can view your posts, which makes it easy to find you, and easy to misuse your photos.', limit:'Public profiles are fine for some people. It is a trade-off between reach and control.' },
  msgReq_everyone: { help:'Anyone can send you a message request, including strangers and anonymous accounts.', limit:'This is the most open setting, which is why unwanted requests can reach you.' },
  msgReq_followers: { help:'Only people who follow you can send requests. Strangers are filtered out before they reach you.', limit:'A stranger can still follow you first. It reduces contact but does not remove the risk.' },
  msgReq_off: { help:'Only people you already chat with can message you. New requests are not delivered.', limit:'You may miss genuine messages from new classmates or colleagues.' },
  comment_everyone: { help:'Anyone can comment on your posts.', limit:'Open comments can invite unwanted sexual remarks from strangers.' },
  comment_followers: { help:'Only your followers can comment. Comments from strangers disappear from your posts.', limit:'Anyone who follows you can still comment, and anonymous accounts can follow too.' },
  comment_off: { help:'Comments are turned off completely.', limit:'It removes harassment risk in comments, and also friendly comments.' },
  tag_everyone: { help:'Anyone can tag you in posts, and tagged posts appear in your alerts.', limit:'Others can link your name to content you did not choose.' },
  tag_followers: { help:'Only followers can tag you. Other tags are blocked from your alerts.', limit:'Followers can still tag you, and the content may still exist on their profile.' },
  tag_none: { help:'Nobody can tag you.', limit:'You will not get notified about posts that mention you, which may include harmless ones.' },
  sensitive_true: { help:'Messages and posts that look sexually explicit or suggestive are blurred until you choose to view them.', limit:'Filters can miss things and sometimes hide harmless content. They do not remove it.' },
  sensitive_false: { help:'Messages from strangers show in full, including suggestive ones.', limit:'You have to see the content before deciding what to do about it.' },
  restrictUnknown_true: { help:'Requests from accounts you do not know go into a separate Hidden requests folder.', limit:'The messages still exist, and you may check the folder, but they no longer interrupt you.' },
  restrictUnknown_false: { help:'Requests from unknown accounts appear alongside others.', limit:'Easy to miss genuine requests, and easy to be surprised by unwanted ones.' },
}

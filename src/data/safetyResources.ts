export interface Resource { id:string; name:string; url:string; kind:'Emotional support'|'Online platform reporting'|'Government reporting'|'Police reporting'|'Educational guidance'; blurb:string; note:string; color:string }
export const RESOURCES: Resource[] = [
  { id:'platform', name:'Platform reporting tools', url:'', kind:'Online platform reporting', color:'#20B8A5',
    blurb:'Every platform has report, block and restrict tools for messages, posts and accounts that break its rules.',
    note:'Usually the first step for harassment. Outcomes and speed differ by platform and are never guaranteed.' },
  { id:'osc', name:'Online Safety Commission (OSC)', url:'https://www.osc.gov.sg/', kind:'Government reporting', color:'#8B72D9',
    blurb:'Singapore\'s government body for online harms. It can direct that harmful content be removed or accounts restricted.',
    note:'Rules differ by harm type. Intimate image abuse can be reported directly. Online harassment and stalking generally need a platform report first, then OSC if the platform does not respond adequately within 24 hours. Check osc.gov.sg for current rules.' },
  { id:'spf', name:'Singapore Police Force', url:'https://www.police.gov.sg/', kind:'Police reporting', color:'#5B9BF0',
    blurb:'For suspected criminal conduct or serious threats, such as sextortion. In immediate danger, call 999.',
    note:'The right route depends on the situation. Police reports are not anonymous in the way a platform report might be.' },
  { id:'she', name:'SHECARES@SCWO', url:'https://www.she.org.sg/', kind:'Emotional support', color:'#D677A8',
    blurb:'Practical and emotional support for people affected by online harms, including help with next steps.',
    note:'A support service, not a reporting authority. It does not file reports on your behalf unless you ask for help doing so.' },
  { id:'aware', name:'AWARE Sexual Assault Care Centre', url:'https://sacc.aware.org.sg/', kind:'Emotional support', color:'#F2B84B',
    blurb:'Support for people affected by sexual harassment and sexual violence.',
    note:'A support service, not a reporting authority. Check the site for current helpline hours.' },
  { id:'dfl', name:'Digital for Life', url:'https://www.digitalforlife.gov.sg/', kind:'Educational guidance', color:'#7BC96F',
    blurb:'Government-led movement with tips and resources for healthier digital habits.',
    note:'Educational only. It is not a reporting channel or a counselling service.' },
]
export const DIFFS = [
  { t:'Emotional support', d:'Someone to listen and help you cope. Does not remove content or investigate.', c:'#D677A8' },
  { t:'Online platform reporting', d:'Flags content or accounts to the platform that hosts them. Can lead to removal or account action, not guaranteed.', c:'#20B8A5' },
  { t:'Government reporting', d:'Asking an authority such as the OSC to act. It can direct removal or restriction where its criteria are met.', c:'#8B72D9' },
  { t:'Police reporting', d:'For suspected crimes or serious threats. Can start an investigation.', c:'#5B9BF0' },
  { t:'Educational guidance', d:'Information to understand risks and options. Not advice for your specific case.', c:'#7BC96F' },
]

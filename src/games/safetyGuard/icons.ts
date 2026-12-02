import {
  Flag, Landmark, Siren, HeartHandshake, HandHeart, GraduationCap, MessageSquareWarning, ShieldAlert, ImageOff, ScanFace,
  UserRoundX, CircleHelp, Footprints, MapPin, ClipboardList, RefreshCw, BadgeCheck, Hourglass, CircleAlert, Info, type LucideIcon,
} from 'lucide-react'

/** Visual helpers for Safety Guard so each case, route and outcome is recognisable at a glance. */
export const RES_ICON: Record<string, LucideIcon> = { platform: Flag, osc: Landmark, spf: Siren, she: HeartHandshake, aware: HandHeart, dfl: GraduationCap }
export const KIND_ICON: Record<string, LucideIcon> = {
  'Emotional support': HeartHandshake, 'Online platform reporting': Flag, 'Government reporting': Landmark,
  'Police reporting': Siren, 'Educational guidance': GraduationCap,
}
export const CASE_STYLE: Record<string, { Icon: LucideIcon; color: string }> = {
  harassment: { Icon: MessageSquareWarning, color: '#FF8066' },
  sextortion: { Icon: ShieldAlert, color: '#8B72D9' },
  ncii: { Icon: ImageOff, color: '#D677A8' },
  deepfake: { Icon: ScanFace, color: '#20B8A5' },
}
export const NAV_ICON: Record<string, LucideIcon> = { harass: MessageSquareWarning, sext: ShieldAlert, ncii: ImageOff, deepfake: ScanFace, groom: UserRoundX }
export const TOPIC_ICON: Record<string, LucideIcon> = { kind: CircleHelp, steps: Footprints, where: MapPin, info: ClipboardList, fails: RefreshCw }
export const OUTCOME_ICON: Record<string, LucideIcon> = { A: BadgeCheck, B: Hourglass, C: CircleAlert }
export const iconFor = (map: Record<string, LucideIcon>, key: string): LucideIcon => map[key] ?? Info

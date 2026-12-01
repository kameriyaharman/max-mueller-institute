import {
  Layers, Monitor, Users, UserCheck, CalendarCheck, GraduationCap, Briefcase, Wrench, School, BookOpen,
  Headphones, PenLine, Mic, Languages, FileText, ClipboardCheck, Target, CircleCheck, Award, Globe, Clock,
  MapPin, Phone, Mail, Star, Sparkles, MessageCircle, Rocket, Heart, Lightbulb, Video, BadgeCheck, ShieldCheck,
  Plane, Building2, Trophy, Stethoscope, Baby,
} from 'lucide-react';

const MAP = {
  layers: Layers, monitor: Monitor, users: Users, 'user-check': UserCheck, calendar: CalendarCheck,
  graduation: GraduationCap, briefcase: Briefcase, wrench: Wrench, school: School, book: BookOpen,
  headphones: Headphones, pen: PenLine, mic: Mic, type: Languages, languages: Languages, file: FileText,
  clipboard: ClipboardCheck, target: Target, check: CircleCheck, award: Award, globe: Globe, clock: Clock,
  'map-pin': MapPin, phone: Phone, mail: Mail, star: Star, sparkles: Sparkles, chat: MessageCircle,
  rocket: Rocket, heart: Heart, lightbulb: Lightbulb, video: Video, badge: BadgeCheck, shield: ShieldCheck,
  plane: Plane, building: Building2, trophy: Trophy, stethoscope: Stethoscope, baby: Baby,
};

export default function Icon({ name, size = 20, strokeWidth = 1.9, className }) {
  const C = MAP[name] || CircleCheck;
  return <C size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}

import {
  createIcons,
  ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, AtSign, AudioLines, Bell, Brain, BrainCircuit, Camera, ChevronLeft,
  ChevronRight, Clapperboard, CloudSun, Cpu, Database, Ear, Eraser, Hand, Hourglass, Images, LayoutGrid, Mail, Menu,
  Mic, Monitor, MonitorSmartphone, Moon, MousePointerClick, PersonStanding, Phone, PhoneCall, Play, Pause, RotateCw,
  ScanFace, ShieldCheck, Shirt, Shuffle, Smile, Sparkles, Sun, Trash, UserRound, Users, WandSparkles, X, Zap, Lock,
  FileText, Send, Copy, Check,
} from 'lucide';

/** Faqat ishlatiladigan Lucide ikonlari (tree-shaking uchun ro'yxat aniq). */
const ICONS = {
  ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, AtSign, AudioLines, Bell, Brain, BrainCircuit, Camera, ChevronLeft,
  ChevronRight, Clapperboard, CloudSun, Cpu, Database, Ear, Eraser, Hand, Hourglass, Images, LayoutGrid, Mail, Menu,
  Mic, Monitor, MonitorSmartphone, Moon, MousePointerClick, PersonStanding, Phone, PhoneCall, Play, Pause, RotateCw,
  ScanFace, ShieldCheck, Shirt, Shuffle, Smile, Sparkles, Sun, Trash, UserRound, Users, WandSparkles, X, Zap, Lock,
  FileText, Send, Copy, Check,
};

export function hydrateIcons(root: Document | HTMLElement = document): void {
  createIcons({ icons: ICONS, attrs: { 'stroke-width': 1.75, 'aria-hidden': 'true' }, ...(root instanceof HTMLElement ? { root } : {}) } as Parameters<typeof createIcons>[0]);
}

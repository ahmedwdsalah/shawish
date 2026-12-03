import {
  Activity, Add, Alarm, AlertCircle, ArrowLeft, ArrowRight, ArrowSwapHorizontal,
  Award, Bell, BellOff, Bookmark, BranchDown, Briefcase, Building, Calendar,
  Call, Camera, Card, ChartBar, ChatDots, ChatRoundDots, Check, CheckCircle,
  CheckRead, CheckSquare, ChevronDown, ChevronLeft, ChevronRight,
  CloseCircle, CloudUpload, Document, DocumentText, Files, Edit, Eye,
  EyeOff, File, Filter, FolderOpen, Gallery, Gauge, GraduationCap, Grid, HelpCircle,
  Home, Hourglass, Inbox, InfoCircle, Key, List, Location, Lock, Logout, Radio, Envelope, EnvelopeUnread,
  Map, Menu, Minus, Refresh, Search, Settings, ShieldCheck, Sliders, User, Users, X,
} from 'reicon-react-native';
import type { IconProps } from 'reicon-react-native/createIcon';
import { useIsRTL } from '@/i18n/use-locale';

const icons = {
  add: Add, 'alarm-outline': Alarm, 'albums-outline': Gallery,
  'alert-circle-outline': AlertCircle, 'arrow-back': ArrowLeft, 'arrow-forward': ArrowRight,
  bookmark: Bookmark, 'bookmark-outline': Bookmark, 'briefcase-outline': Briefcase,
  'business-outline': Building, 'calendar-outline': Calendar, 'call-outline': Call,
  'camera-outline': Camera, 'chatbubble-ellipses': ChatRoundDots, 'chatbubble-ellipses-outline': ChatRoundDots,
  'chatbubble-outline': ChatDots, checkbox: CheckSquare, 'checkbox-outline': CheckSquare,
  checkmark: Check, 'checkmark-circle': CheckCircle, 'checkmark-circle-outline': CheckCircle,
  'checkmark-done': CheckRead, 'chevron-back': ChevronLeft, 'chevron-forward': ChevronRight,
  'chevron-down': ChevronDown, close: X, 'close-circle': CloseCircle,
  'cloud-upload-outline': CloudUpload, 'create-outline': Edit, 'document-attach-outline': File,
  'document-outline': Document, 'document-text': DocumentText, 'document-text-outline': DocumentText,
  'documents-outline': Files, 'ellipse-outline': Radio, 'eye-outline': Eye, 'eye-off-outline': EyeOff,
  'file-tray-outline': Inbox, 'folder-open': FolderOpen, 'folder-open-outline': FolderOpen,
  funnel: Filter, 'funnel-outline': Filter, 'git-branch-outline': BranchDown,
  'git-compare-outline': ArrowSwapHorizontal, grid: Grid, 'grid-outline': Grid,
  'help-buoy-outline': HelpCircle, home: Home, 'home-outline': Home, 'hourglass-outline': Hourglass,
  'id-card-outline': Card, 'image-outline': Gallery, 'images-outline': Gallery,
  'information-circle-outline': InfoCircle, 'key-outline': Key, 'list-outline': List,
  'location-outline': Location, 'lock-closed-outline': Lock, 'log-out-outline': Logout,
  'logo-whatsapp': ChatDots, 'mail-outline': Envelope, 'mail-unread-outline': EnvelopeUnread, 'map-outline': Map,
  menu: Menu, 'notifications-off-outline': BellOff, 'notifications-outline': Bell,
  options: Sliders, 'options-outline': Sliders, people: Users, 'people-outline': Users,
  'person-outline': User, 'pulse-outline': Activity, refresh: Refresh, remove: Minus,
  'ribbon-outline': Award, school: GraduationCap, 'school-outline': GraduationCap,
  search: Search, 'search-outline': Search, 'settings-outline': Settings,
  'shield-checkmark-outline': ShieldCheck, speedometer: Gauge, 'speedometer-outline': Gauge,
  'stats-chart': ChartBar, 'stats-chart-outline': ChartBar, 'swap-horizontal': ArrowSwapHorizontal,
  'sync-outline': Refresh,
} as const;

function Icon({ name, ...props }: IconProps & { name: keyof typeof icons }) {
  const isRTL = useIsRTL();
  const mirrored = { 'arrow-back': 'arrow-forward', 'arrow-forward': 'arrow-back', 'chevron-back': 'chevron-forward', 'chevron-forward': 'chevron-back' } as const;
  const resolvedName = isRTL && name in mirrored ? mirrored[name as keyof typeof mirrored] : name;
  const Component = icons[resolvedName];
  return <Component {...props} weight={['bookmark', 'chatbubble-ellipses', 'checkbox', 'checkmark-circle', 'document-text', 'folder-open', 'funnel', 'grid', 'home', 'options', 'people', 'school', 'speedometer', 'stats-chart'].includes(name) ? 'Filled' : 'Outline'} />;
}

export const Reicon = Object.assign(Icon, { glyphMap: icons });

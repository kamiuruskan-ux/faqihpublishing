const { JSDOM } = require('jsdom');
const dom = new JSDOM();
const window = dom.window;

const icons = [
  'AlertCircle', 'ArrowLeft', 'ArrowRight', 'ArrowUpDown', 'Award', 'BookOpen', 'Calculator', 'Calendar', 
  'Check', 'CheckCircle', 'CheckCircle2', 'ChevronDown', 'ChevronLeft', 'ChevronRight', 'ChevronUp', 'Clock', 
  'Copy', 'DollarSign', 'Download', 'ExternalLink', 'Eye', 'FileText', 'Filter', 'Heart', 'HelpCircle', 'Key', 
  'KeyRound', 'Lock', 'Mail', 'MapPin', 'MessageCircle', 'Phone', 'QrCode', 'Search', 'Send', 'ShieldCheck', 
  'ShoppingBag', 'ShoppingCart', 'Sparkles', 'Star', 'Tag', 'User', 'Users', 'X', 'Layout', 'MessageSquare', 
  'FileCheck2', 'Edit', 'Target', 'BrainCircuit', 'Loader2', 'CreditCard', 'FileSpreadsheet', 'Upload', 
  'RefreshCw', 'Package', 'Sliders', 'LayoutDashboard', 'Palette', 'RotateCcw', 'Type', 'FileCode', 
  'ShieldAlert', 'BookMarked', 'ListOrdered', 'GripVertical', 'ArrowUp', 'ArrowDown', 'EyeOff', 'Printer', 'Truck'
];

for (const icon of icons) {
  if (window[icon] !== undefined) {
    console.log(`${icon} is defined in JSDOM:`, typeof window[icon]);
  }
}

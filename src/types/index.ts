export type Language = 'en' | 'ta';

export type CategoryId =
  | 'education'
  | 'pdf'
  | 'image'
  | 'finance'
  | 'productivity'
  | 'language'
  | 'technology'
  | 'travel'
  | 'accessibility'
  | 'daily';

export type AppPage =
  | { view: 'home' }
  | { view: 'all-tools'; category?: CategoryId }
  | { view: 'categories' }
  | { view: 'about' }
  | { view: 'privacy' }
  | { view: 'contact' }
  | { view: 'tool'; toolId: string };

export interface BilingualText {
  en: string;
  ta: string;
}

export interface CategoryMeta {
  id: CategoryId;
  name: BilingualText;
  description: BilingualText;
  iconName: string;
  accentColor: 'blue' | 'violet' | 'indigo' | 'emerald' | 'amber' | 'sky' | 'rose' | 'teal' | 'cyan' | 'orange';
}

export interface ToolMeta {
  id: string;
  category: CategoryId;
  name: BilingualText;
  description: BilingualText;
  instructions: BilingualText;
  keywords: string[];
  iconName: string;
  popular?: boolean;
  featured?: boolean;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

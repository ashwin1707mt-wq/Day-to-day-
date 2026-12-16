export type Language = 'en' | 'ta';

export type CategoryId =
  | 'daily-productivity'
  | 'calculators-converters'
  | 'education'
  | 'ai-smart'
  | 'image'
  | 'pdf'
  | 'text-writing'
  | 'finance'
  | 'developer'
  | 'travel'
  | 'security'
  | 'health'
  | 'surveys';

export type ToolAudience = 'general' | 'women' | 'men';

export type ToolSortOption =
  | 'featured'
  | 'most-used'
  | 'recently-added'
  | 'alpha-asc'
  | 'alpha-desc';

export type AppPage =
  | { view: 'home' }
  | { view: 'all-tools'; category?: CategoryId; audience?: ToolAudience }
  | { view: 'categories' }
  | { view: 'about' }
  | { view: 'privacy' }
  | { view: 'contact' }
  | { view: 'tool'; toolId: string }
  | { view: 'survey'; surveyId: string };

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
  audience?: ToolAudience;
  name: BilingualText;
  description: BilingualText;
  instructions: BilingualText;
  keywords: string[];
  iconName: string;
  popular?: boolean;
  featured?: boolean;
  addedOrder?: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

import type { MenuSectionKeyType } from '@pickle-eight/core/menu/menu.type';
import type { LucideIcon } from 'lucide-react';
import type { ComponentType } from 'react';

export type FeatureItemType = {
  section: MenuSectionKeyType;
  Icon: ComponentType<{ className?: string }> | LucideIcon;
  href: string;
  label: string;
  description?: string;
  example?: string;
  className?: string;
};

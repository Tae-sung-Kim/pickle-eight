import type { MenuSectionKeyType } from '@pickle-eight/core/menu/menu.type';
import { BACKGROUND_COLORS } from '@/constants/theme.constant';

type ContentWarpperType = {
  className?: string;
  type: MenuSectionKeyType;
  children: React.ReactNode;
};

export function ContentWrapperComponent({
  type,
  children,
}: ContentWarpperType) {
  return <div className={`w-full ${BACKGROUND_COLORS[type]}`}>{children}</div>;
}

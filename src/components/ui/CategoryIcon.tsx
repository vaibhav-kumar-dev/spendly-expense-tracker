import { CATEGORIES } from '../../data/categories';
import type { CategoryId } from '../../types';

const sizes = {
  sm: 'size-8 rounded-xl [&>svg]:size-4',
  md: 'size-10 rounded-xl [&>svg]:size-[18px]',
  lg: 'size-11 rounded-2xl [&>svg]:size-5',
};

export function CategoryIcon({ category, size = 'md' }: { category: CategoryId; size?: keyof typeof sizes }) {
  const { icon: Icon, color } = CATEGORIES[category];
  return (
    <span
      className={`grid shrink-0 place-items-center ${sizes[size]}`}
      style={{ color, backgroundColor: `color-mix(in oklab, ${color} 14%, transparent)` }}
      aria-hidden
    >
      <Icon strokeWidth={2.1} />
    </span>
  );
}

import { cn } from '../../utils/cn.js';

// Баз карточки: скругления, мягкая тень, тёмная тема — в классе .card
export default function Card({ as: Tag = 'div', className, children, ...props }) {
  return (
    <Tag className={cn('card p-5', className)} {...props}>
      {children}
    </Tag>
  );
}

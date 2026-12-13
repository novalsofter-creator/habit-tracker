// Склейка классов: cn('a', condition && 'b') — без лишних пробелов.
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

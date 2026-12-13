import { AnimatePresence, motion } from 'framer-motion';

// Маленький «салют» при выполнении привычки.
// 12 частиц разлетаются из центра кнопки и исчезают.
const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#0ea5e9', '#8b5cf6'];

export default function ConfettiBurst({ show }) {
  const particles = Array.from({ length: 12 });

  return (
    <AnimatePresence>
      {show && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
          {particles.map((_, i) => {
            const angle = (i / particles.length) * Math.PI * 2;
            const distance = 26 + (i % 3) * 8;
            return (
              <motion.span
                key={i}
                className="absolute h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: COLORS[i % COLORS.length] }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{
                  x: Math.cos(angle) * distance,
                  y: Math.sin(angle) * distance,
                  opacity: 0,
                  scale: 0.3,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />
            );
          })}
        </span>
      )}
    </AnimatePresence>
  );
}

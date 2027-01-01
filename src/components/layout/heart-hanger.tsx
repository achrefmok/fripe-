// L'icône des favoris de Friptex : un cœur accroché à un cintre, la pièce qu'on met de côté.
export function HeartHanger({ className, strokeWidth = 1.9 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M10.1 3.6a1.9 1.9 0 1 1 2.8 1.7c-.6.3-.9.7-.9 1.3v2.7" />
      <path d="M12 21.4 4.7 14.3a4.1 4.1 0 0 1 5.8-5.8L12 9.9l1.5-1.4a4.1 4.1 0 0 1 5.8 5.8Z" />
    </svg>
  );
}

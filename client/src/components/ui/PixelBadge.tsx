export function PixelBadge({
  children,
  colorClass = 'text-cyan-300 bg-cyan-500/10',
}: {
  children: React.ReactNode;
  colorClass?: string;
}) {
  return <span className={`pixel-tag ${colorClass}`}>{children}</span>;
}

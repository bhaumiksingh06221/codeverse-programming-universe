export function PageHeader({
  tag,
  title,
  subtitle,
  tagColor = 'text-cyan-300',
}: {
  tag: React.ReactNode;
  title: string;
  subtitle?: string;
  tagColor?: string;
}) {
  return (
    <div>
      <span className={`pixel-tag ${tagColor} mb-2`}>{tag}</span>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">{title}</h1>
      {subtitle && <p className="text-sm text-slate-300 mt-1 max-w-2xl">{subtitle}</p>}
    </div>
  );
}

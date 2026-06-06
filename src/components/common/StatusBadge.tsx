interface StatusBadgeProps {
  text: string;
  color: string;
}

export default function StatusBadge({ text, color }: StatusBadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${color}`}>
      {text}
    </span>
  );
}

export default function BattleLayout({ children }) {
  // No permanent sidebar on the Battle Arena page (Hybrid Arena layout).
  return <div className="flex flex-1 flex-col">{children}</div>;
}

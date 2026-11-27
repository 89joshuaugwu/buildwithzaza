/** Re-mounts on every navigation, giving each route a short fade-up entrance (CSS only). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}

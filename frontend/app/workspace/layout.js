export default function WorkspaceLayout({ children }) {
  // Hybrid Workspace (Option C) renders its own resizable split panels.
  return <div className="flex flex-1 flex-col min-w-0">{children}</div>;
}

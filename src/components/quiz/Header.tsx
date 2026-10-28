import { Link } from "@tanstack/react-router";

export function Header() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5">
      <Link to="/" className="font-display text-2xl font-extrabold tracking-tight">
        Quiz<span className="text-primary">IA</span>
      </Link>
      <nav className="flex gap-1 text-sm font-medium">
        <Link to="/" className="rounded-full px-4 py-2 hover:bg-muted" activeProps={{ className: "bg-secondary" }} activeOptions={{ exact: true }}>Estudar</Link>
        <Link to="/sobre" className="rounded-full px-4 py-2 hover:bg-muted" activeProps={{ className: "bg-secondary" }}>Sobre o projeto</Link>
      </nav>
    </header>
  );
}

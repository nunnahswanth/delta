import { Starburst } from "./Starburst";
import { ThemeToggle } from "./ThemeToggle";

type ShellProps = {
  app: string;
  repo: string;
  tagline: string;
  children: React.ReactNode;
};

export function Shell({ app, repo, tagline, children }: ShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Starburst size={22} />
            <span className="text-[15px] font-bold tracking-tight">Nulo</span>
            <span className="text-muted">/</span>
            <span className="text-[15px] tracking-tight">{app}</span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`https://github.com/nunnahswanth/${repo}`}
              className="nulo-btn h-8 text-[12px]"
              target="_blank"
              rel="noreferrer"
            >
              Source
            </a>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <p className="nulo-label mb-6">{tagline}</p>
        {children}
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 text-[12px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>Nulo {app} · part of the Nulo family of small tools by Nulowanth</span>
          <span>Runs in your browser. Nothing is uploaded.</span>
        </div>
      </footer>
    </div>
  );
}

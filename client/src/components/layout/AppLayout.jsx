import { AmbientBackground } from './AmbientBackground';
import { Navbar } from './Navbar';

export function AppLayout({ children }) {
  return (
    <div className="relative min-h-screen flex flex-col text-[var(--text-graphite)]">
      <AmbientBackground />
      <div className="relative z-10 flex flex-col flex-1">
        <Navbar />
        <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

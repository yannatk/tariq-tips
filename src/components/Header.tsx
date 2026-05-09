import Image from 'next/image';
import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur-sm border-b border-gray-800">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="relative w-8 h-8">
            <Image src="/favicon.svg" alt="Tariq Tips" fill className="object-contain" />
          </div>
          <span className="font-black text-white text-lg tracking-tight">
            Tariq <span className="text-violet-400">Tips</span>
          </span>
        </Link>

        <nav className="flex items-center gap-4">
          <Link
            href="/"
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            Accueil
          </Link>
        </nav>
      </div>
    </header>
  );
}

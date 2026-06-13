import { Moon, Sun, BookMarked } from 'lucide-react'

const MANUAL_URL = 'https://github.com/martinmunozhr/promptpal/blob/main/MANUAL.md'

interface HeaderProps {
  isDark: boolean
  onToggleTheme: () => void
}

export function Header({ isDark, onToggleTheme }: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-40">
      <div className="flex items-center gap-2">
        <img
          src={`${import.meta.env.BASE_URL}lf-logo.png`}
          alt="Laboral Forge"
          className="w-7 h-7 object-contain"
        />
        <span className="font-semibold text-gray-100 text-sm tracking-tight">Laboral Forge</span>
        <span className="text-sm font-semibold text-violet-400 tracking-tight">Promptpal</span>
        <span className="hidden sm:inline text-xs text-gray-500 ml-1">— constructor de prompts</span>
      </div>

      <div className="flex items-center gap-2">
        <span className="hidden md:flex items-center gap-3 text-xs text-gray-600 mr-2">
          <kbd className="px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 font-mono text-[10px]">⌘K</kbd>
          <span className="text-gray-600">plantillas</span>
          <kbd className="px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 font-mono text-[10px]">⌘↵</kbd>
          <span className="text-gray-600">copiar</span>
          <kbd className="px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 font-mono text-[10px]">⌘S</kbd>
          <span className="text-gray-600">guardar</span>
        </span>

        <a
          href={MANUAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 p-2 rounded-lg text-gray-400 hover:text-violet-300 hover:bg-gray-800 transition-colors"
          title="Manual de uso"
        >
          <BookMarked className="w-4 h-4" />
          <span className="hidden sm:inline text-xs font-medium">Manual</span>
        </a>

        <button
          onClick={onToggleTheme}
          className="p-2 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-gray-800 transition-colors"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  )
}

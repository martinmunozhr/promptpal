import { useEffect } from 'react'
import { useLocalStorage } from './useLocalStorage'

export function useTheme(): [boolean, () => void] {
  const [isDark, setIsDark] = useLocalStorage('pf-theme-dark', true)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  const toggle = () => setIsDark(d => !d)

  return [isDark, toggle]
}

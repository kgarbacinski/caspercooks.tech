'use client'

import React, { createContext, useCallback, useContext, useState } from 'react'
import { setFoleyEnabled } from '@/components/sound/paperFoley'

interface SoundContextType {
  soundOn: boolean
  toggleSound: () => void
}

const SoundContext = createContext<SoundContextType>({ soundOn: false, toggleSound: () => {} })

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [soundOn, setSoundOn] = useState(false)

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev
      setFoleyEnabled(next)
      return next
    })
  }, [])

  return <SoundContext.Provider value={{ soundOn, toggleSound }}>{children}</SoundContext.Provider>
}

export function useSound() {
  return useContext(SoundContext)
}

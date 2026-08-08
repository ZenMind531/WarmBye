import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface AnimatedLetterProps {
  char: string
  index: number
  totalChars: number
  scrollYProgress: any
}

export default function AnimatedLetter({ char, index, totalChars, scrollYProgress }: AnimatedLetterProps) {
  const [opacity, setOpacity] = useState(1)
  const charProgress = index / totalChars

  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (v: number) => {
      // Map scroll progress to opacity for this character
      const min = Math.max(0, charProgress - 0.1)
      const max = Math.min(1, charProgress + 0.05)
      let o: number
      if (v < min) o = 0.2
      else if (v > max) o = 1
      else o = 0.2 + ((v - min) / (max - min)) * 0.8
      setOpacity(o)
    })
    return () => unsubscribe()
  }, [charProgress, scrollYProgress])

  return (
    <motion.span style={{ opacity }} className="inline">
      {char === ' ' ? '\u00A0' : char}
    </motion.span>
  )
}

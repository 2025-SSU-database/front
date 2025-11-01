'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  const router = useRouter()

  const handleStart = () => {
    router.push('/login')
  }
  const handleLogin = () => {
    router.push('/login')
  }

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-black/80 backdrop-blur-xl border-b border-white/10'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Image src="/images/logo.png" alt="Zenior" width={40} height={20}/>
          </div>

          {/* Navigation links */}
          <div className="hidden md:flex items-center gap-8">
            <a
              href="#features"
              className="text-gray-300 hover:text-white transition-colors"
            >
              기능
            </a>
            <a
              href="#pricing"
              className="text-gray-300 hover:text-white transition-colors"
            >
              가격
            </a>
            <a
              href="#about"
              className="text-gray-300 hover:text-white transition-colors"
            >
              소개
            </a>
            <a
              href="#contact"
              className="text-gray-300 hover:text-white transition-colors"
            >
              문의
            </a>
          </div>

          {/* CTA buttons */}
          <div className="flex items-center gap-4">
            <button className="hidden sm:block text-gray-300 hover:text-white transition-colors" onClick={handleLogin}>
              로그인
            </button>
            <button 
              className="px-6 py-2 bg-white text-black font-semibold rounded-lg hover:bg-gray-100 transition-all hover:scale-105"
              onClick={handleStart}
            >
              시작하기
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

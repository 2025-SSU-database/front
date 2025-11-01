'use client'

import { useEffect, useRef, useState } from 'react'

interface Feature {
  title: string
  description: string
  icon: string
  gradient: string
}

const features: Feature[] = [
  {
    title: 'AI 기획 분석',
    description: '기획문서를 AI가 자동으로 분석하여 스프린트 단위로 작업을 분해합니다.',
    icon: '🤖',
    gradient: 'from-purple-500/20 to-pink-500/20'
  },
  {
    title: '자동 일정 생성',
    description: '팀 구성원의 역량과 우선순위를 고려한 최적의 스프린트 일정을 생성합니다.',
    icon: '📅',
    gradient: 'from-blue-500/20 to-cyan-500/20'
  },
  {
    title: 'AI Scrum Master',
    description: '일일 스탠드업, 회고, 스프린트 계획 등 스크럼 이벤트를 AI가 주도합니다.',
    icon: '🎯',
    gradient: 'from-green-500/20 to-emerald-500/20'
  },
  {
    title: 'AI Product Owner',
    description: '백로그 우선순위 결정과 스토리 정의를 AI가 자동으로 수행합니다.',
    icon: '💼',
    gradient: 'from-orange-500/20 to-red-500/20'
  },
  {
    title: '실시간 협업',
    description: '팀원들과 실시간으로 소통하며 프로젝트 진행 상황을 공유합니다.',
    icon: '🤝',
    gradient: 'from-violet-500/20 to-purple-500/20'
  },
  {
    title: '인사이트 리포트',
    description: '프로젝트 진행 상황과 팀 퍼포먼스를 분석한 인사이트를 제공합니다.',
    icon: '📊',
    gradient: 'from-yellow-500/20 to-amber-500/20'
  }
]

export default function FeaturesSection() {
  const [visibleCards, setVisibleCards] = useState<number[]>([])
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const cards = Array.from({ length: features.length }, (_, i) => i)
            cards.forEach((index) => {
              setTimeout(() => {
                setVisibleCards((prev) => [...prev, index])
              }, index * 100)
            })
            observer.disconnect()
          }
        })
      },
      { threshold: 0.1 }
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative py-32 bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0a] overflow-hidden"
    >
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-20">
          <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            모든 프로젝트 관리를
          </h2>
          <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            하나의 플랫폼에서
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Zenior의 AI Agent가 프로젝트 관리의 모든 복잡함을 해결합니다
          </p>
        </div>

        {/* Features grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className={`group relative p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all duration-500 hover:scale-105 hover:border-white/20 ${
                visibleCards.includes(index)
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-10'
              }`}
            >
              {/* Gradient overlay */}
              <div
                className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
              />

              {/* Content */}
              <div className="relative z-10">
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-2xl font-bold text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>

              {/* Hover border effect */}
              <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500 to-blue-500 blur-xl opacity-50" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

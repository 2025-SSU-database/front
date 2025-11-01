'use client'

import { useRouter } from 'next/navigation'

export default function CTASection() {
  const router = useRouter()
  return (
    <section className="relative py-32 bg-[#0a0a0a] overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-b from-purple-500/20 via-blue-500/10 to-transparent blur-3xl" />
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem]" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        {/* Main CTA box */}
        <div className="relative p-12 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 backdrop-blur-xl overflow-hidden">
          {/* Glow effect */}
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/30 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/30 rounded-full blur-3xl" />

          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-300">
              프로젝트 관리의 새로운 시작
            </h2>
            <p className="text-xl text-gray-300 mb-10 leading-relaxed">
              지금 바로 Zenior와 함께 AI 기반 스크럼 관리를 경험해보세요
            </p>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button onClick={() => router.push('/login')} className="group relative px-10 py-5 bg-white text-black font-bold rounded-xl overflow-hidden transition-all hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50">
                <span className="relative z-10 text-lg">무료로 시작하기</span>
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 opacity-0 group-hover:opacity-20 transition-opacity" />
              </button>
              <button className="px-10 py-5 bg-white/5 text-white font-bold rounded-xl border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all hover:scale-105">
                <span className="text-lg">영업팀과 상담하기</span>
              </button>
            </div>

            {/* Trust indicators */}
            <div className="mt-10 pt-10 border-t border-white/10">
              <p className="text-sm text-gray-500 mb-4">신뢰받는 파트너들</p>
              <div className="flex flex-wrap justify-center gap-8 items-center opacity-50">
                <div className="text-2xl font-bold text-white">Company A</div>
                <div className="text-2xl font-bold text-white">Company B</div>
                <div className="text-2xl font-bold text-white">Company C</div>
                <div className="text-2xl font-bold text-white">Company D</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <p className="mt-8 text-sm text-gray-500">
          신용카드 불필요 · 5분만에 시작 · 언제든지 해지 가능
        </p>
      </div>
    </section>
  )
}

import Navbar from '@/components/landing/navbar'
import HeroSection from '@/components/landing/hero-section'
import FeaturesSection from '@/components/landing/features-section'
import CTASection from '@/components/landing/cta-section'

const LandingPage = async () => {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0a0a' }}>
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <CTASection />
    </div>
  )
}

export default LandingPage
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Sparkles,
  GitCompareArrows,
  ShieldCheck,
  MessageSquareText,
  RotateCcw,
  TrendingUp,
  CheckCircle2,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import HeroIllustration from '../components/HeroIllustration';
import {
  HOW_IT_WORKS_STEPS,
  PLATFORM_FEATURES,
  EVALUATION_DIMENSIONS,
} from '../data/marketingContent';

const FEATURE_ICONS = {
  'scenario-gen': Sparkles,
  'path-comparison': GitCompareArrows,
  'risk-opportunity': ShieldCheck,
  'ai-assistant': MessageSquareText,
  'decision-replay': RotateCcw,
  'progress-tracking': TrendingUp,
};

export function LandingPage() {
  const navigate = useNavigate();

  const scrollToHowItWorks = () => {
    document.querySelector('#how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F3EFE5] text-[#292C27]">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section id="home" className="pt-12 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E9E4D8] border border-[#DDD7C9] text-xs font-semibold text-[#566445]">
                  <Compass className="w-3.5 h-3.5" />
                  AI-Powered Decision Intelligence Platform
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-[#292C27] leading-[1.1]">
                  Your Decisions.{' '}
                  <span className="text-[#687653]">Multiple Futures.</span>
                </h1>

                <p className="text-base sm:text-lg text-[#77796F] leading-relaxed max-w-xl">
                  Explore different possibilities, simulate outcomes and make important decisions
                  with greater confidence.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => navigate('/register')}
                  >
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={scrollToHowItWorks}
                  >
                    Explore How It Works
                  </Button>
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#77796F]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#687653]" />
                    Career, education & venture paths
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#687653]" />
                    Calm side-by-side trade-off clarity
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <HeroIllustration />
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section
          id="how-it-works"
          className="py-16 sm:py-20 bg-[#E9E4D8]/65 border-y border-[#DDD7C9]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#687653]">
                How It Works
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#292C27]">
                From uncertainty to structured clarity in four steps
              </h2>
              <p className="mt-3 text-base text-[#77796F]">
                Replace scattered notes and second-guessing with a repeatable framework for
                evaluating pivotal life and business crossroads.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs hover:shadow-md hover:border-[#A8B395] transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] font-display text-sm font-bold text-[#687653]">
                      {item.step}
                    </span>
                    <h3 className="mt-5 font-display text-lg font-bold text-[#292C27]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#77796F] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section id="features" className="py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#687653]">
                  Platform Capabilities
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#292C27]">
                  Dedicated modules for thoughtful decisions
                </h2>
              </div>
              <p className="text-sm text-[#77796F] max-w-md">
                Every workspace module focuses on clear assumptions, transparent trade-offs, and
                steady follow-through over time.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {PLATFORM_FEATURES.map((feature) => {
                const Icon = FEATURE_ICONS[feature.id] || Sparkles;
                return (
                  <div
                    key={feature.id}
                    className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs hover:shadow-md hover:border-[#A8B395] transition-all duration-200"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] flex items-center justify-center text-[#687653]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-[#292C27]">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#77796F] leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* EVALUATION FRAMEWORK */}
        <section
          id="dimensions"
          className="py-16 sm:py-20 bg-[#E9E4D8]/65 border-y border-[#DDD7C9]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#687653]">
                  Evaluation Framework
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#292C27]">
                  Compare every future on consistent ground
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-[#77796F]">
                  Create your own decisions and weigh parallel options across clear criteria inside
                  your private workspace.
                </p>
              </div>
              <Button
                variant="secondary"
                size="md"
                onClick={() => navigate('/register')}
                className="self-start md:self-auto"
              >
                Create Your Account
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {EVALUATION_DIMENSIONS.map((dim) => (
                <div
                  key={dim.code}
                  className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs"
                >
                  <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#E9E4D8] text-[#292C27]">
                    {dim.code}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#292C27]">
                    {dim.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#77796F] leading-relaxed">
                    {dim.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ABOUT & CTA SECTION */}
        <section id="about" className="py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-[#292C27] text-[#F3EFE5] rounded-2xl p-8 sm:p-12 lg:p-14 border border-[#3a3e37] shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#A8B395]">
                    About ParallelMe
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight">
                    A calm space to evaluate tomorrow before you commit.
                  </h2>
                  <p className="text-sm sm:text-base text-[#E9E4D8]/85 leading-relaxed max-w-2xl">
                    Important life, education, career, and business decisions rarely come with a
                    single right answer. ParallelMe brings structured scenario modeling,
                    side-by-side comparison, and goal tracking into one focused SaaS platform.
                  </p>
                </div>

                <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => navigate('/register')}
                    className="w-full sm:w-auto lg:w-full"
                  >
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => navigate('/login')}
                    className="w-full sm:w-auto lg:w-full"
                  >
                    Login
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default LandingPage;

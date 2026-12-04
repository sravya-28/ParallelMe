import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';

export function Footer() {
  const scrollToSection = (id) => {
    const el = document.querySelector(id);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#292C27] text-[#F3EFE5] border-t border-[#3a3e37]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <Logo variant="light" showTagline />
            <p className="text-sm text-[#A8B395] leading-relaxed max-w-sm">
              ParallelMe is an AI-powered decision intelligence workspace designed to help you
              structure alternatives, evaluate trade-offs calmly, and track real progress.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A8B395]">
              Product
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="#how-it-works"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('#how-it-works');
                  }}
                  className="text-[#E9E4D8] hover:text-white transition-colors"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#features"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('#features');
                  }}
                  className="text-[#E9E4D8] hover:text-white transition-colors"
                >
                  Platform Features
                </a>
              </li>
              <li>
                <a
                  href="#dimensions"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('#dimensions');
                  }}
                  className="text-[#E9E4D8] hover:text-white transition-colors"
                >
                  Evaluation Framework
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('#about');
                  }}
                  className="text-[#E9E4D8] hover:text-white transition-colors"
                >
                  About ParallelMe
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A8B395]">
              Account
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="text-[#E9E4D8] hover:text-white transition-colors">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-[#E9E4D8] hover:text-white transition-colors">
                  Get Started
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-[#E9E4D8] hover:text-white transition-colors">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A8B395]">
              Domains
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E9E4D8]/85">
              <li>Career Decisions</li>
              <li>Higher Education</li>
              <li>Venture Launches</li>
              <li>Financial Choices</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A8B395]/80">
          <p>© {new Date().getFullYear()} ParallelMe. All rights reserved.</p>
          <p>Your Decisions. Multiple Futures.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

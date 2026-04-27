import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/Homepage/Navbar';
import HeroSection from '../components/Homepage/HeroSection';
import FeaturesSection from '../components/Homepage/FeaturesSection';
import AboutSection from '../components/Homepage/AboutSection';
import ImpactSection from '../components/Homepage/ImpactSection';
import HowItWorksSection from '../components/Homepage/HowItWorksSection';
import TestimonialsSection from '../components/Homepage/TestimonialsSection';
import PartnersSection from '../components/Homepage/PartnersSection';
import MarqueeSection from '../components/Homepage/MarqueeSection';
import FooterSection from '../components/Homepage/FooterSection';
import AnimatedStatsSection from '../components/Homepage/AnimatedStatsSection';
import CTABannerSection from '../components/Homepage/CTABannerSection';
import FAQSection from '../components/Homepage/FAQSection';
import BlogHighlightsSection from '../components/Homepage/BlogHighlightsSection';
import TrustBadgesSection from '../components/Homepage/TrustBadgesSection';
import ContactSection from '../components/Homepage/ContactSection';

const Homepage = () => {
    const location = useLocation();

    useEffect(() => {
        if (location.hash) {
            const id = location.hash.replace('#', '');
            const element = document.getElementById(id);
            if (element) {
                setTimeout(() => {
                    element.scrollIntoView({ behavior: 'smooth' });
                }, 100);
            }
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [location]);

    return (
        <div className="bg-gray-50 min-h-screen flex flex-col dark:bg-gray-900 dark:text-white transition-colors duration-300">
            <Navbar />
            <HeroSection />
            <AnimatedStatsSection />
            <FeaturesSection />
            <AboutSection />
            <CTABannerSection />
            <HowItWorksSection />
            <ImpactSection />
            <TrustBadgesSection />
            <TestimonialsSection />
            <PartnersSection />
            <BlogHighlightsSection />
            <FAQSection />
            <ContactSection />
            <FooterSection />
        </div>
    );
};

export default Homepage; 
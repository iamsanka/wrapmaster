import React from 'react';
import Navbar from '../../components/shared/Navbar';
import HeroSection from '../../components/customer/HeroSection';
import NotificationSection from '../../components/customer/NotificationSection';
import AboutSection from '../../components/customer/AboutSection';
import GallerySection from '../../components/customer/GallerySection';
import ContactSection from '../../components/customer/ContactSection';

const HomePage = () => (
  <>
    <Navbar />
    <main>
      <div id="home"><HeroSection /></div>
      <NotificationSection />
      <AboutSection />
      <GallerySection />
      <ContactSection />
    </main>
  </>
);

export default HomePage;

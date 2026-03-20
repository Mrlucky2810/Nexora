import React from 'react';
import { motion } from 'framer-motion';
import { Twitter, Linkedin, Facebook, Instagram, Github } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-primary pt-20 pb-10 px-4 border-t border-border">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand & About */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <span className="font-logo font-black text-2xl tracking-tighter text-white">NEXORA</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              NEXORA is a leading cryptocurrency exchange providing a secure and fast platform for trading digital assets. Trade smart, trade secure.
            </p>
            <div className="flex items-center gap-4">
              {[Twitter, Linkedin, Facebook, Instagram, Github].map((Icon, i) => (
                <a key={i} href="#" className="p-2 rounded-lg bg-glass border border-border text-gray-400 hover:text-white hover:border-accent-blue transition-all">
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-white font-bold mb-6">Services</h4>
            <ul className="space-y-4">
              {['Buy Crypto', 'Markets', 'Trading', 'Futures', 'Staking', 'Nexora Card'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-gray-400 hover:text-accent-blue text-sm transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-white font-bold mb-6">Support</h4>
            <ul className="space-y-4">
              {['Help Center', 'Submit a Ticket', 'API Documentation', 'Fees', 'Bug Bounty', 'Security'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-gray-400 hover:text-accent-blue text-sm transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-bold mb-6">Legal</h4>
            <ul className="space-y-4">
              {['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'AML Policy', 'Risk Disclosure'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-gray-400 hover:text-accent-blue text-sm transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Risk Disclosure */}
        <div className="py-8 border-t border-border/50 text-xs text-gray-500 leading-relaxed text-center">
          <p className="max-w-4xl mx-auto">
            Risk Warning: Cryptocurrency trading involves significant risk and can result in the loss of your invested capital. You should not invest more than you can afford to lose and should ensure that you fully understand the risks involved. Before trading, please take into consideration your level of experience, investment objectives, and seek independent financial advice if necessary. It is your responsibility to ascertain whether you are permitted to use the services of NEXORA based on the legal requirements in your country of residence.
          </p>
        </div>

        {/* Bottom */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
          <p>© 2026 NEXORA Exchange. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Sitemap</a>
            <a href="#" className="hover:text-white transition-colors">Cookie Settings</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

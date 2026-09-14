import React from 'react';

export const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto pt-12 pb-8 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-gray-800">
          {/* Col 1: Brand */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center font-black text-white text-sm">
                RP
              </div>
              <span className="text-xl font-bold text-white tracking-tight">RentPulse <span className="text-blue-400">India</span></span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              India's premier digital rental ecosystem. Direct owner listings, legally compliant rental agreements, and zero brokerage across Madurai and Tamil Nadu.
            </p>
          </div>

          {/* Col 2: Popular Localities */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Popular in Madurai</h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li><a href="#" className="hover:text-blue-400 transition-colors">Rentals in KK Nagar</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Flats in Anna Nagar</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Houses in SS Colony</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Villas in Mattuthavani</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Apartments in Bye Pass Road</a></li>
            </ul>
          </div>

          {/* Col 3: Rental Types */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Rental Categories</h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li><a href="#" className="hover:text-blue-400 transition-colors">1 BHK Studio Flats</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">2 BHK Family Apartments</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">3 BHK Luxury Homes</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Independent Gated Villas</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Commercial Space & Offices</a></li>
            </ul>
          </div>

          {/* Col 4: Trust & Support */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Trust & Security</h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li><span className="text-emerald-400 font-semibold">✓ 100% Verified Owners</span></li>
              <li><span className="text-emerald-400 font-semibold">✓ Digital Lease Invariants</span></li>
              <li><span className="text-emerald-400 font-semibold">✓ Instant UPI Rent Receipts</span></li>
              <li><span className="text-gray-400">Support: support@rentpulse.in</span></li>
              <li><span className="text-gray-400">Toll Free: 1800-RENTPULSE</span></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-500">
          <p>&copy; {new Date().getFullYear()} RentPulse India Technologies Pvt Ltd. All rights reserved.</p>
          <div className="flex space-x-4 mt-2 sm:mt-0">
            <a href="#" className="hover:text-gray-300">Privacy Policy</a>
            <span>•</span>
            <a href="#" className="hover:text-gray-300">Terms of Service</a>
            <span>•</span>
            <a href="#" className="hover:text-gray-300">Rental Invariants Guide</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

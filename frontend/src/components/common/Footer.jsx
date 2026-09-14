import React from 'react';

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex flex-col">
            <span className="text-lg font-bold text-gray-900 tracking-tight">RentPulse</span>
            <span className="text-xs text-gray-500">Production-Grade Enterprise Property Rental System</span>
          </div>

          <div className="flex items-center space-x-3 text-xs text-gray-500">
            <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">Java 17 / Spring Boot 3</span>
            <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">MySQL 8 InnoDB</span>
            <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">React + Vite + Tailwind</span>
          </div>

          <p className="text-xs text-gray-400">
            &copy; {new Date().getFullYear()} RentPulse Architectural Suite. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

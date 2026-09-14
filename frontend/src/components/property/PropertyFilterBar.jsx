import React from 'react';
import { Search, RotateCcw } from 'lucide-react';

export const PropertyFilterBar = ({ filters, onChange, onReset }) => {
  return (
    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-8">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-100">
        <div className="flex items-center space-x-2 text-gray-900 font-semibold text-sm">
          <Search className="h-4 w-4 text-blue-600" />
          <span>Filter & Search Catalog</span>
        </div>
        <button
          onClick={onReset}
          className="inline-flex items-center space-x-1 text-xs text-gray-500 hover:text-blue-600 transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset Filters</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
        {/* City Input */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">City</label>
          <input
            type="text"
            name="city"
            value={filters.city || ''}
            onChange={onChange}
            placeholder="e.g. Madurai"
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        {/* Min Rent */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Min Rent (₹)</label>
          <input
            type="number"
            name="minRent"
            value={filters.minRent || ''}
            onChange={onChange}
            placeholder="Min ₹"
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        {/* Max Rent */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Max Rent (₹)</label>
          <input
            type="number"
            name="maxRent"
            value={filters.maxRent || ''}
            onChange={onChange}
            placeholder="Max ₹"
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        {/* Bedrooms */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Bedrooms</label>
          <select
            name="bedrooms"
            value={filters.bedrooms || ''}
            onChange={onChange}
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
          >
            <option value="">Any Bedrooms</option>
            <option value="1">1 Bedroom</option>
            <option value="2">2 Bedrooms</option>
            <option value="3">3 Bedrooms</option>
            <option value="4">4+ Bedrooms</option>
          </select>
        </div>

        {/* Property Type */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Property Type</label>
          <select
            name="propertyType"
            value={filters.propertyType || ''}
            onChange={onChange}
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
          >
            <option value="">All Types</option>
            <option value="APARTMENT">Apartment</option>
            <option value="HOUSE">House</option>
            <option value="CONDO">Condo</option>
            <option value="STUDIO">Studio</option>
            <option value="VILLA">Villa</option>
          </select>
        </div>
      </div>
    </div>
  );
};

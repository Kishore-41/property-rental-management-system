import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../common/Badge';
import { Bed, Bath, Home, MapPin } from 'lucide-react';

export const PropertyCard = ({ property, onApply }) => {
  const isAvailable = property.status === 'AVAILABLE';

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
      {/* Visual Header / Banner */}
      <div className="h-48 bg-gradient-to-tr from-blue-700 to-indigo-600 p-4 flex flex-col justify-between text-white relative">
        <div className="flex justify-between items-start">
          <Badge status={property.status} />
          <span className="bg-black bg-opacity-40 backdrop-blur-sm text-xs font-medium px-2.5 py-1 rounded-md">
            {property.propertyType}
          </span>
        </div>

        <div>
          <div className="text-2xl font-bold tracking-tight">
            ${Number(property.monthlyRent).toLocaleString()}
            <span className="text-sm font-normal text-blue-100"> / month</span>
          </div>
          <div className="text-xs text-blue-200 mt-0.5">
            Deposit: ${Number(property.securityDeposit).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Body Details */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h4 className="text-lg font-bold text-gray-900 line-clamp-1" title={property.title}>
            {property.title}
          </h4>

          <div className="flex items-center text-gray-500 text-xs mt-1.5 space-x-1">
            <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
            <span className="line-clamp-1">
              {property.addressLine1}, {property.city}, {property.state} {property.postalCode}
            </span>
          </div>

          <p className="text-gray-600 text-xs mt-3 line-clamp-2">
            {property.description || 'Spacious rental property with modern finishes and convenient access to transit.'}
          </p>
        </div>

        {/* Feature Amenities */}
        <div className="pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between text-gray-600 text-xs mb-4">
            <div className="flex items-center space-x-1">
              <Bed className="h-4 w-4 text-gray-400" />
              <span>{property.bedrooms} {property.bedrooms === 1 ? 'Bed' : 'Beds'}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Bath className="h-4 w-4 text-gray-400" />
              <span>{property.bathrooms} {property.bathrooms === 1 ? 'Bath' : 'Baths'}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Home className="h-4 w-4 text-gray-400" />
              <span className="capitalize">{property.propertyType.toLowerCase()}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            <Link
              to={`/properties/${property.id}`}
              className="flex-1 text-center py-2 px-3 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Details
            </Link>

            {onApply && isAvailable && (
              <button
                onClick={() => onApply(property)}
                className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm"
              >
                Apply Now
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

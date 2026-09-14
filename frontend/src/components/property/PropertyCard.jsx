import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../common/Badge';
import { formatINR, getPropertyImage, DEFAULT_PROPERTY_FALLBACK_IMAGE } from '../../utils/format';
import { Bed, Bath, Home, MapPin, CheckCircle2, Sparkles } from 'lucide-react';

export const PropertyCard = ({ property, onApply }) => {
  const isAvailable = property.status === 'AVAILABLE';
  const initialUrl = property.imageUrl || getPropertyImage(property.id, property.propertyType, property.title);
  const [currentSrc, setCurrentSrc] = useState(initialUrl);

  const handleImageError = () => {
    if (currentSrc !== DEFAULT_PROPERTY_FALLBACK_IMAGE) {
      setCurrentSrc(DEFAULT_PROPERTY_FALLBACK_IMAGE);
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      {/* Visual Photography Header */}
      <div className="relative h-56 w-full overflow-hidden bg-slate-800">
        <img
          src={currentSrc}
          alt={property.title}
          onError={handleImageError}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out block"
          loading="lazy"
        />

        {/* Gradient Overlay for Top Badges */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

        {/* Badges Overlay */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-600/90 text-white backdrop-blur-md shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Verified</span>
            </span>
            <Badge status={property.status} />
          </div>

          <span className="bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg">
            {property.propertyType}
          </span>
        </div>

        {/* Bottom Price on Image */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex justify-between items-end text-white">
          <div>
            <span className="text-[11px] font-medium text-slate-200 uppercase tracking-wider block">Rent</span>
            <div className="text-2xl font-extrabold tracking-tight drop-shadow-sm">
              {formatINR(property.monthlyRent)}
              <span className="text-xs font-normal text-slate-200"> / month</span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-200 block">Deposit</span>
            <span className="text-xs font-bold text-white bg-black/40 px-2 py-0.5 rounded backdrop-blur-sm">
              {formatINR(property.securityDeposit)}
            </span>
          </div>
        </div>
      </div>

      {/* Body Details */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center space-x-1.5 text-slate-500 text-xs mb-1.5">
            <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-emerald-600" />
            <span className="line-clamp-1 font-medium">
              {property.addressLine2 ? `${property.addressLine2}, ` : ''}{property.city}, Tamil Nadu
            </span>
          </div>

          <h4 className="text-base font-bold text-slate-900 line-clamp-1 group-hover:text-blue-600 transition-colors" title={property.title}>
            {property.title}
          </h4>

          <p className="text-slate-500 text-xs mt-2 line-clamp-2 leading-relaxed">
            {property.description || 'East-facing apartment in prime residential community with 24/7 water supply and parking.'}
          </p>
        </div>

        {/* Feature Amenities */}
        <div className="pt-3.5 border-t border-slate-100">
          <div className="flex items-center justify-between text-slate-700 text-xs mb-4">
            <div className="flex items-center space-x-1.5 font-medium">
              <Bed className="h-4 w-4 text-slate-400" />
              <span>{property.bedrooms} BHK</span>
            </div>
            <div className="flex items-center space-x-1.5 font-medium">
              <Bath className="h-4 w-4 text-slate-400" />
              <span>{property.bathrooms} Baths</span>
            </div>
            <div className="flex items-center space-x-1.5 font-medium">
              <Home className="h-4 w-4 text-slate-400" />
              <span className="capitalize">{property.propertyType.toLowerCase()}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            <Link
              to={`/properties/${property.id}`}
              className="flex-1 text-center py-2.5 px-3 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              View Details
            </Link>

            {onApply && isAvailable && (
              <button
                onClick={() => onApply(property)}
                className="flex-1 py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm hover:shadow-md"
              >
                Apply for Lease
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

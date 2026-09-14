import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { propertyService } from '../../services/propertyService';
import { Badge } from '../../components/common/Badge';
import { RentalApplicationModal } from '../../components/rental/RentalApplicationModal';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { formatINR, getPropertyImage, DEFAULT_PROPERTY_FALLBACK_IMAGE } from '../../utils/format';
import { ArrowLeft, Bed, Bath, Home, MapPin, User, Calendar, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const PropertyDetailPage = () => {
  const { id } = useParams();
  const { isAuthenticated, role } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [detailImgSrc, setDetailImgSrc] = useState('');
  const [loading, setLoading] = useState(true);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  useEffect(() => {
    const loadProperty = async () => {
      try {
        const data = await propertyService.getPropertyById(id);
        setProperty(data);
        setDetailImgSrc(data.imageUrl || getPropertyImage(data.id, data.propertyType, data.title));
      } catch (err) {
        addToast(err.message || 'Failed to load property details', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadProperty();
  }, [id, addToast]);

  const handleApply = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/properties/${id}` } } });
      return;
    }
    if (role !== 'TENANT') {
      addToast('Only registered tenants can apply for properties', 'warning');
      return;
    }
    setIsApplyModalOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-gray-900">Property Not Found</h2>
        <Link to="/" className="mt-4 inline-block text-blue-600 hover:underline text-sm font-semibold">
          &larr; Back to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/"
        className="inline-flex items-center space-x-1 text-xs font-semibold text-gray-500 hover:text-blue-600 transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to All Listings</span>
      </Link>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        {/* Real Estate Hero Image Banner */}
        <div className="relative h-72 sm:h-96 w-full overflow-hidden bg-gray-900">
          <img
            src={detailImgSrc}
            alt={property.title}
            onError={() => {
              if (detailImgSrc !== DEFAULT_PROPERTY_FALLBACK_IMAGE) {
                setDetailImgSrc(DEFAULT_PROPERTY_FALLBACK_IMAGE);
              }
            }}
            className="w-full h-full object-cover brightness-90 block"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />
          
          {/* Top badges */}
          <div className="absolute top-5 left-5 right-5 flex justify-between items-start">
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center space-x-1 px-3 py-1 bg-blue-600/90 backdrop-blur-md text-white rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                <span>RentPulse Verified</span>
              </span>
              <Badge status={property.status} />
            </div>
            <span className="bg-black/60 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider border border-white/20">
              {property.bedrooms} BHK {property.propertyType}
            </span>
          </div>

          {/* Bottom Title & Address overlay */}
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{property.title}</h1>
            <div className="flex items-center space-x-1 text-gray-200 text-xs sm:text-sm mt-1.5 font-medium">
              <MapPin className="h-4 w-4 text-rose-400 flex-shrink-0" />
              <span>{property.addressLine1}, {property.city}, {property.state} {property.postalCode}</span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <div>
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-2">Overview & Description</h3>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                {property.description || 'No additional description provided for this listing.'}
              </p>
            </div>

            <div className="pt-6 border-t border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Property Amenities</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 flex items-center space-x-3">
                  <Bed className="h-6 w-6 text-blue-600" />
                  <div>
                    <div className="text-xs text-gray-500 font-medium">Bedrooms</div>
                    <div className="text-sm font-bold text-gray-900">{property.bedrooms} BHK</div>
                  </div>
                </div>

                <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 flex items-center space-x-3">
                  <Bath className="h-6 w-6 text-blue-600" />
                  <div>
                    <div className="text-xs text-gray-500 font-medium">Bathrooms</div>
                    <div className="text-sm font-bold text-gray-900">{property.bathrooms} Baths</div>
                  </div>
                </div>

                <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 flex items-center space-x-3">
                  <Home className="h-6 w-6 text-blue-600" />
                  <div>
                    <div className="text-xs text-gray-500 font-medium">Type</div>
                    <div className="text-sm font-bold text-gray-900 capitalize">{property.propertyType.toLowerCase()}</div>
                  </div>
                </div>
              </div>
            </div>

            {property.owner && (
              <div className="pt-6 border-t border-gray-100">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">Listed by Verified Owner</h3>
                <div className="flex items-center space-x-3 bg-emerald-50/60 rounded-xl p-4 border border-emerald-100">
                  <div className="h-10 w-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                    {property.owner.firstName[0]}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-gray-900">{property.owner.firstName} {property.owner.lastName}</div>
                    <div className="text-xs text-emerald-700 font-medium flex items-center space-x-1">
                      <span>Verified Property Owner</span>
                      <span>•</span>
                      <span>{property.owner.email}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Pricing & Application Card */}
          <div className="md:col-span-1">
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 sticky top-24 space-y-5">
              <div>
                <span className="text-xs text-gray-500 uppercase tracking-wider">Monthly Rent</span>
                <div className="text-3xl font-extrabold text-gray-900 mt-0.5">
                  {formatINR(property.monthlyRent)}
                  <span className="text-xs font-normal text-gray-500"> / month</span>
                </div>
              </div>

              <div className="space-y-2 py-3 border-y border-gray-200 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Security Deposit:</span>
                  <span className="font-semibold text-gray-900">{formatINR(property.securityDeposit)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Status:</span>
                  <Badge status={property.status} />
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Brokerage:</span>
                  <span className="font-bold text-emerald-600">Zero Brokerage (₹0)</span>
                </div>
              </div>

              {property.status === 'AVAILABLE' ? (
                <button
                  onClick={handleApply}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold transition-colors shadow-sm"
                >
                  Apply for Lease
                </button>
              ) : (
                <div className="text-center py-2 text-xs font-medium text-gray-500 bg-gray-200 rounded-lg">
                  Property is currently {property.status.replace(/_/g, ' ')}
                </div>
              )}

              <div className="flex items-center space-x-2 text-[11px] text-gray-500 justify-center">
                <ShieldCheck className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                <span>Legally binding e-Agreement & automated UPI rent</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isApplyModalOpen && (
        <RentalApplicationModal
          isOpen={isApplyModalOpen}
          onClose={() => setIsApplyModalOpen(false)}
          property={property}
          onSuccess={() => {
            addToast('Application registered. Owner will review your request.', 'success');
          }}
        />
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { propertyService } from '../../services/propertyService';
import { Badge } from '../../components/common/Badge';
import { RentalApplicationModal } from '../../components/rental/RentalApplicationModal';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { ArrowLeft, Bed, Bath, Home, MapPin, User, Calendar, ShieldCheck } from 'lucide-react';

export const PropertyDetailPage = () => {
  const { id } = useParams();
  const { isAuthenticated, role } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  useEffect(() => {
    const loadProperty = async () => {
      try {
        const data = await propertyService.getPropertyById(id);
        setProperty(data);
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
        {/* Banner */}
        <div className="h-64 bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 p-8 flex flex-col justify-between text-white">
          <div className="flex justify-between items-start">
            <Badge status={property.status} />
            <span className="bg-black bg-opacity-40 backdrop-blur-sm text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
              {property.propertyType}
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{property.title}</h1>
            <div className="flex items-center space-x-1 text-blue-200 text-xs mt-1">
              <MapPin className="h-3.5 w-3.5" />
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
                <div className="bg-gray-50 rounded-xl p-4 flex items-center space-x-3">
                  <Bed className="h-6 w-6 text-blue-600" />
                  <div>
                    <div className="text-xs text-gray-500 font-medium">Bedrooms</div>
                    <div className="text-sm font-bold text-gray-900">{property.bedrooms}</div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 flex items-center space-x-3">
                  <Bath className="h-6 w-6 text-blue-600" />
                  <div>
                    <div className="text-xs text-gray-500 font-medium">Bathrooms</div>
                    <div className="text-sm font-bold text-gray-900">{property.bathrooms}</div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 flex items-center space-x-3">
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
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">Listed by Owner</h3>
                <div className="flex items-center space-x-3 bg-blue-50 rounded-xl p-4 border border-blue-100">
                  <div className="h-10 w-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                    {property.owner.firstName[0]}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-gray-900">{property.owner.firstName} {property.owner.lastName}</div>
                    <div className="text-xs text-gray-500">{property.owner.email}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Pricing & Application Card */}
          <div className="md:col-span-1">
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 sticky top-24 space-y-5">
              <div>
                <span className="text-xs text-gray-500 uppercase tracking-wider">Monthly Rate</span>
                <div className="text-3xl font-extrabold text-gray-900 mt-0.5">
                  ${Number(property.monthlyRent).toLocaleString()}
                  <span className="text-xs font-normal text-gray-500"> / mo</span>
                </div>
              </div>

              <div className="space-y-2 py-3 border-y border-gray-200 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Security Deposit:</span>
                  <span className="font-semibold text-gray-900">${Number(property.securityDeposit).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Status:</span>
                  <Badge status={property.status} />
                </div>
              </div>

              {property.status === 'AVAILABLE' ? (
                <button
                  onClick={handleApply}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold transition-colors shadow-sm"
                >
                  Submit Application
                </button>
              ) : (
                <div className="text-center py-2 text-xs font-medium text-gray-500 bg-gray-200 rounded-lg">
                  Property is currently {property.status.replace(/_/g, ' ')}
                </div>
              )}

              <div className="flex items-center space-x-2 text-[11px] text-gray-500 justify-center">
                <ShieldCheck className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                <span>Verified lease agreements & automated payment processing</span>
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

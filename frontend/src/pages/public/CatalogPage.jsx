import React, { useState, useEffect, useCallback } from 'react';
import { propertyService } from '../../services/propertyService';
import { PropertyCard } from '../../components/property/PropertyCard';
import { PropertyFilterBar } from '../../components/property/PropertyFilterBar';
import { RentalApplicationModal } from '../../components/rental/RentalApplicationModal';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';

export const CatalogPage = () => {
  const { isAuthenticated, role } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageData, setPageData] = useState({
    pageNumber: 0,
    totalPages: 0,
    totalElements: 0,
  });

  const [filters, setFilters] = useState({
    city: '',
    minRent: '',
    maxRent: '',
    bedrooms: '',
    propertyType: '',
  });

  const [selectedPropertyForApply, setSelectedPropertyForApply] = useState(null);

  const fetchCatalog = useCallback(async (page = 0) => {
    setLoading(true);
    try {
      const cleanParams = { page, size: 9 };
      if (filters.city) cleanParams.city = filters.city;
      if (filters.minRent) cleanParams.minRent = filters.minRent;
      if (filters.maxRent) cleanParams.maxRent = filters.maxRent;
      if (filters.bedrooms) cleanParams.bedrooms = filters.bedrooms;
      if (filters.propertyType) cleanParams.propertyType = filters.propertyType;

      const data = await propertyService.searchProperties(cleanParams);
      setProperties(data.content || []);
      setPageData({
        pageNumber: data.pageNumber,
        totalPages: data.totalPages,
        totalElements: data.totalElements,
      });
    } catch (err) {
      addToast(err.message || 'Error loading properties', 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, addToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCatalog(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchCatalog]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleResetFilters = () => {
    setFilters({
      city: '',
      minRent: '',
      maxRent: '',
      bedrooms: '',
      propertyType: '',
    });
  };

  const handleApplyClick = (property) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/' } } });
      return;
    }
    if (role !== 'TENANT') {
      addToast('Only registered tenants can submit rental applications.', 'warning');
      return;
    }
    setSelectedPropertyForApply(property);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-50 text-amber-800 rounded-full text-xs font-semibold mb-3 border border-amber-200">
          <span>✨ 100% Broker-Free Verified Homes</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
          Explore Verified Rentals in <span className="text-blue-600">Madurai</span>
        </h1>
        <p className="mt-2 text-sm text-gray-600 max-w-2xl mx-auto">
          Discover hand-picked 1 BHK, 2 BHK, 3 BHK apartments and independent houses across KK Nagar, Anna Nagar, SS Colony, and prime localities.
        </p>
      </div>

      {/* Dynamic Criteria Filter Bar */}
      <PropertyFilterBar
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {/* Listings Grid */}
      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-600 border-t-transparent"></div>
        </div>
      ) : properties.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <Building2 className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-gray-900">No matching properties found</h3>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search criteria, clearing rent limits, or choosing another city.
          </p>
          <button
            onClick={handleResetFilters}
            className="mt-4 px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-xs font-semibold transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <>
          <div className="flex justify-between items-center mb-4 text-xs text-gray-500">
            <span>Showing {properties.length} of {pageData.totalElements} verified listings</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onApply={handleApplyClick}
              />
            ))}
          </div>

          {/* Pagination */}
          {pageData.totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-10">
              <button
                disabled={pageData.pageNumber === 0}
                onClick={() => fetchCatalog(pageData.pageNumber - 1)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs font-semibold text-gray-600 px-3">
                Page {pageData.pageNumber + 1} of {pageData.totalPages}
              </span>
              <button
                disabled={pageData.pageNumber >= pageData.totalPages - 1}
                onClick={() => fetchCatalog(pageData.pageNumber + 1)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Application Modal */}
      {selectedPropertyForApply && (
        <RentalApplicationModal
          isOpen={!!selectedPropertyForApply}
          onClose={() => setSelectedPropertyForApply(null)}
          property={selectedPropertyForApply}
          onSuccess={() => fetchCatalog(pageData.pageNumber)}
        />
      )}
    </div>
  );
};

/**
 * Formats a numeric value into Indian Rupee format (e.g. ₹16,500)
 * @param {number|string} amount
 * @returns {string}
 */
export const formatINR = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return '₹0';
  }
  const numericValue = Number(amount);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numericValue);
};

/**
 * Default high-resolution fallback real estate photography
 */
export const DEFAULT_PROPERTY_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80';

/**
 * Curated high-performance real estate photography matching property types
 */
const PROPERTY_IMAGES_BY_TYPE = {
  APARTMENT: [
    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
  ],
  VILLA: [
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
  ],
  HOUSE: [
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=80',
  ],
  STUDIO: [
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
  ],
  CONDO: [
    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
  ],
};

/**
 * Exact curated photography matching the 6 Madurai listings
 */
const MADURAI_PROPERTIES_MAP = {
  '2 BHK Premium Flat in KK Nagar': 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
  '3 BHK Independent Luxury Villa in Anna Nagar': 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80',
  '1 BHK Budget Apartment in SS Colony': 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
  '3 BHK Gated Community House on Bye Pass Road': 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
  '2 BHK Furnished Flat near Mattuthavani': 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
  'Studio Penthouse near Meenakshi Amman Temple': 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
};

const INDEXED_IMAGES = [
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
];

export const getPropertyImage = (id = 1, propertyType = 'APARTMENT', title = '') => {
  if (title && MADURAI_PROPERTIES_MAP[title]) {
    return MADURAI_PROPERTIES_MAP[title];
  }
  const typeKey = (propertyType || 'APARTMENT').toUpperCase();
  if (PROPERTY_IMAGES_BY_TYPE[typeKey]) {
    const pool = PROPERTY_IMAGES_BY_TYPE[typeKey];
    const numId = Number(id) || 1;
    return pool[(numId - 1) % pool.length];
  }
  const numId = Number(id) || 1;
  return INDEXED_IMAGES[(numId - 1) % INDEXED_IMAGES.length];
};

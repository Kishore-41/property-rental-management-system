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
 * Returns a curated real estate image based on property type or index
 */
const PROPERTY_IMAGES = [
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80', // Modern Flat / Balcony
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', // Luxury Villa
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80', // Contemporary Home
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80', // Minimalist Apartment
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80', // Modern Villa with Garden
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80', // Cozy Living Space
];

export const getPropertyImage = (id = 1, propertyType = 'APARTMENT') => {
  if (propertyType === 'VILLA' || propertyType === 'HOUSE') {
    return PROPERTY_IMAGES[(id + 1) % PROPERTY_IMAGES.length];
  }
  return PROPERTY_IMAGES[id % PROPERTY_IMAGES.length];
};

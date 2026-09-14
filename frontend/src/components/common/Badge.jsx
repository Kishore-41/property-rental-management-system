import React from 'react';

export const Badge = ({ status, type }) => {
  const getBadgeStyle = () => {
    switch (status) {
      case 'AVAILABLE':
      case 'ACTIVE':
      case 'APPROVED':
      case 'RESOLVED':
      case 'SUCCESS':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'PENDING':
      case 'OPEN':
      case 'ASSIGNED':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'IN_PROGRESS':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'RENTED':
      case 'UNDER_MAINTENANCE':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'REJECTED':
      case 'CANCELLED':
      case 'TERMINATED':
      case 'FAILED':
      case 'URGENT':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'HIGH':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'CLOSED':
      case 'EXPIRED':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getBadgeStyle()}`}
    >
      {status ? status.replace(/_/g, ' ') : 'UNKNOWN'}
    </span>
  );
};

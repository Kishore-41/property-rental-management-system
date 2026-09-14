import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export const UnauthorizedPage = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full text-center bg-white p-8 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="inline-flex p-3 rounded-full bg-rose-50 text-rose-600 mb-2">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">403 - Access Denied</h2>
        <p className="text-xs text-gray-600">
          You do not possess the necessary role privileges to view this administrative resource.
        </p>
        <div className="pt-4">
          <Link
            to="/"
            className="inline-block py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors"
          >
            Return to Property Catalog
          </Link>
        </div>
      </div>
    </div>
  );
};

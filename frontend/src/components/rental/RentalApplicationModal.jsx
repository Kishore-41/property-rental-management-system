import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { rentalService } from '../../services/rentalService';
import { useToast } from '../../hooks/useToast';
import { formatINR } from '../../utils/format';

export const RentalApplicationModal = ({ isOpen, onClose, property, onSuccess }) => {
  const { addToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    proposedStartDate: '',
    proposedEndDate: '',
    tenantNotes: '',
  });

  if (!property) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.proposedStartDate || !formData.proposedEndDate) {
      addToast('Please select valid start and end dates', 'error');
      return;
    }

    if (new Date(formData.proposedEndDate) <= new Date(formData.proposedStartDate)) {
      addToast('Proposed end date must be after the start date', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await rentalService.submitRentalRequest({
        propertyId: property.id,
        ...formData,
      });
      addToast('Rental application submitted successfully!', 'success');
      onSuccess?.();
      onClose();
    } catch (err) {
      addToast(err.message || 'Failed to submit rental application', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Apply for ${property.title}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-800">
          <div className="font-semibold">{property.title}</div>
          <div>Monthly Rent: {formatINR(property.monthlyRent)} | Security Deposit: {formatINR(property.securityDeposit)}</div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Proposed Start Date *</label>
            <input
              type="date"
              name="proposedStartDate"
              required
              value={formData.proposedStartDate}
              onChange={handleChange}
              className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Proposed End Date *</label>
            <input
              type="date"
              name="proposedEndDate"
              required
              value={formData.proposedEndDate}
              onChange={handleChange}
              className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Applicant Notes & Qualifications</label>
          <textarea
            name="tenantNotes"
            rows="3"
            value={formData.tenantNotes}
            onChange={handleChange}
            placeholder="Share credit rating, employment details, or move-in preferences..."
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <div className="flex justify-end space-x-2 pt-2 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

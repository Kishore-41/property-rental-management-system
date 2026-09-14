import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { maintenanceService } from '../../services/maintenanceService';
import { useToast } from '../../hooks/useToast';

export const CreateTicketModal = ({ isOpen, onClose, activeAgreement, onSuccess }) => {
  const { addToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
  });

  if (!activeAgreement) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      addToast('Please provide a title and detailed description', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await maintenanceService.createTicket({
        propertyId: activeAgreement.property.id,
        ...formData,
      });

      addToast('Maintenance ticket filed successfully!', 'success');
      onSuccess?.();
      onClose();
    } catch (err) {
      addToast(err.message || 'Failed to file maintenance ticket', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="File Maintenance Request">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-xs text-amber-900">
          <div className="font-semibold">Leased Property: {activeAgreement.property?.title}</div>
          <div className="text-gray-600">Agreement: {activeAgreement.agreementNumber}</div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Issue Title *</label>
          <input
            type="text"
            name="title"
            required
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Water leak under kitchen sink"
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Priority Level</label>
          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
          >
            <option value="LOW">Low (Routine maintenance, cosmetic)</option>
            <option value="MEDIUM">Medium (Minor fixture issue, non-critical)</option>
            <option value="HIGH">High (Impacts habitability, leaking, appliance out)</option>
            <option value="URGENT">Urgent (Gas leak, flooding, electrical hazard)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Detailed Description *</label>
          <textarea
            name="description"
            rows="4"
            required
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the issue, location in the property, and when it started..."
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
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 shadow-sm"
          >
            {submitting ? 'Submitting...' : 'Submit Ticket'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

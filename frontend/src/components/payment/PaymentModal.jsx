import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { paymentService } from '../../services/paymentService';
import { useToast } from '../../hooks/useToast';
import { formatINR } from '../../utils/format';
import { CreditCard, Landmark, QrCode, Banknote } from 'lucide-react';

export const PaymentModal = ({ isOpen, onClose, agreement, onSuccess }) => {
  const { addToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    amount: agreement ? agreement.monthlyRent : '',
    paymentType: 'RENT',
    paymentMethod: 'UPI',
  });

  if (!agreement) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || Number(formData.amount) <= 0) {
      addToast('Please enter a valid payment amount', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const response = await paymentService.submitPayment({
        agreementId: agreement.id,
        amount: Number(formData.amount),
        paymentType: formData.paymentType,
        paymentMethod: formData.paymentMethod,
        dueDate: new Date().toISOString(),
      });

      addToast(`Payment successful! Ref: ${response.transactionReference}`, 'success');
      onSuccess?.();
      onClose();
    } catch (err) {
      addToast(err.message || 'Payment processing failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Submit Lease Payment">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3 text-xs text-emerald-900">
          <div className="font-semibold">Agreement: {agreement.agreementNumber}</div>
          <div>Property: {agreement.property?.title}</div>
          <div className="mt-1 text-emerald-700 font-bold">
            Agreed Rate: {formatINR(agreement.monthlyRent)} / month
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Payment Type</label>
          <select
            name="paymentType"
            value={formData.paymentType}
            onChange={handleChange}
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
          >
            <option value="RENT">Monthly Rent</option>
            <option value="SECURITY_DEPOSIT">Security Deposit</option>
            <option value="LATE_FEE">Late Fee / Misc</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Amount (₹) *</label>
          <input
            type="number"
            name="amount"
            step="1"
            min="1"
            required
            value={formData.amount}
            onChange={handleChange}
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-medium"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Payment Method</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'UPI', label: 'UPI / GPay / PhonePe', icon: QrCode },
              { id: 'BANK_TRANSFER', label: 'Net Banking / NEFT', icon: Landmark },
              { id: 'CREDIT_CARD', label: 'Debit / Credit Card', icon: CreditCard },
              { id: 'CASH', label: 'Direct Cash Receipt', icon: Banknote },
            ].map((method) => {
              const Icon = method.icon;
              const isSelected = formData.paymentMethod === method.id;
              return (
                <button
                  type="button"
                  key={method.id}
                  onClick={() => setFormData({ ...formData, paymentMethod: method.id })}
                  className={`flex items-center space-x-2 p-2.5 rounded-lg border text-xs font-medium transition-colors text-left ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50 text-blue-700 font-semibold'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{method.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-3 border-t border-gray-100">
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
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors shadow-sm disabled:opacity-50"
          >
            {submitting ? 'Processing...' : `Pay ${formatINR(formData.amount || 0)}`}
          </button>
        </div>
      </form>
    </Modal>
  );
};

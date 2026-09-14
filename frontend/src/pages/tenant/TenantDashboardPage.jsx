import React, { useState, useEffect, useCallback } from 'react';
import { rentalService } from '../../services/rentalService';
import { paymentService } from '../../services/paymentService';
import { maintenanceService } from '../../services/maintenanceService';
import { Badge } from '../../components/common/Badge';
import { PaymentModal } from '../../components/payment/PaymentModal';
import { CreateTicketModal } from '../../components/maintenance/CreateTicketModal';
import { useToast } from '../../hooks/useToast';
import { formatINR } from '../../utils/format';
import { Key, FileText, Wrench, CreditCard, PlusCircle, CheckCircle, Clock } from 'lucide-react';

export const TenantDashboardPage = () => {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('leases');

  // State
  const [agreements, setAgreements] = useState([]);
  const [requests, setRequests] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [selectedAgreementForPay, setSelectedAgreementForPay] = useState(null);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);

  const loadTenantData = useCallback(async () => {
    setLoading(true);
    try {
      const [agreementsData, requestsData, ticketsData, paymentsData] = await Promise.all([
        rentalService.getMyAgreements(),
        rentalService.getMyRequests(),
        maintenanceService.getMyTickets({ size: 20 }),
        paymentService.getMyPayments({ size: 20 }),
      ]);

      setAgreements(agreementsData || []);
      setRequests(requestsData || []);
      setTickets(ticketsData.content || []);
      setPayments(paymentsData.content || []);
    } catch (err) {
      addToast(err.message || 'Error loading tenant portal data', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadTenantData();
  }, [loadTenantData]);

  const handleCancelRequest = async (requestId) => {
    try {
      await rentalService.cancelRequest(requestId);
      addToast('Application cancelled successfully', 'success');
      loadTenantData();
    } catch (err) {
      addToast(err.message || 'Failed to cancel application', 'error');
    }
  };

  const handleCloseTicket = async (ticketId) => {
    try {
      await maintenanceService.updateTicketStatus(ticketId, { status: 'CLOSED' });
      addToast('Ticket marked as closed and resolved.', 'success');
      loadTenantData();
    } catch (err) {
      addToast(err.message || 'Failed to close ticket', 'error');
    }
  };

  const activeAgreement = agreements.find((a) => a.status === 'ACTIVE');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm mb-6 flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tenant Resident Portal</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage your active lease agreement, online rent payments, and property maintenance
          </p>
        </div>

        {activeAgreement && (
          <button
            onClick={() => setSelectedAgreementForPay(activeAgreement)}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
          >
            <CreditCard className="h-4 w-4" />
            <span>Pay Monthly Rent</span>
          </button>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-200 mb-6 space-x-6">
        {[
          { id: 'leases', label: 'Active Leases', icon: Key, count: agreements.length },
          { id: 'applications', label: 'My Applications', icon: FileText, count: requests.length },
          { id: 'maintenance', label: 'Maintenance Tickets', icon: Wrench, count: tickets.length },
          { id: 'payments', label: 'Payment History', icon: CreditCard, count: payments.length },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 pb-3 text-xs font-bold transition-all relative ${
                isActive ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className="ml-1.5 px-2 py-0.5 text-[10px] rounded-full bg-gray-100 text-gray-700">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="min-h-[30vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
        </div>
      ) : (
        <div>
          {/* 1. LEASES TAB */}
          {activeTab === 'leases' && (
            <div className="space-y-4">
              {agreements.length === 0 ? (
                <div className="bg-white rounded-xl p-8 border border-gray-200 text-center text-xs text-gray-500">
                  No active or past rental agreements found. Browse available properties to submit an application.
                </div>
              ) : (
                agreements.map((agreement) => (
                  <div
                    key={agreement.id}
                    className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-gray-900 text-base">{agreement.property?.title}</span>
                        <Badge status={agreement.status} />
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Agreement Number: <span className="font-mono font-semibold text-gray-700">{agreement.agreementNumber}</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        Lease Period: {agreement.startDate} to {agreement.endDate}
                      </div>
                      <div className="text-xs font-semibold text-blue-600 mt-2">
                        Monthly Rent: {formatINR(agreement.monthlyRent)} | Security Deposit: {formatINR(agreement.securityDeposit)}
                      </div>
                    </div>

                    {agreement.status === 'ACTIVE' && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setSelectedAgreementForPay(agreement)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                        >
                          Make Payment
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* 2. APPLICATIONS TAB */}
          {activeTab === 'applications' && (
            <div className="space-y-4">
              {requests.length === 0 ? (
                <div className="bg-white rounded-xl p-8 border border-gray-200 text-center text-xs text-gray-500">
                  You haven't submitted any rental applications yet.
                </div>
              ) : (
                requests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center space-y-3 md:space-y-0"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-gray-900 text-sm">{req.property?.title}</span>
                        <Badge status={req.status} />
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Proposed Duration: {req.proposedStartDate} to {req.proposedEndDate}
                      </div>
                      {req.tenantNotes && (
                        <div className="text-xs text-gray-600 mt-1 bg-gray-50 p-2 rounded border border-gray-100 max-w-xl">
                          Notes: {req.tenantNotes}
                        </div>
                      )}
                    </div>

                    {req.status === 'PENDING' && (
                      <button
                        onClick={() => handleCancelRequest(req.id)}
                        className="px-3 py-1.5 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold transition-colors"
                      >
                        Cancel Request
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* 3. MAINTENANCE TAB */}
          {activeTab === 'maintenance' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-gray-500">
                  {activeAgreement
                    ? `Active Lease: ${activeAgreement.property?.title}`
                    : 'Requires an active lease agreement to file tickets.'}
                </span>
                {activeAgreement && (
                  <button
                    onClick={() => setIsTicketModalOpen(true)}
                    className="inline-flex items-center space-x-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span>File New Ticket</span>
                  </button>
                )}
              </div>

              {tickets.length === 0 ? (
                <div className="bg-white rounded-xl p-8 border border-gray-200 text-center text-xs text-gray-500">
                  No maintenance tickets recorded.
                </div>
              ) : (
                tickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-gray-900 text-sm">{ticket.title}</span>
                          <Badge status={ticket.status} />
                          <Badge status={ticket.priority} />
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          {ticket.property?.title} | Filed on {new Date(ticket.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      {ticket.status === 'RESOLVED' && (
                        <button
                          onClick={() => handleCloseTicket(ticket.id)}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                        >
                          <CheckCircle className="h-3.5 w-3.5" />
                          <span>Confirm & Close</span>
                        </button>
                      )}
                    </div>

                    <p className="text-xs text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                      {ticket.description}
                    </p>

                    {ticket.resolutionDetails && (
                      <div className="text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-100">
                        <span className="font-bold">Resolution Note: </span>
                        {ticket.resolutionDetails}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* 4. PAYMENTS TAB */}
          {activeTab === 'payments' && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
              {payments.length === 0 ? (
                <div className="p-8 text-center text-xs text-gray-500">
                  No payment transactions recorded yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-gray-50 text-gray-700 uppercase font-semibold border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3">Reference</th>
                        <th className="px-4 py-3">Agreement</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3">Method</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {payments.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-mono font-medium text-gray-900">{p.transactionReference}</td>
                          <td className="px-4 py-3">{p.agreementNumber}</td>
                          <td className="px-4 py-3">{p.paymentType}</td>
                          <td className="px-4 py-3">{p.paymentMethod.replace(/_/g, ' ')}</td>
                          <td className="px-4 py-3 font-bold text-gray-900">{formatINR(p.amount)}</td>
                          <td className="px-4 py-3"><Badge status={p.status} /></td>
                          <td className="px-4 py-3 text-gray-500">{new Date(p.paidAt || p.createdAt).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Payment Modal */}
      {selectedAgreementForPay && (
        <PaymentModal
          isOpen={!!selectedAgreementForPay}
          onClose={() => setSelectedAgreementForPay(null)}
          agreement={selectedAgreementForPay}
          onSuccess={loadTenantData}
        />
      )}

      {/* Create Ticket Modal */}
      {isTicketModalOpen && activeAgreement && (
        <CreateTicketModal
          isOpen={isTicketModalOpen}
          onClose={() => setIsTicketModalOpen(false)}
          activeAgreement={activeAgreement}
          onSuccess={loadTenantData}
        />
      )}
    </div>
  );
};

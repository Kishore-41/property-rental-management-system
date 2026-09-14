import React, { useState, useEffect, useCallback } from 'react';
import { propertyService } from '../../services/propertyService';
import { rentalService } from '../../services/rentalService';
import { paymentService } from '../../services/paymentService';
import { maintenanceService } from '../../services/maintenanceService';
import { Badge } from '../../components/common/Badge';
import { PropertyCreateModal } from '../../components/property/PropertyCreateModal';
import { useToast } from '../../hooks/useToast';
import { Building, Users, DollarSign, Wrench, PlusCircle, Check, X, ShieldAlert } from 'lucide-react';

export const OwnerDashboardPage = () => {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('properties');

  const [properties, setProperties] = useState([]);
  const [applications, setApplications] = useState([]);
  const [ledger, setLedger] = useState({ totalRevenueCollected: 0, transactions: { content: [] } });
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals & Forms
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [resolvingTicketId, setResolvingTicketId] = useState(null);
  const [resolutionForm, setResolutionForm] = useState({ assignedTo: '', resolutionDetails: '' });

  const loadOwnerData = useCallback(async () => {
    setLoading(true);
    try {
      const [propsData, ledgerData, ticketsData] = await Promise.all([
        propertyService.getMyProperties({ size: 50 }),
        paymentService.getOwnerLedger({ size: 50 }),
        maintenanceService.getTicketsForOwner({ size: 50 }),
      ]);

      setProperties(propsData.content || []);
      setLedger(ledgerData || { totalRevenueCollected: 0, transactions: { content: [] } });
      setTickets(ticketsData.content || []);

      // Fetch pending requests for all owned properties
      if (propsData.content && propsData.content.length > 0) {
        const reqPromises = propsData.content.map((p) =>
          rentalService.getRequestsForProperty(p.id).catch(() => [])
        );
        const reqResults = await Promise.all(reqPromises);
        const flattened = reqResults.flat().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setApplications(flattened);
      }
    } catch (err) {
      addToast(err.message || 'Error loading owner portal data', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadOwnerData();
  }, [loadOwnerData]);

  const handleApproveApplication = async (requestId) => {
    try {
      await rentalService.approveRequest(requestId);
      addToast('Application approved! Lease agreement generated & rival applications auto-closed.', 'success');
      loadOwnerData();
    } catch (err) {
      addToast(err.message || 'Failed to approve application', 'error');
    }
  };

  const handleRejectApplication = async (requestId) => {
    try {
      await rentalService.rejectRequest(requestId);
      addToast('Application rejected.', 'info');
      loadOwnerData();
    } catch (err) {
      addToast(err.message || 'Failed to reject application', 'error');
    }
  };

  const handleTogglePropertyStatus = async (property) => {
    const nextStatus = property.status === 'AVAILABLE' ? 'UNDER_MAINTENANCE' : 'AVAILABLE';
    try {
      await propertyService.updatePropertyStatus(property.id, nextStatus);
      addToast(`Property status updated to ${nextStatus}`, 'success');
      loadOwnerData();
    } catch (err) {
      addToast(err.message || 'Failed to update property status', 'error');
    }
  };

  const handleDeleteProperty = async (propertyId) => {
    if (!window.confirm('Are you sure you want to delete this listing? Properties with active leases cannot be deleted.')) {
      return;
    }
    try {
      await propertyService.deleteProperty(propertyId);
      addToast('Property listing deleted successfully.', 'success');
      loadOwnerData();
    } catch (err) {
      addToast(err.message || 'Failed to delete listing', 'error');
    }
  };

  const handleResolveTicket = async (e, ticketId) => {
    e.preventDefault();
    try {
      await maintenanceService.updateTicketStatus(ticketId, {
        status: 'RESOLVED',
        assignedTo: resolutionForm.assignedTo,
        resolutionDetails: resolutionForm.resolutionDetails,
      });
      addToast('Ticket marked as RESOLVED.', 'success');
      setResolvingTicketId(null);
      setResolutionForm({ assignedTo: '', resolutionDetails: '' });
      loadOwnerData();
    } catch (err) {
      addToast(err.message || 'Failed to resolve ticket', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm mb-6 flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Property Owner Management Portal</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Oversee your rental portfolio, review applications, track ledger revenue, and dispatch maintenance
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Publish New Property</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6 space-x-6">
        {[
          { id: 'properties', label: 'My Listings', icon: Building, count: properties.length },
          { id: 'applications', label: 'Incoming Applications', icon: Users, count: applications.filter(a => a.status === 'PENDING').length },
          { id: 'ledger', label: 'Financial Ledger', icon: DollarSign },
          { id: 'maintenance', label: 'Maintenance Board', icon: Wrench, count: tickets.filter(t => t.status !== 'CLOSED').length },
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
              {tab.count !== undefined && tab.count > 0 && (
                <span className="ml-1.5 px-2 py-0.5 text-[10px] rounded-full bg-blue-100 text-blue-700">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {loading ? (
        <div className="min-h-[30vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
        </div>
      ) : (
        <div>
          {/* TAB 1: PROPERTIES */}
          {activeTab === 'properties' && (
            <div className="space-y-4">
              {properties.length === 0 ? (
                <div className="bg-white rounded-xl p-8 border border-gray-200 text-center text-xs text-gray-500">
                  You have not published any properties yet. Click "Publish New Property" to get started.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {properties.map((property) => (
                    <div
                      key={property.id}
                      className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm flex flex-col justify-between"
                    >
                      <div className="p-5">
                        <div className="flex justify-between items-start mb-2">
                          <Badge status={property.status} />
                          <span className="text-xs font-bold text-gray-900">${Number(property.monthlyRent).toLocaleString()} / mo</span>
                        </div>
                        <h4 className="text-base font-bold text-gray-900 line-clamp-1">{property.title}</h4>
                        <div className="text-xs text-gray-500 mt-1">
                          {property.addressLine1}, {property.city}, {property.state}
                        </div>
                        <div className="text-xs text-gray-600 mt-2">
                          {property.bedrooms} Bed • {property.bathrooms} Bath • {property.propertyType}
                        </div>
                      </div>

                      <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                        {property.status !== 'RENTED' && (
                          <button
                            onClick={() => handleTogglePropertyStatus(property)}
                            className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
                          >
                            Set to {property.status === 'AVAILABLE' ? 'Maintenance' : 'Available'}
                          </button>
                        )}
                        {property.status === 'RENTED' && (
                          <span className="text-xs text-purple-700 font-medium">Currently Leased</span>
                        )}

                        <button
                          onClick={() => handleDeleteProperty(property.id)}
                          className="text-xs text-rose-600 hover:text-rose-800 font-semibold"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: APPLICATIONS */}
          {activeTab === 'applications' && (
            <div className="space-y-4">
              {applications.length === 0 ? (
                <div className="bg-white rounded-xl p-8 border border-gray-200 text-center text-xs text-gray-500">
                  No applications received yet.
                </div>
              ) : (
                applications.map((app) => (
                  <div
                    key={app.id}
                    className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-gray-900 text-sm">{app.property?.title}</span>
                        <Badge status={app.status} />
                      </div>
                      <div className="text-xs text-gray-700 font-medium mt-1">
                        Applicant: {app.tenant?.firstName} {app.tenant?.lastName} ({app.tenant?.email})
                      </div>
                      <div className="text-xs text-gray-500">
                        Proposed Duration: {app.proposedStartDate} to {app.proposedEndDate}
                      </div>
                      {app.tenantNotes && (
                        <div className="text-xs text-gray-600 mt-2 bg-gray-50 p-2.5 rounded border border-gray-100 max-w-xl">
                          Applicant Note: {app.tenantNotes}
                        </div>
                      )}
                    </div>

                    {app.status === 'PENDING' && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleApproveApplication(app.id)}
                          className="inline-flex items-center space-x-1 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Approve & Lease</span>
                        </button>
                        <button
                          onClick={() => handleRejectApplication(app.id)}
                          className="inline-flex items-center space-x-1 px-3 py-2 border border-gray-300 text-gray-700 hover:bg-gray-100 rounded-lg text-xs font-bold transition-colors"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 3: LEDGER */}
          {activeTab === 'ledger' && (
            <div className="space-y-6">
              {/* Metric Card */}
              <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-6 text-white shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-xs text-emerald-100 font-medium uppercase tracking-wider">
                    Total Revenue Collected
                  </span>
                  <div className="text-3xl font-extrabold mt-1">
                    ${Number(ledger.totalRevenueCollected || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-xs text-emerald-200 mt-1">
                    Direct database aggregation across all active and completed leases
                  </div>
                </div>
                <DollarSign className="h-16 w-16 text-emerald-400 opacity-40" />
              </div>

              {/* Transactions Table */}
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                <div className="px-6 py-4 border-b border-gray-200 font-bold text-xs text-gray-700 uppercase">
                  Payment Transactions Ledger
                </div>

                {!ledger.transactions?.content || ledger.transactions.content.length === 0 ? (
                  <div className="p-8 text-center text-xs text-gray-500">
                    No payment transactions recorded for your properties yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-gray-50 text-gray-700 uppercase font-semibold border-b border-gray-200">
                        <tr>
                          <th className="px-4 py-3">Ref</th>
                          <th className="px-4 py-3">Property</th>
                          <th className="px-4 py-3">Payer</th>
                          <th className="px-4 py-3">Type</th>
                          <th className="px-4 py-3">Method</th>
                          <th className="px-4 py-3">Amount</th>
                          <th className="px-4 py-3">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {ledger.transactions.content.map((p) => (
                          <tr key={p.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-mono font-medium text-gray-900">{p.transactionReference}</td>
                            <td className="px-4 py-3">{p.property?.title}</td>
                            <td className="px-4 py-3">{p.payer?.firstName} {p.payer?.lastName}</td>
                            <td className="px-4 py-3">{p.paymentType}</td>
                            <td className="px-4 py-3">{p.paymentMethod.replace(/_/g, ' ')}</td>
                            <td className="px-4 py-3 font-bold text-emerald-700">${Number(p.amount).toLocaleString()}</td>
                            <td className="px-4 py-3 text-gray-500">{new Date(p.paidAt || p.createdAt).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: MAINTENANCE BOARD */}
          {activeTab === 'maintenance' && (
            <div className="space-y-4">
              {tickets.length === 0 ? (
                <div className="bg-white rounded-xl p-8 border border-gray-200 text-center text-xs text-gray-500">
                  No maintenance tickets submitted for your properties.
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
                          {ticket.property?.title} • Tenant: {ticket.tenant?.firstName} {ticket.tenant?.lastName} ({ticket.tenant?.phoneNumber || ticket.tenant?.email})
                        </div>
                      </div>

                      {ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED' && (
                        <button
                          onClick={() => setResolvingTicketId(ticket.id)}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                        >
                          Resolve Ticket
                        </button>
                      )}
                    </div>

                    <p className="text-xs text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                      {ticket.description}
                    </p>

                    {ticket.assignedTo && (
                      <div className="text-xs text-gray-500">
                        <span className="font-semibold text-gray-700">Assigned Contractor: </span>
                        {ticket.assignedTo}
                      </div>
                    )}

                    {ticket.resolutionDetails && (
                      <div className="text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-100">
                        <span className="font-bold">Resolution Recorded: </span>
                        {ticket.resolutionDetails}
                      </div>
                    )}

                    {/* Inline Resolution Form */}
                    {resolvingTicketId === ticket.id && (
                      <form
                        onSubmit={(e) => handleResolveTicket(e, ticket.id)}
                        className="mt-3 p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3"
                      >
                        <div className="text-xs font-bold text-gray-900">Record Contractor Resolution</div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">Contractor / Technician Name</label>
                          <input
                            type="text"
                            required
                            value={resolutionForm.assignedTo}
                            onChange={(e) => setResolutionForm({ ...resolutionForm, assignedTo: e.target.value })}
                            placeholder="e.g. Austin Emergency Plumbing"
                            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg outline-none bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">Work Done & Resolution Details</label>
                          <textarea
                            rows="2"
                            required
                            value={resolutionForm.resolutionDetails}
                            onChange={(e) => setResolutionForm({ ...resolutionForm, resolutionDetails: e.target.value })}
                            placeholder="Detail repairs completed..."
                            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg outline-none bg-white"
                          />
                        </div>
                        <div className="flex justify-end space-x-2">
                          <button
                            type="button"
                            onClick={() => setResolvingTicketId(null)}
                            className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-200 rounded-lg"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                          >
                            Submit Resolution
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Property Creation Modal */}
      {isCreateModalOpen && (
        <PropertyCreateModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={loadOwnerData}
        />
      )}
    </div>
  );
};

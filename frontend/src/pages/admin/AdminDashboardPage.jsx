import React, { useState, useEffect } from 'react';
import { propertyService } from '../../services/propertyService';
import { rentalService } from '../../services/rentalService';
import { paymentService } from '../../services/paymentService';
import { maintenanceService } from '../../services/maintenanceService';
import { Badge } from '../../components/common/Badge';
import { formatINR } from '../../utils/format';
import { ShieldCheck, Building, Key, IndianRupee, Wrench } from 'lucide-react';

export const AdminDashboardPage = () => {
  const [metrics, setMetrics] = useState({
    totalProperties: 0,
    activeAgreements: 0,
    openTickets: 0,
  });
  const [agreements, setAgreements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [propsRes, agrsRes, ticketsRes] = await Promise.allSettled([
          propertyService.searchProperties({ size: 1 }),
          rentalService.getMyAgreements(),
          maintenanceService.getMyTickets({ size: 50 }),
        ]);

        const props = propsRes.status === 'fulfilled' ? propsRes.value : { totalElements: 0 };
        const agrs = agrsRes.status === 'fulfilled' ? agrsRes.value : [];
        const tickets = ticketsRes.status === 'fulfilled' ? ticketsRes.value : { content: [] };

        if (propsRes.status === 'rejected') {
          console.warn('Failed to load property count for admin:', propsRes.reason);
        }
        if (agrsRes.status === 'rejected') {
          console.warn('Failed to load agreements for admin:', agrsRes.reason);
        }
        if (ticketsRes.status === 'rejected') {
          console.warn('Failed to load tickets for admin:', ticketsRes.reason);
        }

        setMetrics({
          totalProperties: props.totalElements || 0,
          activeAgreements: Array.isArray(agrs) ? agrs.filter((a) => a.status === 'ACTIVE').length : 0,
          openTickets: tickets.content?.filter((t) => t.status !== 'CLOSED').length || 0,
        });
        setAgreements(Array.isArray(agrs) ? agrs : []);
      } catch (err) {
        console.error('Failed to load admin metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="h-6 w-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">System Administration Console</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Global system monitoring, contract audits, and multi-tenant oversight
          </p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
            <Building className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-gray-500 font-medium uppercase tracking-wider">Total Properties</div>
            <div className="text-2xl font-extrabold text-gray-900 mt-0.5">{metrics.totalProperties}</div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <Key className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-gray-500 font-medium uppercase tracking-wider">Active Agreements</div>
            <div className="text-2xl font-extrabold text-gray-900 mt-0.5">{metrics.activeAgreements}</div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <Wrench className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-gray-500 font-medium uppercase tracking-wider">Active Service Tickets</div>
            <div className="text-2xl font-extrabold text-gray-900 mt-0.5">{metrics.openTickets}</div>
          </div>
        </div>
      </div>

      {/* Master Agreements Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 font-bold text-xs text-gray-700 uppercase">
          Master Rental Agreements Ledger
        </div>

        {agreements.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-500">No agreements recorded.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-gray-50 text-gray-700 uppercase font-semibold border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3">Agreement Ref</th>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Tenant</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Rent</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {agreements.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono font-bold text-blue-600">{a.agreementNumber}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{a.property?.title}</td>
                    <td className="px-4 py-3">{a.tenant?.firstName} {a.tenant?.lastName}</td>
                    <td className="px-4 py-3 text-gray-500">{a.startDate} to {a.endDate}</td>
                    <td className="px-4 py-3 font-bold">{formatINR(a.monthlyRent)}</td>
                    <td className="px-4 py-3"><Badge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

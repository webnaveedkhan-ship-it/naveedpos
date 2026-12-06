import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { superAdminService } from '../services/api';
import Modal from '../components/common/Modal';
import ErrorBoundary from '../components/common/ErrorBoundary';
import SuperAdminDashboard from '../components/superadmin/SuperAdminDashboard';
import TenantsDirectory from '../components/superadmin/TenantsDirectory';
import PaymentApprovals from '../components/superadmin/PaymentApprovals';
import SystemBroadcast from '../components/superadmin/SystemBroadcast';
import SecurityAuditTrail from '../components/superadmin/SecurityAuditTrail';
import PlansAndPricing, { getStoreBusinessTiers, formatNumber } from '../components/superadmin/PlansAndPricing';
import PlatformSettings from '../components/superadmin/PlatformSettings';
import {
  ShieldCheck,
  Building2,
  CreditCard,
  Megaphone,
  ShieldAlert,
  Activity,
  Layers,
  Settings,
  Plus,
  RefreshCw,
  Clock,
  Check,
  X,
  AlertTriangle,
  RotateCcw,
  Copy,
  Sparkles,
} from 'lucide-react';

const SuperAdminPage = ({ forcedTab }) => {
  const { tab } = useParams();
  const navigate = useNavigate();
  const { impersonateStore } = useAuth();

  // Tab mapping
  const validTabs = ['telemetry', 'stores', 'tenants', 'payments', 'plans', 'settings', 'broadcast', 'audit'];
  const effectiveTab = forcedTab || tab;
  const normalizedTab = effectiveTab === 'stores' ? 'tenants' : effectiveTab;
  const activeTab = validTabs.includes(effectiveTab) ? normalizedTab : 'telemetry';

  const handleTabChange = (newTab) => {
    if (newTab === 'telemetry') {
      navigate('/super-admin');
    } else if (newTab === 'tenants') {
      navigate('/super-admin/stores');
    } else {
      navigate(`/super-admin/${newTab}`);
    }
  };

  // State
  const [metrics, setMetrics] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [payments, setPayments] = useState([]);
  const [broadcasts, setBroadcasts] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [selectedTimeframe, setSelectedTimeframe] = useState('monthly');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('pending');
  const [paymentPeriodFilter, setPaymentPeriodFilter] = useState('all');
  const [auditActionFilter, setAuditActionFilter] = useState('all');
  const [auditSearchTerm, setAuditSearchTerm] = useState('');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTenantData, setNewTenantData] = useState({
    name: '',
    slug: '',
    ownerName: '',
    ownerEmail: '',
    ownerPassword: '',
    phone: '',
    city: 'Islamabad',
    address: '',
    subscriptionMonths: '12',
    plan: 'standard',
    businessType: 'GENERAL_STORE',
  });
  const [createdStoreCredentials, setCreatedStoreCredentials] = useState(null);
  const [copiedCreatedCredentials, setCopiedCreatedCredentials] = useState(false);
  const [copiedEmailPass, setCopiedEmailPass] = useState(false);
  const [copiedSingleField, setCopiedSingleField] = useState('');
  const [modalError, setModalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Quick Extend Modal
  const [extendModalTenant, setExtendModalTenant] = useState(null);
  const [extendDays, setExtendDays] = useState('30');

  // Plan Override Modal
  const [planModalTenant, setPlanModalTenant] = useState(null);
  const [selectedNewPlan, setSelectedNewPlan] = useState('standard');
  const [planExtendDays, setPlanExtendDays] = useState('30');
  const [customLimits, setCustomLimits] = useState({
    maxProducts: '',
    maxKhataCustomers: '',
    allowBarcodeGen: true,
    allowWhatsApp: true,
    allowFractionalUnits: true,
  });

  // Reject Payment Modal
  const [rejectModalPayment, setRejectModalPayment] = useState(null);
  const [rejectionReason, setRejectionReason] = useState(
    'Transaction reference not verified in bank account.'
  );

  // Lightbox Modal
  const [lightboxImage, setLightboxImage] = useState(null);

  // Purge Data Modal
  const [purgeModalTenant, setPurgeModalTenant] = useState(null);
  const [purgeConfirmationText, setPurgeConfirmationText] = useState('');
  const [purgeProductsOption, setPurgeProductsOption] = useState(false);
  const [isPurging, setIsPurging] = useState(false);
  const [broadcastSubmitting, setBroadcastSubmitting] = useState(false);

  // Live Auto-Refresh State
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshCountdown, setRefreshCountdown] = useState(12);
  const [lastSyncedAt, setLastSyncedAt] = useState(() => new Date());

  // Data Fetching (strictly live backend, no stale caching)
  const fetchPlatformData = useCallback(async (isSilent = false) => {
    try {
      setRefreshing(true);
      setSyncError('');
      const [metricsRes, tenantsRes, paymentsRes, broadcastsRes, auditRes] = await Promise.all([
        superAdminService.getMetrics({ period: selectedTimeframe }),
        superAdminService.getTenants({
          search: searchTerm,
          status: statusFilter,
          plan: planFilter,
        }),
        superAdminService.getPayments({
          status: 'all',
          period: 'all',
        }),
        superAdminService.getBroadcasts(),
        superAdminService.getAuditLogs({
          action: auditActionFilter,
          search: auditSearchTerm,
          limit: 50,
        }),
      ]);

      const fetchedPayments =
        paymentsRes.data?.success && Array.isArray(paymentsRes.data.payments)
          ? paymentsRes.data.payments
          : [];
      const fetchedTenants =
        tenantsRes.data?.success && Array.isArray(tenantsRes.data.tenants)
          ? tenantsRes.data.tenants
          : [];

      if (tenantsRes.data?.success) {
        setTenants(fetchedTenants);
      }
      if (paymentsRes.data?.success) {
        setPayments(fetchedPayments);
      }

      const pendingCountFromPayments = fetchedPayments.filter(
        (p) => String(p?.status || '').toLowerCase() === 'pending'
      ).length;

      if (metricsRes.data?.success) {
        setMetrics(metricsRes.data.metrics);
        const liveStoreCount =
          metricsRes.data.metrics?.stores?.total ??
          metricsRes.data.metrics?.totalStoresCount ??
          metricsRes.data.metrics?.totalTenants ??
          fetchedTenants.length;
        try {
          localStorage.setItem('naveedpos_total_stores_count', String(liveStoreCount));
        } catch {}
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('naveedpos_stores_count_sync', { detail: liveStoreCount }));
          window.dispatchEvent(
            new CustomEvent('naveedpos_slips_count_sync', {
              detail: Number(metricsRes.data.metrics?.pendingPaymentsCount ?? pendingCountFromPayments),
            })
          );
        }
      } else if (tenantsRes.data?.success) {
        const tCount = fetchedTenants.length;
        try {
          localStorage.setItem('naveedpos_total_stores_count', String(tCount));
        } catch {}
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('naveedpos_stores_count_sync', { detail: tCount }));
          window.dispatchEvent(new CustomEvent('naveedpos_slips_count_sync', { detail: pendingCountFromPayments }));
        }
      }

      if (broadcastsRes.data?.success) setBroadcasts(broadcastsRes.data.broadcasts);
      if (auditRes.data?.success) setAuditLogs(auditRes.data.auditLogs);
      setLastSyncedAt(new Date());
    } catch (err) {
      console.error('Failed to load Super Admin data:', err);
      const errMsg =
        err?.response?.data?.message ||
        err?.message ||
        'Unable to synchronize live stores & payments from backend API.';
      setSyncError(errMsg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    selectedTimeframe,
    searchTerm,
    statusFilter,
    planFilter,
    auditActionFilter,
    auditSearchTerm,
  ]);

  useEffect(() => {
    fetchPlatformData(false);
  }, [fetchPlatformData]);

  // Live Telemetry Background Polling (12s countdown timer)
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      setRefreshCountdown((prev) => {
        if (prev <= 1) {
          fetchPlatformData(true);
          return 12;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, fetchPlatformData]);

  const handleManualRefresh = useCallback(() => {
    setRefreshCountdown(12);
    fetchPlatformData(true);
  }, [fetchPlatformData]);

  // Actions
  const handleToggleStatus = async (tenantId, currentStatus) => {
    const nextStatus =
      currentStatus === 'active' || currentStatus === 'trial' ? 'suspended' : 'active';
    try {
      setTenants((prev) =>
        prev.map((t) => (t._id === tenantId ? { ...t, status: nextStatus } : t))
      );
      await superAdminService.toggleStatus(tenantId, nextStatus);
      await fetchPlatformData(true);
      window.dispatchEvent(new CustomEvent('naveedpos_superadmin_refresh'));
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to update store status');
      fetchPlatformData(true);
    }
  };

  const handleToggleApproval = async (tenantId, currentlyApproved) => {
    const nextApproved = !currentlyApproved;
    try {
      setTenants((prev) =>
        prev.map((t) =>
          t._id === tenantId
            ? {
                ...t,
                isApproved: nextApproved,
                accessAllowed: nextApproved,
                status: nextApproved && t.status === 'pending' ? 'trial' : t.status,
              }
            : t
        )
      );
      await superAdminService.toggleApproval(tenantId, {
        isApproved: nextApproved,
        accessAllowed: nextApproved,
        addToAllowlist: nextApproved,
      });
      await fetchPlatformData(true);
      window.dispatchEvent(new CustomEvent('naveedpos_superadmin_refresh'));
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to update store sign-in approval');
      fetchPlatformData(true);
    }
  };

  const handleQuickExtend = async (tenantId, days) => {
    try {
      setTenants((prev) =>
        prev.map((t) => {
          if (t._id === tenantId) {
            const base =
              t.subscriptionExpiresAt && new Date(t.subscriptionExpiresAt) > new Date()
                ? new Date(t.subscriptionExpiresAt)
                : new Date();
            const nextExp = new Date(base.getTime() + Number(days) * 86400000);
            return {
              ...t,
              status: 'active',
              subscriptionExpiresAt: nextExp.toISOString(),
            };
          }
          return t;
        })
      );
      await superAdminService.quickExtend(tenantId, Number(days));
      setExtendModalTenant(null);
      await fetchPlatformData(true);
      window.dispatchEvent(new CustomEvent('naveedpos_superadmin_refresh'));
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to extend store subscription');
      fetchPlatformData(true);
    }
  };

  const handleQuickPlanChange = async (tenantId, planPayload) => {
    try {
      const payload =
        typeof planPayload === 'object' && planPayload !== null
          ? planPayload
          : { plan: planPayload };
      const isTrial = payload.plan === 'trial' || payload.tierId === 'trial';
      setTenants((prev) =>
        prev.map((t) => {
          if (t._id === tenantId) {
            return {
              ...t,
              plan: payload.plan || t.plan,
              tierId: payload.tierId || t.tierId,
              status: isTrial ? 'trial' : 'active',
              subscriptionExpiresAt: new Date(Date.now() + (payload.extendDays || 30) * 86400000).toISOString(),
            };
          }
          return t;
        })
      );
      await superAdminService.updateTenantPlan(tenantId, payload);
      await fetchPlatformData(true);
      window.dispatchEvent(new CustomEvent('naveedpos_superadmin_refresh'));
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to update store plan');
      fetchPlatformData(true);
    }
  };

  const handleBusinessTypeChange = async (tenantId, newType) => {
    try {
      await superAdminService.updateTenantBusinessType(tenantId, newType);
      fetchPlatformData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update store business model');
    }
  };

  const handleOpenPlanModal = (tenant) => {
    setPlanModalTenant(tenant);
    const storePlans = getStoreBusinessTiers(tenant.businessType);
    let initialPlan = tenant.tierId;
    if (!initialPlan || !storePlans.some((p) => p.id === initialPlan)) {
      const pLower = String(tenant.plan || '').toLowerCase();
      if (pLower.includes('basic') || pLower.includes('starter')) initialPlan = storePlans[0]?.id;
      else if (pLower.includes('standard') || pLower.includes('pro')) initialPlan = storePlans[1]?.id;
      else if (pLower.includes('premium') || pLower.includes('enterprise')) initialPlan = storePlans[2]?.id;
      else initialPlan = storePlans[0]?.id || 'starter';
    }
    setSelectedNewPlan(initialPlan);
    setPlanExtendDays('30');
    setCustomLimits({
      maxProducts:
        tenant.planLimits?.maxProducts >= 99999
          ? 'Unlimited'
          : tenant.planLimits?.maxProducts || '',
      maxKhataCustomers:
        tenant.planLimits?.maxKhataCustomers >= 99999
          ? 'Unlimited'
          : tenant.planLimits?.maxKhataCustomers || '',
      allowBarcodeGen: tenant.planLimits?.allowBarcodeGen ?? true,
      allowWhatsApp: tenant.planLimits?.allowWhatsApp ?? true,
      allowFractionalUnits: tenant.planLimits?.allowFractionalUnits ?? true,
    });
  };

  const handleUpdatePlan = async (e) => {
    e.preventDefault();
    if (!planModalTenant) return;

    try {
      setIsSubmitting(true);
      const parsedLimits = {};
      if (customLimits.maxProducts && customLimits.maxProducts !== 'Unlimited') {
        parsedLimits.maxProducts = Number(customLimits.maxProducts);
      }
      if (customLimits.maxKhataCustomers && customLimits.maxKhataCustomers !== 'Unlimited') {
        parsedLimits.maxKhataCustomers = Number(customLimits.maxKhataCustomers);
      }
      parsedLimits.allowBarcodeGen = customLimits.allowBarcodeGen;
      parsedLimits.allowWhatsApp = customLimits.allowWhatsApp;
      parsedLimits.allowFractionalUnits = customLimits.allowFractionalUnits;

      const storePlans = getStoreBusinessTiers(planModalTenant.businessType);
      const tierIndex = storePlans.findIndex((p) => p.id === selectedNewPlan);
      const genericPlan =
        tierIndex === 0 ? 'starter' : tierIndex === 1 ? 'pro' : tierIndex === 2 ? 'enterprise' : selectedNewPlan;

      await superAdminService.updateTenantPlan(planModalTenant._id, {
        plan: genericPlan,
        tierId: selectedNewPlan,
        customLimits: parsedLimits,
        extendDays: Number(planExtendDays) || 0,
      });
      setPlanModalTenant(null);
      fetchPlatformData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update store subscription plan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImpersonate = async (tenant) => {
    try {
      await impersonateStore(tenant._id);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to establish scoped impersonation session.');
    }
  };

  const handlePurgeData = async (e) => {
    e.preventDefault();
    if (!purgeModalTenant) return;

    try {
      setIsPurging(true);
      const res = await superAdminService.purgeTenantData(purgeModalTenant._id, {
        confirmation: purgeConfirmationText,
        purgeProducts: purgeProductsOption,
      });
      alert(res.data?.message || 'Store transactional data wiped successfully.');
      setPurgeModalTenant(null);
      setPurgeConfirmationText('');
      setPurgeProductsOption(false);
      fetchPlatformData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to purge store data.');
    } finally {
      setIsPurging(false);
    }
  };

  const handleApprovePayment = async (paymentId) => {
    try {
      await superAdminService.approvePayment(paymentId);
      await fetchPlatformData(true);
      window.dispatchEvent(new CustomEvent('naveedpos_superadmin_refresh'));
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to approve payment.');
    }
  };

  const handleRejectPayment = async (e) => {
    e.preventDefault();
    if (!rejectModalPayment) return;

    try {
      await superAdminService.rejectPayment(rejectModalPayment._id, rejectionReason);
      setRejectModalPayment(null);
      await fetchPlatformData(true);
      window.dispatchEvent(new CustomEvent('naveedpos_superadmin_refresh'));
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to reject payment.');
    }
  };

  const handleDeleteTenant = async (tenant) => {
    if (
      window.confirm(
        `Are you sure you want to permanently delete "${tenant.name}" (${tenant.slug})? This will completely erase all store records.`
      )
    ) {
      try {
        await superAdminService.deleteTenant(tenant._id);
        await fetchPlatformData(true);
        window.dispatchEvent(new CustomEvent('naveedpos_superadmin_refresh'));
      } catch (err) {
        alert(err.response?.data?.message || err.message || 'Failed to delete store.');
      }
    }
  };

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    setModalError('');
    setIsSubmitting(true);

    try {
      const res = await superAdminService.createTenant(newTenantData);
      setIsAddModalOpen(false);
      const creds = res?.data?.credentials || {
        storeName: newTenantData.name,
        ownerName: newTenantData.ownerName || 'Store Owner',
        email: newTenantData.ownerEmail,
        phone: newTenantData.phone || '',
        password: newTenantData.ownerPassword,
        businessType: newTenantData.businessType || 'GENERAL_STORE',
        plan: newTenantData.plan,
      };
      setCreatedStoreCredentials(creds);
      setNewTenantData({
        name: '',
        slug: '',
        ownerName: '',
        ownerEmail: '',
        ownerPassword: '',
        phone: '',
        city: 'Islamabad',
        address: '',
        subscriptionMonths: '12',
        plan: 'standard',
        businessType: 'GENERAL_STORE',
      });
      fetchPlatformData(true);
      window.dispatchEvent(new CustomEvent('naveedpos_superadmin_refresh'));
    } catch (err) {
      setModalError(err.response?.data?.message || err.message || 'Failed to create new store tenant.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateBroadcast = async (broadcastData) => {
    try {
      setBroadcastSubmitting(true);
      await superAdminService.createBroadcast(broadcastData);
      fetchPlatformData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to publish system broadcast.');
    } finally {
      setBroadcastSubmitting(false);
    }
  };

  const handleDeleteBroadcast = async (id) => {
    try {
      await superAdminService.deleteBroadcast(id);
      fetchPlatformData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete announcement.');
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 animate-fadeIn min-w-0">
      {/* Top Header Bar */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white px-3 sm:px-6 py-3 sm:py-4 flex-shrink-0 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-brand-500/20 flex-shrink-0 text-white">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900 dark:text-white">NaveedPOS Super Admin</h1>
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider bg-brand-500/15 text-brand-600 dark:text-brand-300 border border-brand-500/30 rounded-full">
                  Platform Console
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                SaaS Governance &amp; Tenant Administration • Master: Naveed Khan
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3 self-end sm:self-auto">
            {(metrics?.pendingPaymentsCount || 0) > 0 && (
              <button
                onClick={() => handleTabChange('payments')}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-700 dark:text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold transition active:scale-[0.97]"
              >
                <Clock className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                <span>{metrics?.pendingPaymentsCount || 0} Slips</span>
              </button>
            )}

            <button
              onClick={fetchPlatformData}
              disabled={refreshing}
              className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition border border-slate-200 dark:border-slate-700 disabled:opacity-50 active:scale-[0.97] min-h-[40px] min-w-[40px] flex items-center justify-center shadow-2xs"
              title="Refresh Platform Data"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center space-x-1.5 px-3.5 sm:px-4 py-2 bg-gradient-to-r from-brand-600 to-emerald-600 hover:from-brand-500 hover:to-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-600/30 active:scale-[0.97] transition min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              <span>Register Store</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-1 mt-3 sm:mt-4 overflow-x-auto no-scrollbar border-t border-slate-200 dark:border-slate-800 pt-2.5 sm:pt-3">
          <button
            onClick={() => handleTabChange('telemetry')}
            className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap active:scale-[0.97] ${
              activeTab === 'telemetry'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Platform Telemetry</span>
          </button>

          <button
            onClick={() => handleTabChange('tenants')}
            className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap active:scale-[0.97] ${
              activeTab === 'tenants'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Tenants Directory</span>
            {tenants.length > 0 && (
              <span className="px-1.5 py-0.2 bg-slate-200 dark:bg-white/20 text-slate-800 dark:text-white rounded-full text-[10px]">
                {tenants.length}
              </span>
            )}
          </button>

          <button
            onClick={() => handleTabChange('payments')}
            className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap active:scale-[0.97] ${
              activeTab === 'payments'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Payment Approvals</span>
            {(metrics?.pendingPaymentsCount || 0) > 0 && (
              <span className="px-1.5 py-0.2 bg-amber-500 text-slate-950 font-black rounded-full text-[10px]">
                {metrics?.pendingPaymentsCount || 0}
              </span>
            )}
          </button>

          <button
            onClick={() => handleTabChange('plans')}
            className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap active:scale-[0.97] ${
              activeTab === 'plans'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Plans &amp; Pricing</span>
          </button>

          <button
            onClick={() => handleTabChange('settings')}
            className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap active:scale-[0.97] ${
              activeTab === 'settings'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Platform Settings</span>
          </button>

          <button
            onClick={() => handleTabChange('broadcast')}
            className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap active:scale-[0.97] ${
              activeTab === 'broadcast'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Megaphone className="w-4 h-4" />
            <span>System Broadcast</span>
          </button>

          <button
            onClick={() => handleTabChange('audit')}
            className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap active:scale-[0.97] ${
              activeTab === 'audit'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Security Audit Log</span>
          </button>
        </div>
      </header>

      {/* Main View Area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-6 pb-24 md:pb-6 max-w-7xl w-full mx-auto space-y-6 min-w-0">
        {syncError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-xs">
            <div className="flex items-start sm:items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5 sm:mt-0" />
              <div className="min-w-0">
                <span className="font-extrabold block">Live Backend Sync Error</span>
                <span className="text-[11px] break-words">{syncError}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => fetchPlatformData(false)}
              className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 self-start sm:self-auto flex-shrink-0 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Retry Sync</span>
            </button>
          </div>
        )}
        <ErrorBoundary>
          {activeTab === 'telemetry' && (
            <SuperAdminDashboard
              metrics={metrics}
              tenants={tenants}
              payments={payments}
              auditLogs={auditLogs}
              selectedTimeframe={selectedTimeframe}
              onSelectTimeframe={setSelectedTimeframe}
              onNavigateTab={handleTabChange}
              onApprovePayment={handleApprovePayment}
              onOpenRejectModal={(p) => {
                setRejectModalPayment(p);
                setRejectionReason('Transaction reference not verified in bank account.');
              }}
              onRefresh={handleManualRefresh}
              isRefreshing={refreshing}
              autoRefresh={autoRefresh}
              setAutoRefresh={setAutoRefresh}
              countdown={refreshCountdown}
              lastSyncedAt={lastSyncedAt}
            />
          )}

          {activeTab === 'tenants' && (
            <TenantsDirectory
              tenants={tenants}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              planFilter={planFilter}
              setPlanFilter={setPlanFilter}
              onToggleStatus={handleToggleStatus}
              onToggleApproval={handleToggleApproval}
              onQuickExtend={handleQuickExtend}
              onQuickPlanChange={handleQuickPlanChange}
              onUpdateBusinessType={handleBusinessTypeChange}
              onOpenPlanModal={handleOpenPlanModal}
              onImpersonate={handleImpersonate}
              onOpenPurgeModal={(t) => {
                setPurgeModalTenant(t);
                setPurgeConfirmationText('');
                setPurgeProductsOption(false);
              }}
              onDeleteTenant={handleDeleteTenant}
              onOpenAddModal={() => setIsAddModalOpen(true)}
            />
          )}

          {activeTab === 'payments' && (
            <PaymentApprovals
              payments={payments}
              paymentStatusFilter={paymentStatusFilter}
              setPaymentStatusFilter={setPaymentStatusFilter}
              paymentPeriodFilter={paymentPeriodFilter}
              setPaymentPeriodFilter={setPaymentPeriodFilter}
              onApprovePayment={handleApprovePayment}
              onOpenRejectModal={(p) => {
                setRejectModalPayment(p);
                setRejectionReason('Transaction reference not verified in bank account.');
              }}
              onOpenLightbox={(img) => setLightboxImage(img)}
            />
          )}

          {activeTab === 'plans' && <PlansAndPricing />}

          {activeTab === 'settings' && <PlatformSettings />}

          {activeTab === 'broadcast' && (
            <SystemBroadcast
              broadcasts={broadcasts}
              onCreateBroadcast={handleCreateBroadcast}
              onDeleteBroadcast={handleDeleteBroadcast}
              submitting={broadcastSubmitting}
            />
          )}

          {activeTab === 'audit' && (
            <SecurityAuditTrail
              auditLogs={auditLogs}
              auditActionFilter={auditActionFilter}
              setAuditActionFilter={setAuditActionFilter}
              auditSearchTerm={auditSearchTerm}
              setAuditSearchTerm={setAuditSearchTerm}
            />
          )}
        </ErrorBoundary>
      </main>

      {/* Modals */}
      {/* 1. Create Client Store & Login Provisioning Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create Client Store & Provision Login"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreateTenant} className="space-y-4">
          {modalError && (
            <div className="p-3 bg-red-100 dark:bg-red-950/50 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-bold rounded-xl">
              {modalError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Shop Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Al Madina Supermart"
                value={newTenantData.name}
                onChange={(e) =>
                  setNewTenantData({ ...newTenantData, name: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Store Slug (Optional)
              </label>
              <input
                type="text"
                placeholder="auto-generated from name"
                value={newTenantData.slug}
                onChange={(e) =>
                  setNewTenantData({ ...newTenantData, slug: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          {/* Business Model / Industry Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Business Model (Industry Category) *
            </label>
            <select
              value={newTenantData.businessType}
              onChange={(e) =>
                setNewTenantData({ ...newTenantData, businessType: e.target.value })
              }
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none cursor-pointer"
            >
              <option value="GENERAL_STORE">🛒 Supermarket / Kiryana General Store</option>
              <option value="FOOTWEAR">👟 Footwear &amp; Shoe Store (Sizes 6-11 Run)</option>
              <option value="GARMENTS">👕 Garments &amp; Apparel Boutique (Sizes S-XXL)</option>
              <option value="PERFUME">🧪 Perfumery, Fragrance &amp; Attar House</option>
              <option value="COSMETICS">💄 Cosmetics, Skincare &amp; Beauty Mart</option>
              <option value="RESTAURANT_CAFE">🍔 Restaurant, Cafe &amp; Fast Food (Dine-In/Takeaway)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Owner Full Name
              </label>
              <input
                type="text"
                placeholder="Store Owner / Manager"
                value={newTenantData.ownerName}
                onChange={(e) =>
                  setNewTenantData({ ...newTenantData, ownerName: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                WhatsApp / Phone
              </label>
              <input
                type="text"
                placeholder="0300-1234567"
                value={newTenantData.phone}
                onChange={(e) =>
                  setNewTenantData({ ...newTenantData, phone: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Owner Email (Client Login) *
              </label>
              <input
                type="email"
                required
                placeholder="owner@shop.com"
                value={newTenantData.ownerEmail}
                onChange={(e) =>
                  setNewTenantData({ ...newTenantData, ownerEmail: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Password *
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
                    let gen = '';
                    for (let i = 0; i < 10; i++) gen += chars.charAt(Math.floor(Math.random() * chars.length));
                    setNewTenantData({ ...newTenantData, ownerPassword: gen });
                  }}
                  className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 font-bold"
                >
                  ⚡ Generate
                </button>
              </div>
              <input
                type="text"
                required
                placeholder="Client initial password"
                value={newTenantData.ownerPassword}
                onChange={(e) =>
                  setNewTenantData({ ...newTenantData, ownerPassword: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white font-mono placeholder-slate-400 dark:placeholder-slate-500 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Subscription Plan ({newTenantData.businessType || 'GENERAL_STORE'})
              </label>
              <select
                value={newTenantData.plan}
                onChange={(e) =>
                  setNewTenantData({ ...newTenantData, plan: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              >
                <option value="trial">✨ 14-Day Free Trial (Evaluation)</option>
                {getStoreBusinessTiers(newTenantData.businessType).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Rs. {formatNumber(p.monthlyPrice)}/mo • Rs. {formatNumber(p.annualPrice)}/yr)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Validity (Months)
              </label>
              <select
                value={newTenantData.subscriptionMonths}
                onChange={(e) =>
                  setNewTenantData({
                    ...newTenantData,
                    subscriptionMonths: e.target.value,
                  })
                }
                disabled={newTenantData.plan === 'trial'}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none disabled:opacity-50"
              >
                <option value="1">1 Month</option>
                <option value="3">3 Months</option>
                <option value="6">6 Months</option>
                <option value="12">12 Months (1 Year)</option>
                <option value="24">24 Months (2 Years)</option>
              </select>
            </div>
          </div>

          <div className="pt-3 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition min-h-[40px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center space-x-1.5 min-h-[40px] active:scale-95"
            >
              <span>{isSubmitting ? 'Provisioning...' : 'Provision Client Store & Login'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Created Client Store Credentials Confirmation Modal */}
      {createdStoreCredentials && (
        <Modal
          isOpen={!!createdStoreCredentials}
          onClose={() => setCreatedStoreCredentials(null)}
          title="🎉 Client Login Ready"
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs flex items-center space-x-2">
              <Check className="w-4 h-4 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>
                Store <strong>{createdStoreCredentials.storeName}</strong> is provisioned and ready. Hand over these login credentials to the client for immediate direct dashboard sign-in:
              </span>
            </div>

            <div className="p-3.5 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400">Store Name:</span>
                <span className="font-bold text-slate-900 dark:text-white">{createdStoreCredentials.storeName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400">Owner Name:</span>
                <span className="font-bold text-slate-900 dark:text-white">{createdStoreCredentials.ownerName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400">Business Model:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">{createdStoreCredentials.businessType}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400">Login Email:</span>
                <div className="flex items-center space-x-1.5">
                  <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{createdStoreCredentials.email}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator?.clipboard?.writeText) {
                        navigator.clipboard.writeText(createdStoreCredentials.email);
                      }
                      setCopiedSingleField('email');
                      setTimeout(() => setCopiedSingleField(''), 2000);
                    }}
                    title="Copy Email"
                    className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-500 dark:text-slate-400"
                  >
                    {copiedSingleField === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              {createdStoreCredentials.phone && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-slate-400">Mobile / WhatsApp:</span>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{createdStoreCredentials.phone}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (navigator?.clipboard?.writeText) {
                          navigator.clipboard.writeText(createdStoreCredentials.phone);
                        }
                        setCopiedSingleField('phone');
                        setTimeout(() => setCopiedSingleField(''), 2000);
                      }}
                      title="Copy Mobile"
                      className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-500 dark:text-slate-400"
                    >
                      {copiedSingleField === 'phone' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">Login Password:</span>
                <div className="flex items-center space-x-1.5">
                  <span className="font-mono font-black text-slate-900 dark:text-white text-sm bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-900/50">
                    {createdStoreCredentials.password}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator?.clipboard?.writeText) {
                        navigator.clipboard.writeText(createdStoreCredentials.password);
                      }
                      setCopiedSingleField('password');
                      setTimeout(() => setCopiedSingleField(''), 2000);
                    }}
                    title="Copy Password"
                    className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-500 dark:text-slate-400"
                  >
                    {copiedSingleField === 'password' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* 1-Tap Copy Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const text = `Email: ${createdStoreCredentials.email}\nPassword: ${createdStoreCredentials.password}`;
                  if (navigator?.clipboard?.writeText) {
                    navigator.clipboard.writeText(text);
                  }
                  setCopiedEmailPass(true);
                  setTimeout(() => setCopiedEmailPass(false), 2500);
                }}
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-2 shadow-sm active:scale-95 min-h-[42px]"
              >
                {copiedEmailPass ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    <span>Copied Email &amp; Password!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Email &amp; Password</span>
                  </>
                )}
              </button>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    const text = [
                      `🏬 NaveedPOS Client Store Account Details:`,
                      `Store: ${createdStoreCredentials.storeName}`,
                      `Owner: ${createdStoreCredentials.ownerName}`,
                      `Business Model: ${createdStoreCredentials.businessType}`,
                      `Login Email: ${createdStoreCredentials.email}`,
                      createdStoreCredentials.phone ? `Mobile/Phone: ${createdStoreCredentials.phone}` : null,
                      `Password: ${createdStoreCredentials.password}`,
                      `Login URL: ${window.location.origin}/login`,
                    ].filter(Boolean).join('\n');
                    if (navigator?.clipboard?.writeText) {
                      navigator.clipboard.writeText(text);
                    }
                    setCopiedCreatedCredentials(true);
                    setTimeout(() => setCopiedCreatedCredentials(false), 2500);
                  }}
                  className="flex-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition flex items-center justify-center space-x-1.5 min-h-[38px]"
                >
                  {copiedCreatedCredentials ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copied Full Card!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Full Details</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setCreatedStoreCredentials(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold transition min-h-[38px]"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* 2. Plan Override Modal */}
      <Modal
        isOpen={Boolean(planModalTenant)}
        onClose={() => setPlanModalTenant(null)}
        title={`Override SaaS Tier: ${planModalTenant?.name || ''}`}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleUpdatePlan} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Select Store Tier Plan ({planModalTenant?.businessType || 'GENERAL_STORE'})
              </label>
              <span className="text-[10px] text-slate-500 font-semibold">Configured Pricing</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {getStoreBusinessTiers(planModalTenant?.businessType).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedNewPlan(p.id);
                    setCustomLimits((prev) => ({
                      ...prev,
                      maxProducts: p.maxProducts >= 99999 ? 'Unlimited' : p.maxProducts,
                      maxKhataCustomers: p.maxProducts >= 99999 ? 'Unlimited' : Math.min(p.maxProducts, 1500),
                    }));
                  }}
                  className={`p-3 rounded-xl border text-left transition min-h-[56px] flex flex-col justify-between ${
                    selectedNewPlan === p.id
                      ? 'bg-brand-600 text-white font-bold border-brand-600 shadow-md ring-2 ring-brand-400/40'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-black">{p.name}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                        selectedNewPlan === p.id
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {p.badge}
                    </span>
                  </div>
                  <div className="text-[11px] font-extrabold mt-1">
                    Rs. {formatNumber(p.monthlyPrice)}{' '}
                    <span className="text-[9px] font-normal opacity-80">/ mo</span>
                  </div>
                  <div className="text-[9px] opacity-75">
                    Rs. {formatNumber(p.annualPrice)} / yr
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Max Products Quota
              </label>
              <input
                type="text"
                placeholder="e.g. 300, 1500, or Unlimited"
                value={customLimits.maxProducts}
                onChange={(e) =>
                  setCustomLimits({ ...customLimits, maxProducts: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Max Khata Customers Quota
              </label>
              <input
                type="text"
                placeholder="e.g. 50 or Unlimited"
                value={customLimits.maxKhataCustomers}
                onChange={(e) =>
                  setCustomLimits({ ...customLimits, maxKhataCustomers: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <label className="flex items-center space-x-2 text-xs font-medium cursor-pointer text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={customLimits.allowWhatsApp}
                onChange={(e) =>
                  setCustomLimits({ ...customLimits, allowWhatsApp: e.target.checked })
                }
                className="rounded text-brand-600"
              />
              <span>WhatsApp Bot</span>
            </label>
            <label className="flex items-center space-x-2 text-xs font-medium cursor-pointer text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={customLimits.allowBarcodeGen}
                onChange={(e) =>
                  setCustomLimits({ ...customLimits, allowBarcodeGen: e.target.checked })
                }
                className="rounded text-brand-600"
              />
              <span>Barcode Labels</span>
            </label>
            <label className="flex items-center space-x-2 text-xs font-medium cursor-pointer text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={customLimits.allowFractionalUnits}
                onChange={(e) =>
                  setCustomLimits({
                    ...customLimits,
                    allowFractionalUnits: e.target.checked,
                  })
                }
                className="rounded text-brand-600"
              />
              <span>Fractional Units</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Extend Validity with Upgrade (Days)
            </label>
            <input
              type="number"
              value={planExtendDays}
              onChange={(e) => setPlanExtendDays(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs font-bold text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>

          <div className="pt-3 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setPlanModalTenant(null)}
              className="px-4 py-2 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition min-h-[40px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-sm transition min-h-[40px] active:scale-95"
            >
              {isSubmitting ? 'Updating...' : 'Save Plan & Quotas'}
            </button>
          </div>
        </form>
      </Modal>

      {/* 3. Danger Zone: Hard Reset / Purge Data Modal */}
      <Modal
        isOpen={Boolean(purgeModalTenant)}
        onClose={() => setPurgeModalTenant(null)}
        title="Hard Reset & Purge Store Transactional Data"
        maxWidth="max-w-md"
      >
        <form onSubmit={handlePurgeData} className="space-y-4">
          <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/80 rounded-xl text-red-700 dark:text-red-300 text-xs space-y-1">
            <div className="font-black flex items-center space-x-1 text-red-800 dark:text-red-200">
              <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
              <span>Danger Zone: Irreversible Store Cleanup</span>
            </div>
            <p>
              This will wipe all <strong>orders, cash drawer shifts, expenses, purchases, and khata balances</strong> for{' '}
              <strong className="underline text-red-900 dark:text-white">{purgeModalTenant?.name}</strong>.
            </p>
            <p className="text-[11px] text-red-600 dark:text-red-400">
              Store owner credentials ({purgeModalTenant?.ownerEmail}) and plan status will remain preserved.
            </p>
          </div>

          <div>
            <label className="flex items-center space-x-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer mb-3">
              <input
                type="checkbox"
                checked={purgeProductsOption}
                onChange={(e) => setPurgeProductsOption(e.target.checked)}
                className="rounded text-red-600 focus:ring-red-500"
              />
              <span>Also purge catalog products (Full blank reset)</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Type <strong className="text-red-600 dark:text-red-400">PURGE</strong> to confirm:
            </label>
            <input
              type="text"
              required
              placeholder="PURGE"
              value={purgeConfirmationText}
              onChange={(e) => setPurgeConfirmationText(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-red-300 dark:border-red-700/80 rounded-xl text-base sm:text-xs font-mono font-bold text-slate-900 dark:text-white focus:ring-1 focus:ring-red-500 outline-none"
            />
          </div>

          <div className="pt-3 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setPurgeModalTenant(null)}
              className="px-4 py-2 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition min-h-[40px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPurging || purgeConfirmationText.trim().toUpperCase() !== 'PURGE'}
              className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold shadow-sm disabled:opacity-40 transition min-h-[40px] active:scale-95"
            >
              {isPurging ? 'Purging...' : 'Execute Hard Reset'}
            </button>
          </div>
        </form>
      </Modal>

      {/* 4. Reject Payment Reason Modal */}
      <Modal
        isOpen={Boolean(rejectModalPayment)}
        onClose={() => setRejectModalPayment(null)}
        title="Reject Payment Slip"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleRejectPayment} className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Provide a note for <strong>{rejectModalPayment?.tenantName}</strong> explaining why this payment proof could not be verified.
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Rejection Reason Note *
            </label>
            <textarea
              rows={3}
              required
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-1 focus:ring-red-500 outline-none"
            />
          </div>

          <div className="pt-3 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setRejectModalPayment(null)}
              className="px-4 py-2 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition min-h-[40px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold shadow-sm transition min-h-[40px] active:scale-95"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>

      {/* 5. Lightbox Modal for Receipt Screenshot */}
      <Modal
        isOpen={Boolean(lightboxImage)}
        onClose={() => setLightboxImage(null)}
        title="Attached Payment Slip / Proof"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4 text-center">
          <div className="max-h-[70vh] overflow-auto flex items-center justify-center bg-slate-100 dark:bg-slate-950 rounded-xl p-2 border border-slate-200 dark:border-slate-800">
            <img
              src={lightboxImage}
              alt="Payment Slip Proof"
              className="max-h-[65vh] object-contain rounded-lg"
            />
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => setLightboxImage(null)}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-bold rounded-xl text-xs min-h-[40px]"
            >
              Close Viewer
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SuperAdminPage;

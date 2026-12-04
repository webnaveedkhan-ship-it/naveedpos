import React, { useState, useEffect } from 'react';
import {
  Search,
  Building2,
  MessageSquare,
  Clock,
  Lock,
  Unlock,
  Check,
  UserCheck,
  Calendar,
  Layers,
  RotateCcw,
  Trash2,
  Plus,
  ExternalLink,
  Store,
  User,
  Sparkles,
  Zap,
} from 'lucide-react';
import { superAdminService } from '../../services/api';
import {
  initialIndustryPlans,
  normalizeIndustryKey,
  getStoreBusinessTiers,
  formatNumber,
  normalizePlan,
} from './PlansAndPricing';

const getBusinessTypeBadge = (type) => {
  const norm = (type || 'GENERAL_STORE').toUpperCase();
  switch (norm) {
    case 'FOOTWEAR':
      return { icon: '👟', label: 'Footwear / Shoes', color: 'bg-amber-950/60 text-amber-300 border-amber-800' };
    case 'GARMENTS':
      return { icon: '👕', label: 'Garments & Boutique', color: 'bg-blue-950/60 text-blue-300 border-blue-800' };
    case 'PERFUME':
      return { icon: '🧪', label: 'Perfumery & Attar', color: 'bg-purple-950/60 text-purple-300 border-purple-800' };
    case 'COSMETICS':
      return { icon: '💄', label: 'Cosmetics & Beauty', color: 'bg-pink-950/60 text-pink-300 border-pink-800' };
    case 'RESTAURANT_CAFE':
    case 'RESTAURANT':
    case 'CAFE':
      return { icon: '🍔', label: 'Restaurant & Cafe', color: 'bg-orange-950/60 text-orange-300 border-orange-800' };
    case 'PHARMACY':
      return { icon: '💊', label: 'Pharmacy & Medical', color: 'bg-rose-950/60 text-rose-300 border-rose-800' };
    case 'WHOLESALE':
      return { icon: '📦', label: 'Wholesale & B2B', color: 'bg-teal-950/60 text-teal-300 border-teal-800' };
    case 'SUPERMARKET':
    case 'GENERAL_STORE':
    default:
      return { icon: '🛒', label: 'Supermarket / Kiryana', color: 'bg-emerald-950/60 text-emerald-300 border-emerald-800' };
  }
};

const getTrialDaysRemaining = (tenant) => {
  const isTrial = tenant.status === 'trial' || tenant.plan === 'trial';
  if (!isTrial) return null;
  if (tenant.subscriptionExpiresAt) {
    const diff = new Date(tenant.subscriptionExpiresAt).getTime() - Date.now();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? `${days}d trial left` : 'Trial Expired';
  }
  return '14d trial left';
};

const TenantsDirectory = ({
  tenants = [],
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  planFilter,
  setPlanFilter,
  onToggleStatus,
  onToggleApproval,
  onQuickExtend,
  onQuickPlanChange,
  onUpdateBusinessType,
  onOpenPlanModal,
  onImpersonate,
  onOpenPurgeModal,
  onDeleteTenant,
  onOpenAddModal,
}) => {
  const [activeDropdownTenant, setActiveDropdownTenant] = useState(null);
  const [plansByModule, setPlansByModule] = useState(() => {
    try {
      const saved = localStorage.getItem('naveedpos_plans_pricing');
      if (saved) {
        return { ...initialIndustryPlans, ...JSON.parse(saved) };
      }
    } catch {}
    return initialIndustryPlans;
  });
  const [localBusinessTypes, setLocalBusinessTypes] = useState({});
  const [localPlans, setLocalPlans] = useState({});

  useEffect(() => {
    let isMounted = true;
    const fetchBackendPlans = async () => {
      try {
        const res = await superAdminService.getPlans();
        if (res?.data?.success && res.data.plans && isMounted) {
          const normalized = {};
          Object.keys(res.data.plans).forEach((k) => {
            if (Array.isArray(res.data.plans[k])) {
              normalized[k] = res.data.plans[k].map(normalizePlan);
            }
          });
          setPlansByModule((prev) => ({
            ...prev,
            ...normalized,
          }));
          localStorage.setItem('naveedpos_plans_pricing', JSON.stringify(normalized));
        }
      } catch (err) {
        // Fallback to initialIndustryPlans
      }
    };
    fetchBackendPlans();

    const handlePlansUpdated = () => {
      try {
        const saved = localStorage.getItem('naveedpos_plans_pricing');
        if (saved && isMounted) {
          const parsed = JSON.parse(saved);
          const normalized = {};
          Object.keys(parsed).forEach((k) => {
            if (Array.isArray(parsed[k])) {
              normalized[k] = parsed[k].map(normalizePlan);
            }
          });
          setPlansByModule((prev) => ({ ...prev, ...normalized }));
        }
      } catch {}
    };

    window.addEventListener('storage', handlePlansUpdated);
    window.addEventListener('naveedpos_plans_updated', handlePlansUpdated);
    return () => {
      isMounted = false;
      window.removeEventListener('storage', handlePlansUpdated);
      window.removeEventListener('naveedpos_plans_updated', handlePlansUpdated);
    };
  }, []);

  const handleBusinessTypeChange = (tenantId, newType) => {
    setLocalBusinessTypes((prev) => ({ ...prev, [tenantId]: newType }));
    if (onUpdateBusinessType) {
      onUpdateBusinessType(tenantId, newType);
    }
  };

  const getEffectiveBusinessType = (tenant) => {
    return localBusinessTypes[tenant._id] || tenant.businessType || 'GENERAL_STORE';
  };

  const getStorePlansForTenant = (tenant) => {
    const bType = getEffectiveBusinessType(tenant);
    return getStoreBusinessTiers(bType, plansByModule);
  };

  const getResolvedPlanValue = (tenant, storePlans) => {
    if (localPlans[tenant._id]) {
      return localPlans[tenant._id];
    }
    if (tenant.status === 'trial' || tenant.plan === 'trial') {
      return 'trial';
    }
    if (tenant.tierId && storePlans.some((p) => p.id === tenant.tierId)) {
      return tenant.tierId;
    }
    if (tenant.plan && storePlans.some((p) => p.id === tenant.plan)) {
      return tenant.plan;
    }
    const planLower = String(tenant.plan || '').toLowerCase();
    if (planLower.includes('basic') || planLower.includes('starter')) return storePlans[0]?.id || 'starter';
    if (planLower.includes('standard') || planLower.includes('pro')) return storePlans[1]?.id || 'pro';
    if (planLower.includes('premium') || planLower.includes('enterprise')) return storePlans[2]?.id || 'enterprise';
    return storePlans[0]?.id || 'trial';
  };

  const handlePlanChangeSelect = (tenant, selectedValue, storePlans) => {
    setLocalPlans((prev) => ({ ...prev, [tenant._id]: selectedValue }));
    if (selectedValue === 'trial') {
      if (onQuickPlanChange) {
        onQuickPlanChange(tenant._id, {
          plan: 'trial',
          tierId: 'trial',
          status: 'trial',
          extendDays: 14,
        });
      }
      return;
    }

    const tierIndex = storePlans.findIndex((p) => p.id === selectedValue);
    const genericPlan = tierIndex === 0 ? 'starter' : tierIndex === 1 ? 'pro' : 'enterprise';
    const selectedTier = storePlans[tierIndex] || storePlans[0];

    if (onQuickPlanChange) {
      onQuickPlanChange(tenant._id, {
        plan: genericPlan,
        tierId: selectedTier.id,
        status: 'active',
        extendDays: 30,
        customLimits: {
          maxProducts: selectedTier.maxProducts >= 99999 ? 999999 : selectedTier.maxProducts,
          dailyBills: selectedTier.dailyBills >= 99999 ? 999999 : selectedTier.dailyBills,
          maxUsers: selectedTier.maxUsers >= 999 ? 999 : selectedTier.maxUsers,
        },
      });
    }
  };

  const getPlanBadge = (tenant, storePlans, effectiveType) => {
    const selected = getResolvedPlanValue(tenant, storePlans);
    if (selected === 'trial') {
      return {
        text: '14-DAY TRIAL',
        color: 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700',
      };
    }

    let tierIndex = storePlans.findIndex((p) => p.id === selected);
    if (tierIndex === -1) {
      const planLower = String(selected).toLowerCase();
      if (planLower.includes('basic') || planLower.includes('starter')) tierIndex = 0;
      else if (planLower.includes('standard') || planLower.includes('pro')) tierIndex = 1;
      else if (planLower.includes('premium') || planLower.includes('enterprise')) tierIndex = 2;
      else tierIndex = 0;
    }

    const tier = storePlans[tierIndex] || storePlans[0];
    const normKey = normalizeIndustryKey(effectiveType);
    const suffix = tierIndex === 0 ? 'STARTER' : tierIndex === 1 ? 'PRO' : 'ENTERPRISE';
    const text = tier ? tier.id.toUpperCase() : `${normKey}_${suffix}`;

    let color = 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800';
    if (tierIndex === 0) {
      color = 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800';
    } else if (tierIndex === 1) {
      color = 'bg-brand-100 dark:bg-brand-950/60 text-brand-800 dark:text-brand-300 border border-brand-300 dark:border-brand-800';
    } else {
      color = 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-800';
    }

    return { text, color };
  };

  return (
    <div className="space-y-6">
      {/* Top Controls: Search, Filters & Action */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm dark:shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by store name, owner, phone, slug..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-base sm:text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {/* Status & Plan Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status Pills */}
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700/60">
            {['all', 'active', 'trial', 'pending', 'expired', 'suspended'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg capitalize transition ${
                  statusFilter === st
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Plan Pills */}
          <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700/60">
            {['all', 'basic', 'standard', 'premium', 'trial'].map((pl) => (
              <button
                key={pl}
                onClick={() => setPlanFilter(pl)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg capitalize transition ${
                  planFilter === pl
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {pl}
              </button>
            ))}
          </div>

          <button
            onClick={onOpenAddModal}
            className="flex items-center space-x-1.5 px-4 py-2 bg-gradient-to-r from-brand-600 to-emerald-600 hover:from-brand-500 hover:to-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-600/30 transition min-h-[40px] active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Store</span>
          </button>
        </div>
      </div>

      {/* Tenants View: Desktop Table + Mobile Card Stream */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm dark:shadow-md overflow-hidden">
        {/* Mobile View: High-Touch Card Stream (< md) */}
        <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800/80">
          {(tenants || []).length === 0 ? (
            <div className="py-12 text-center text-slate-500 p-4">
              <Building2 className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-400" />
              <p className="font-semibold text-sm">No registered stores matching your filters</p>
            </div>
          ) : (
            (tenants || []).map((t) => (
              <div key={t._id} className="p-4 space-y-3 bg-slate-50/50 dark:bg-slate-950/40">
                {/* Header: Shop Name & Status */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-black text-slate-900 dark:text-white text-sm">{t.name}</h4>
                    <div className="text-xs text-slate-700 dark:text-slate-300 font-semibold mt-0.5">
                      👤 {t.ownerName || 'Store Admin'}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                      <span>{t.slug}</span>
                      <span> • </span>
                      <span className="text-slate-400 dark:text-slate-500">{t.city || 'Pakistan'}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <button
                      onClick={() => onToggleStatus(t._id, t.status)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase transition inline-flex items-center space-x-1 shadow-xs ${
                        t.status === 'active'
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : t.status === 'trial'
                          ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                          : t.status === 'pending'
                          ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                          : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                      }`}
                    >
                      {t.status === 'suspended' ? <Lock className="w-3 h-3" /> : t.status === 'pending' ? <Clock className="w-3 h-3" /> : <Check className="w-3 h-3" />}
                      <span>{t.status}</span>
                    </button>
                    {onToggleApproval && (
                      <button
                        type="button"
                        onClick={() => onToggleApproval(t._id, t.isApproved !== false && t.accessAllowed !== false)}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold border transition inline-flex items-center space-x-1 ${
                          t.isApproved !== false && t.accessAllowed !== false
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-700 dark:hover:text-rose-300'
                            : 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 hover:text-emerald-800 dark:hover:text-emerald-300'
                        }`}
                        title={
                          t.isApproved !== false && t.accessAllowed !== false
                            ? 'Approved for Sign-In. Click to Revoke.'
                            : 'Sign-In Blocked / Pending. Click to Approve.'
                        }
                      >
                        {t.isApproved !== false && t.accessAllowed !== false ? (
                          <>
                            <Unlock className="w-2.5 h-2.5" />
                            <span>Sign-In Allowed</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-2.5 h-2.5" />
                            <span>Approve Sign-In</span>
                          </>
                        )}
                      </button>
                    )}
                    {getTrialDaysRemaining(t) && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                        ✨ {getTrialDaysRemaining(t)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Business Model Badge & Quick Selector */}
                {(() => {
                  const effectiveType = getEffectiveBusinessType(t);
                  const bBadge = getBusinessTypeBadge(effectiveType);
                  return (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bg-slate-100/70 dark:bg-slate-900/60 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase">Model:</span>
                        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border inline-flex items-center space-x-1 ${bBadge.color}`}>
                          <span>{bBadge.icon}</span>
                          <span>{bBadge.label}</span>
                        </span>
                      </div>
                      {onUpdateBusinessType && (
                        <select
                          value={effectiveType.toUpperCase()}
                          onChange={(e) => handleBusinessTypeChange(t._id, e.target.value)}
                          className="text-[11px] font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-800 dark:text-slate-200 focus:ring-1 focus:ring-brand-500 cursor-pointer"
                          title="Switch store business model"
                        >
                          <option value="GENERAL_STORE">🛒 Supermarket / Kiryana</option>
                          <option value="FOOTWEAR">👟 Footwear / Shoes</option>
                          <option value="GARMENTS">👕 Garments &amp; Boutique</option>
                          <option value="PERFUME">🧪 Perfumery &amp; Attar</option>
                          <option value="COSMETICS">💄 Cosmetics &amp; Beauty</option>
                          <option value="RESTAURANT_CAFE">🍔 Restaurant &amp; Cafe</option>
                          <option value="PHARMACY">💊 Pharmacy &amp; Medical</option>
                          <option value="WHOLESALE">📦 Wholesale &amp; Distribution</option>
                        </select>
                      )}
                    </div>
                  );
                })()}

                {/* Owner & WhatsApp */}
                <div className="flex items-center justify-between text-xs bg-slate-100 dark:bg-slate-900/80 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="truncate mr-2">
                    <div className="text-slate-800 dark:text-slate-300 font-medium truncate">{t.ownerEmail}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{t.phone || 'No phone'}</div>
                  </div>
                  {t.whatsappUrl && (
                    <a
                      href={t.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center space-x-1 shadow-sm flex-shrink-0 min-h-[36px]"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>

                {/* Plan Tier & Quota */}
                {(() => {
                  const effectiveType = getEffectiveBusinessType(t);
                  const storePlans = getStorePlansForTenant(t);
                  const planValue = getResolvedPlanValue(t, storePlans);
                  const badge = getPlanBadge(t, storePlans, effectiveType);
                  return (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 bg-slate-100/70 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold uppercase">
                            SaaS Plan Tier
                          </span>
                          <span className={`px-1.5 py-0.2 rounded text-[9px] font-black uppercase tracking-wider ${badge.color}`}>
                            {badge.text}
                          </span>
                        </div>
                        <select
                          value={planValue}
                          onChange={(e) => handlePlanChangeSelect(t, e.target.value, storePlans)}
                          className="w-full text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-900 dark:text-white focus:ring-1 focus:ring-brand-500 cursor-pointer"
                          title="Select Subscription Plan or 14-Day Free Trial"
                        >
                          <option value="trial">
                            ✨ 14-Day Free Trial {getTrialDaysRemaining(t) ? `(${getTrialDaysRemaining(t)})` : ''}
                          </option>
                          {storePlans.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} (Rs. {formatNumber(p.monthlyPrice)}/mo • Rs. {formatNumber(p.annualPrice)}/yr)
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="p-2.5 bg-slate-100/70 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold uppercase mb-1">
                          Validity Status
                        </span>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {t.subscriptionExpiresAt
                            ? new Date(t.subscriptionExpiresAt).toLocaleDateString('en-PK', {
                                day: '2-digit',
                                month: 'short',
                              })
                            : 'No Expiry'}
                        </div>
                        <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold flex items-center space-x-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>{t.expiryCountdownText}</span>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Mobile Touch Quick Actions Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="inline-flex rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-[11px] font-bold">
                    <button
                      onClick={() => onQuickExtend(t._id, 7)}
                      className="px-2 py-1.5 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700"
                    >
                      +7d
                    </button>
                    <span className="w-px bg-slate-300 dark:bg-slate-700" />
                    <button
                      onClick={() => onQuickExtend(t._id, 14)}
                      className="px-2 py-1.5 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700"
                    >
                      +14d
                    </button>
                    <span className="w-px bg-slate-300 dark:bg-slate-700" />
                    <button
                      onClick={() => onQuickExtend(t._id, 30)}
                      className="px-2.5 py-1.5 text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-black"
                    >
                      +30d
                    </button>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => onImpersonate(t)}
                      className="px-2.5 py-1.5 bg-indigo-950/60 hover:bg-indigo-900 text-indigo-300 border border-indigo-800 rounded-lg text-xs font-bold flex items-center space-x-1"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Login</span>
                    </button>

                    <button
                      onClick={() => onOpenPlanModal(t)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg"
                      title="Custom Quotas"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onDeleteTenant(t)}
                      className="p-1.5 bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border border-rose-800/60 rounded-lg"
                      title="Delete Store"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop View: Full Data Table (hidden on mobile, visible md:block) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850/80 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">Store &amp; Owner</th>
                <th className="py-3.5 px-4">Business Model</th>
                <th className="py-3.5 px-4">Plan &amp; 14-Day Trial</th>
                <th className="py-3.5 px-4">Expiry Date</th>
                <th className="py-3.5 px-4">Product Usage</th>
                <th className="py-3.5 px-4 text-center">Status Toggle</th>
                <th className="py-3.5 px-4 text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 text-xs">
              {(tenants || []).length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500">
                    <Building2 className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-400" />
                    <p className="font-semibold text-sm">No registered stores matching your filters</p>
                  </td>
                </tr>
              ) : (
                (tenants || []).map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                    {/* Shop Name & Owner */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white text-sm">
                        {t.name}
                      </div>
                      <div className="text-xs text-slate-700 dark:text-slate-300 font-semibold mt-0.5">
                        👤 {t.ownerName || 'Store Admin'}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono flex items-center space-x-1 mt-0.5">
                        <span>{t.slug}</span>
                        <span>•</span>
                        <span className="text-slate-400 dark:text-slate-500">{t.city || 'Pakistan'}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 flex items-center space-x-1">
                        <span className="truncate">{t.ownerEmail}</span>
                        {t.phone && <span>• {t.phone}</span>}
                        {t.whatsappUrl && (
                          <a
                            href={t.whatsappUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center space-x-1 px-1 py-0.2 bg-emerald-950/60 text-emerald-400 rounded text-[9px] font-bold border border-emerald-800/60 ml-1"
                            title="Direct WhatsApp"
                          >
                            <MessageSquare className="w-2.5 h-2.5" />
                            <span>WA</span>
                          </a>
                        )}
                      </div>
                    </td>

                    {/* Selected Business Model & Quick Selector */}
                    <td className="py-3.5 px-4 min-w-[175px]">
                      {(() => {
                        const effectiveType = getEffectiveBusinessType(t);
                        const bBadge = getBusinessTypeBadge(effectiveType);
                        return (
                          <div className="space-y-1.5">
                            <div className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border ${bBadge.color}`}>
                              <span>{bBadge.icon}</span>
                              <span>{bBadge.label}</span>
                            </div>
                            {onUpdateBusinessType && (
                              <select
                                value={effectiveType.toUpperCase()}
                                onChange={(e) => handleBusinessTypeChange(t._id, e.target.value)}
                                className="w-full text-[11px] font-bold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-800 dark:text-slate-200 focus:ring-1 focus:ring-brand-500 cursor-pointer block"
                                title="Switch store business model"
                              >
                                <option value="GENERAL_STORE">🛒 Supermarket / Kiryana</option>
                                <option value="FOOTWEAR">👟 Footwear / Shoes</option>
                                <option value="GARMENTS">👕 Garments &amp; Boutique</option>
                                <option value="PERFUME">🧪 Perfumery &amp; Attar</option>
                                <option value="COSMETICS">💄 Cosmetics &amp; Beauty</option>
                                <option value="RESTAURANT_CAFE">🍔 Restaurant &amp; Cafe</option>
                                <option value="PHARMACY">💊 Pharmacy &amp; Medical</option>
                                <option value="WHOLESALE">📦 Wholesale &amp; Distribution</option>
                              </select>
                            )}
                          </div>
                        );
                      })()}
                    </td>

                    {/* Current Plan Tier & 14-Day Free Trial Status */}
                    <td className="py-3.5 px-4 min-w-[220px]">
                      {(() => {
                        const effectiveType = getEffectiveBusinessType(t);
                        const storePlans = getStorePlansForTenant(t);
                        const planValue = getResolvedPlanValue(t, storePlans);
                        const badge = getPlanBadge(t, storePlans, effectiveType);
                        return (
                          <div>
                            <div className="flex items-center space-x-1.5 mb-1.5 flex-wrap gap-1">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${badge.color}`}>
                                {badge.text}
                              </span>
                              {getTrialDaysRemaining(t) && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                                  ✨ {getTrialDaysRemaining(t)}
                                </span>
                              )}
                            </div>
                            {/* Business-Specific Plan Dropdown */}
                            <select
                              value={planValue}
                              onChange={(e) => handlePlanChangeSelect(t, e.target.value, storePlans)}
                              className="w-full text-[11px] font-bold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-900 dark:text-slate-200 focus:ring-1 focus:ring-brand-500 cursor-pointer"
                              title="Switch Plan Tier (Store Specialized Plans or 14-Day Trial)"
                            >
                              <option value="trial">
                                ✨ 14-Day Free Trial {getTrialDaysRemaining(t) ? `(${getTrialDaysRemaining(t)})` : ''}
                              </option>
                              {storePlans.map((plan) => (
                                <option key={plan.id} value={plan.id}>
                                  {plan.name} (Rs. {formatNumber(plan.monthlyPrice)}/mo • Rs. {formatNumber(plan.annualPrice)}/yr)
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => onOpenPlanModal(t)}
                              className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 font-bold underline underline-offset-2 mt-1 block"
                            >
                              Custom Limits &rarr;
                            </button>
                          </div>
                        );
                      })()}
                    </td>

                    {/* Expiry Date & Countdown */}
                    <td className="py-3.5 px-4">
                      <div className="text-slate-700 dark:text-slate-300 font-medium">
                        {t.subscriptionExpiresAt
                          ? new Date(t.subscriptionExpiresAt).toLocaleDateString('en-PK', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : 'No Expiry'}
                      </div>
                      <div
                        className={`text-[11px] font-semibold flex items-center space-x-1 mt-0.5 ${
                          t.isExpired
                            ? 'text-red-500 dark:text-red-400'
                            : t.daysRemaining <= 5
                            ? 'text-amber-500 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <Clock className="w-3 h-3 flex-shrink-0" />
                        <span>{t.expiryCountdownText}</span>
                      </div>
                    </td>

                    {/* Product Usage Count */}
                    <td className="py-3.5 px-4 min-w-[140px]">
                      <div className="text-slate-800 dark:text-slate-200 font-bold text-[11px]">
                        {t.usage?.productsUsageText || `${t.usage?.products || 0} products`}
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1.5">
                        <div
                          className={`h-full rounded-full transition-all ${
                            t.usage?.productsPercentage >= 95
                              ? 'bg-red-500'
                              : t.usage?.productsPercentage >= 80
                              ? 'bg-amber-500'
                              : 'bg-brand-500'
                          }`}
                          style={{ width: `${t.usage?.productsPercentage || 0}%` }}
                        />
                      </div>
                    </td>

                    {/* Instant Status Toggle & Sign-In Approval */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex flex-col items-center gap-1.5">
                        <button
                          onClick={() => onToggleStatus(t._id, t.status)}
                          className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase transition inline-flex items-center space-x-1.5 shadow-xs ${
                            t.status === 'active'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 hover:bg-red-100 dark:hover:bg-red-950/60 hover:text-red-700 dark:hover:text-red-300 hover:border-red-300 dark:hover:border-red-800'
                              : t.status === 'trial'
                              ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800'
                              : t.status === 'pending'
                              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                              : 'bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 hover:text-emerald-800 dark:hover:text-emerald-300 hover:border-emerald-300 dark:hover:border-emerald-800'
                          }`}
                          title={
                            t.status === 'suspended'
                              ? 'Store locked. Click to Unlock.'
                              : 'Click to Suspend Store (Instant HTTP 403 Lock)'
                          }
                        >
                          {t.status === 'suspended' ? (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>Suspended</span>
                            </>
                          ) : t.status === 'pending' ? (
                            <>
                              <Clock className="w-3 h-3" />
                              <span>Pending</span>
                            </>
                          ) : (
                            <>
                              <Check className="w-3 h-3" />
                              <span>{t.status}</span>
                            </>
                          )}
                        </button>

                        {onToggleApproval && (
                          <button
                            type="button"
                            onClick={() =>
                              onToggleApproval(
                                t._id,
                                t.isApproved !== false && t.accessAllowed !== false
                              )
                            }
                            className={`px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold border transition inline-flex items-center space-x-1 ${
                              t.isApproved !== false && t.accessAllowed !== false
                                ? 'bg-slate-100 dark:bg-slate-800/80 text-emerald-700 dark:text-emerald-300 border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-300'
                                : 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 hover:text-emerald-800 dark:hover:text-emerald-300'
                            }`}
                            title={
                              t.isApproved !== false && t.accessAllowed !== false
                                ? 'Authorized to Sign In. Click to Revoke Sign-In Access.'
                                : 'Sign-In Blocked / Pending. Click to Approve Sign-In Access.'
                            }
                          >
                            {t.isApproved !== false && t.accessAllowed !== false ? (
                              <>
                                <Unlock className="w-2.5 h-2.5" />
                                <span>Approved</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-2.5 h-2.5" />
                                <span>Approve</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </td>

                    {/* Quick 1-Click Extensions & Impersonate */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1">
                        {/* 1-Click Extension Dropdown / Quick Buttons */}
                        <div className="inline-flex rounded-lg shadow-xs overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                          <button
                            onClick={() => onQuickExtend(t._id, 7)}
                            className="px-1.5 py-1 text-[10px] font-bold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                            title="Extend +7 Days"
                          >
                            +7d
                          </button>
                          <span className="w-px bg-slate-300 dark:bg-slate-700" />
                          <button
                            onClick={() => onQuickExtend(t._id, 14)}
                            className="px-1.5 py-1 text-[10px] font-bold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                            title="Extend +14 Days"
                          >
                            +14d
                          </button>
                          <span className="w-px bg-slate-300 dark:bg-slate-700" />
                          <button
                            onClick={() => onQuickExtend(t._id, 30)}
                            className="px-2 py-1 text-[10px] font-bold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                            title="Extend +30 Days (1 Month)"
                          >
                            +30d
                          </button>
                          <span className="w-px bg-slate-300 dark:bg-slate-700" />
                          <button
                            onClick={() => onQuickExtend(t._id, 365)}
                            className="px-2 py-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                            title="Extend +365 Days (1 Year)"
                          >
                            +365d
                          </button>
                        </div>

                        {/* Impersonate Store Button */}
                        <button
                          onClick={() => onImpersonate(t)}
                          className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-lg text-xs font-bold transition flex items-center space-x-1"
                          title="Impersonate Store (Remote Troubleshooting Session)"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Login as Shop</span>
                        </button>

                        {/* Hard Reset / Purge */}
                        <button
                          onClick={() => onOpenPurgeModal(t)}
                          className="p-1 hover:bg-amber-950/60 text-amber-400 rounded-lg transition"
                          title="Hard Reset Store Test Data"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => onDeleteTenant(t)}
                          className="p-1 hover:bg-red-950/60 text-red-400 rounded-lg transition"
                          title="Delete Store Permanently"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TenantsDirectory;

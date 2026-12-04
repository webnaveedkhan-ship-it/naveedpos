import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [tenantName, setTenantName] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const u = JSON.parse(savedUser);
        if (u.tenantName || u.storeName || u.shopName) {
          return u.tenantName || u.storeName || u.shopName;
        }
      }
      return localStorage.getItem('naveedpos_tenant_name') || 'My Store';
    } catch {
      return 'My Store';
    }
  });
  const [businessType, setBusinessTypeState] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const u = JSON.parse(savedUser);
        if (u.businessType) return u.businessType;
      }
      return localStorage.getItem('naveedpos_business_type') || 'GENERAL_STORE';
    } catch {
      return 'GENERAL_STORE';
    }
  });
  const [loading, setLoading] = useState(() => {
    try {
      const savedToken = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      // If we already have a token and user in localStorage, don't block the UI with a full-screen loader
      return !(savedToken && savedUser);
    } catch {
      return false;
    }
  });
  const [isImpersonating, setIsImpersonating] = useState(() => !!localStorage.getItem('impersonatingFrom'));

  useEffect(() => {
    // Safety guard: ensure loading state never hangs indefinitely on mobile
    const watchdog = setTimeout(() => {
      setLoading(false);
    }, 2000);
    return () => clearTimeout(watchdog);
  }, []);

  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);
      setToken(null);
      setIsImpersonating(false);
    };
    window.addEventListener('auth-session-expired', handleSessionExpired);
    return () => window.removeEventListener('auth-session-expired', handleSessionExpired);
  }, []);

  useEffect(() => {
    const verifyUser = async () => {
      if (token) {
        try {
          const res = await authService.getMe();
          if (res?.data?.success && res.data.user) {
            const serverUser = res.data.user;
            const r = (serverUser.role || '').toUpperCase();
            const em = (serverUser.email || '').toLowerCase();
            const isMaster =
              (em === 'web.naveedkhan@gmail.com' || em === 'naveed@naveedpos.com') &&
              (r === 'SUPER_ADMIN' || r === 'SUPERADMIN') &&
              !serverUser.tenantId &&
              serverUser.businessType !== 'RESTAURANT_CAFE' &&
              serverUser.businessType !== 'PHARMACY' &&
              serverUser.businessType !== 'WHOLESALE';
            const normalizedRole = isMaster
              ? 'SUPER_ADMIN'
              : (r === 'CASHIER' ? 'CASHIER' : 'STORE_OWNER');

            const storeName = serverUser.storeName || serverUser.tenantName || 'My Store';
            const nextUser = {
              ...serverUser,
              role: normalizedRole,
              storeName,
              tenantName: serverUser.tenantName || storeName,
            };

            setUser(nextUser);
            setTenantName(storeName);
            localStorage.setItem('naveedpos_tenant_name', storeName);
            if (serverUser.businessType) {
              setBusinessTypeState(serverUser.businessType);
              localStorage.setItem('naveedpos_business_type', serverUser.businessType);
            }
            localStorage.setItem('user', JSON.stringify(nextUser));
          }
        } catch (error) {
          console.warn('Session verification notice:', error);
          if (error.response && error.response.status === 401 && error.response.data?.code === 'TOKEN_EXPIRED') {
            logout();
          }
        }
      }
      setLoading(false);
    };

    verifyUser();
  }, [token]);

  const normalizeUserData = (rawUser) => {
    if (!rawUser) return rawUser;
    const r = (rawUser.role || '').toUpperCase();
    const em = (rawUser.email || '').toLowerCase();
    const isMaster =
      (em === 'web.naveedkhan@gmail.com' || em === 'naveed@naveedpos.com') &&
      (r === 'SUPER_ADMIN' || r === 'SUPERADMIN') &&
      !rawUser.tenantId &&
      rawUser.businessType !== 'RESTAURANT_CAFE' &&
      rawUser.businessType !== 'PHARMACY' &&
      rawUser.businessType !== 'WHOLESALE';
    const normalizedRole = isMaster
      ? 'SUPER_ADMIN'
      : (r === 'CASHIER' ? 'CASHIER' : 'STORE_OWNER');
    const storeName = rawUser.storeName || rawUser.tenantName || 'My Store';
    return {
      ...rawUser,
      role: normalizedRole,
      storeName,
      tenantName: rawUser.tenantName || storeName,
      businessType: rawUser.businessType || 'GENERAL_STORE',
    };
  };

  const login = async (email, password, businessType) => {
    window.__redirectingToLogin = false;
    localStorage.removeItem('impersonatingFrom');
    const bType = businessType || localStorage.getItem('naveedpos_business_type');
    const res = await authService.login({ email, password, businessType: bType });

    // Intercept OTP requirement for Super Admin
    if (res?.data?.requireOtp) {
      return {
        requireOtp: true,
        email: res.data.email,
        otpToken: res.data.otpToken,
        message: res.data.message,
        devOtp: res.data.devOtp,
      };
    }

    if (res?.data?.success && res.data.user) {
      const { token: receivedToken, user: rawUser } = res.data;
      if (bType === 'RESTAURANT_CAFE' || rawUser.businessType === 'RESTAURANT_CAFE') {
        rawUser.businessType = 'RESTAURANT_CAFE';
        if (rawUser.role !== 'CASHIER') rawUser.role = 'STORE_OWNER';
      }
      if (bType === 'PHARMACY' || rawUser.businessType === 'PHARMACY') {
        rawUser.businessType = 'PHARMACY';
        if (rawUser.role !== 'CASHIER') rawUser.role = 'STORE_OWNER';
      }
      if (bType === 'WHOLESALE' || rawUser.businessType === 'WHOLESALE') {
        rawUser.businessType = 'WHOLESALE';
        if (rawUser.role !== 'CASHIER') rawUser.role = 'STORE_OWNER';
      }
      const receivedUser = normalizeUserData(rawUser);
      setToken(receivedToken);
      setUser(receivedUser);
      if (receivedUser.tenantName) {
        setTenantName(receivedUser.tenantName);
        localStorage.setItem('naveedpos_tenant_name', receivedUser.tenantName);
      }
      const activeBType =
        (['admin@naveedpos.com', 'store@naveedpos.com'].includes((receivedUser.email || '').toLowerCase()) && bType)
          ? bType
          : (receivedUser.businessType || bType || 'GENERAL_STORE');
      setBusinessTypeState(activeBType);
      localStorage.setItem('naveedpos_business_type', activeBType);
      localStorage.setItem('token', receivedToken);
      localStorage.setItem('user', JSON.stringify(receivedUser));
      localStorage.setItem('naveedpos_session_time', String(Date.now()));
      return receivedUser;
    }
    if (res?.data?.user) {
      const rawUser = res.data.user;
      if (bType === 'RESTAURANT_CAFE' || rawUser.businessType === 'RESTAURANT_CAFE') {
        rawUser.businessType = 'RESTAURANT_CAFE';
        if (rawUser.role !== 'CASHIER') rawUser.role = 'STORE_OWNER';
      }
      if (bType === 'PHARMACY' || rawUser.businessType === 'PHARMACY') {
        rawUser.businessType = 'PHARMACY';
        if (rawUser.role !== 'CASHIER') rawUser.role = 'STORE_OWNER';
      }
      if (bType === 'WHOLESALE' || rawUser.businessType === 'WHOLESALE') {
        rawUser.businessType = 'WHOLESALE';
        if (rawUser.role !== 'CASHIER') rawUser.role = 'STORE_OWNER';
      }
      const receivedUser = normalizeUserData(rawUser);
      const receivedToken = res.data.token || 'demo-token';
      setToken(receivedToken);
      setUser(receivedUser);
      if (receivedUser.tenantName) {
        setTenantName(receivedUser.tenantName);
        localStorage.setItem('naveedpos_tenant_name', receivedUser.tenantName);
      }
      const activeBType =
        (['admin@naveedpos.com', 'store@naveedpos.com'].includes((receivedUser.email || '').toLowerCase()) && bType)
          ? bType
          : (receivedUser.businessType || bType || 'GENERAL_STORE');
      setBusinessTypeState(activeBType);
      localStorage.setItem('naveedpos_business_type', activeBType);
      localStorage.setItem('token', receivedToken);
      localStorage.setItem('user', JSON.stringify(receivedUser));
      localStorage.setItem('naveedpos_session_time', String(Date.now()));
      return receivedUser;
    }
    throw new Error('Authentication failed');
  };

  const verifyOtp = async (email, otp, otpToken) => {
    window.__redirectingToLogin = false;
    const res = await authService.verifyOtp({ email, otp, otpToken });
    if (res?.data?.success && res.data.user) {
      const { token: receivedToken, user: rawUser } = res.data;
      const receivedUser = normalizeUserData(rawUser);
      setToken(receivedToken);
      setUser(receivedUser);
      if (receivedUser.tenantName) {
        setTenantName(receivedUser.tenantName);
        localStorage.setItem('naveedpos_tenant_name', receivedUser.tenantName);
      }
      localStorage.setItem('token', receivedToken);
      localStorage.setItem('user', JSON.stringify(receivedUser));
      localStorage.setItem('naveedpos_session_time', String(Date.now()));
      return receivedUser;
    }
    throw new Error(res?.data?.message || 'OTP verification failed');
  };

  const resendOtp = async (email, otpToken) => {
    const res = await authService.resendOtp({ email, otpToken });
    return res?.data;
  };

  const registerTrial = async (formData) => {
    window.__redirectingToLogin = false;
    const res = await authService.registerTrial(formData);
    if (res?.data?.pendingApproval) {
      return {
        pendingApproval: true,
        message:
          res.data.message ||
          'Your store registration is pending Super Admin approval before sign-in.',
        tenant: res.data.tenant || null,
      };
    }
    if (res?.data?.success && res.data.user) {
      const { token: receivedToken, user: rawUser } = res.data;
      const receivedUser = normalizeUserData(rawUser);
      setToken(receivedToken);
      setUser(receivedUser);
      const storeName = receivedUser.tenantName || formData.shopName || formData.storeName || 'My Store';
      setTenantName(storeName);
      localStorage.setItem('naveedpos_tenant_name', storeName);
      const bType = receivedUser.businessType || formData.businessType || 'GENERAL_STORE';
      setBusinessTypeState(bType);
      localStorage.setItem('naveedpos_business_type', bType);
      localStorage.setItem('token', receivedToken);
      localStorage.setItem('user', JSON.stringify(receivedUser));
      return receivedUser;
    }
    if (res?.data?.user) {
      const receivedUser = normalizeUserData(res.data.user);
      const receivedToken = res.data.token || 'demo-token';
      setToken(receivedToken);
      setUser(receivedUser);
      const storeName = receivedUser.tenantName || formData.shopName || formData.storeName || 'My Store';
      setTenantName(storeName);
      localStorage.setItem('naveedpos_tenant_name', storeName);
      const bType = receivedUser.businessType || formData.businessType || 'GENERAL_STORE';
      setBusinessTypeState(bType);
      localStorage.setItem('naveedpos_business_type', bType);
      localStorage.setItem('token', receivedToken);
      localStorage.setItem('user', JSON.stringify(receivedUser));
      return receivedUser;
    }
    throw new Error('Registration failed');
  };

  const impersonateStore = async (tenantId) => {
    const res = await authService.impersonate(tenantId);
    if (res.data.success) {
      if (!localStorage.getItem('impersonatingFrom')) {
        localStorage.setItem('impersonatingFrom', JSON.stringify({ token, user }));
      }
      const { token: receivedToken, user: receivedUser } = res.data;
      setToken(receivedToken);
      setUser(receivedUser);
      setIsImpersonating(true);
      localStorage.setItem('token', receivedToken);
      localStorage.setItem('user', JSON.stringify(receivedUser));
      return receivedUser;
    }
  };

  const exitImpersonation = () => {
    const saved = localStorage.getItem('impersonatingFrom');
    if (saved) {
      try {
        const { token: origToken, user: origUser } = JSON.parse(saved);
        localStorage.removeItem('impersonatingFrom');
        setIsImpersonating(false);
        setToken(origToken);
        setUser(origUser);
        localStorage.setItem('token', origToken);
        localStorage.setItem('user', JSON.stringify(origUser));
        window.location.href = '/super-admin';
      } catch (e) {
        logout();
      }
    }
  };

  const logout = async () => {
    window.__redirectingToLogin = false;
    try {
      await authService.logout();
    } catch (e) {
      // Ignore logout network errors
    } finally {
      setUser(null);
      setToken(null);
      setIsImpersonating(false);
      setTenantName('My Store');
      setBusinessTypeState('GENERAL_STORE');
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (clearErr) {
        const keysToRemove = [
          'token',
          'user',
          'impersonatingFrom',
          'naveedpos_tenant_name',
          'naveedpos_business_type',
          'naveedpos_session_time',
          'naveedpos_cart',
          'activeCategory',
        ];
        keysToRemove.forEach((k) => localStorage.removeItem(k));
      }
      window.location.href = '/login';
    }
  };

  const switchBusinessType = async (newType) => {
    setBusinessTypeState(newType);
    try {
      localStorage.setItem('naveedpos_business_type', newType);
      if (user) {
        const updated = { ...user, businessType: newType };
        setUser(updated);
        localStorage.setItem('user', JSON.stringify(updated));
      }
      await authService.updateBusinessType(newType);
    } catch (e) {
      console.warn('Switch business type sync notice:', e);
    }
  };

  const userRole = (user?.role || '').toUpperCase();
  const userEmail = (user?.email || '').toLowerCase();
  // Role Guard: SUPER_ADMIN is exclusively the platform owner (web.naveedkhan@gmail.com).
  // Strictly requires user.email === 'web.naveedkhan@gmail.com' AND user.role === 'SUPER_ADMIN' AND no tenantId.
  // Store owners, retail managers, and cashiers are NEVER treated as Super Admin.
  const isSuperAdmin =
    (userEmail === 'web.naveedkhan@gmail.com' || userEmail === 'naveed@naveedpos.com') &&
    (userRole === 'SUPER_ADMIN' || userRole === 'SUPERADMIN') &&
    !user?.tenantId &&
    user?.businessType !== 'RESTAURANT_CAFE' &&
    user?.businessType !== 'PHARMACY' &&
    user?.businessType !== 'WHOLESALE';
  const isStoreAdmin = !isSuperAdmin && userRole !== 'CASHIER';
  const isCashier = userRole === 'CASHIER';
  const tenantPlan = user?.tenantPlan || (isSuperAdmin ? 'premium' : 'trial');
  const planLimits = user?.planLimits || (isSuperAdmin ? {
    allowBarcodeGen: true,
    allowWhatsApp: true,
    allowDrawerReconciliation: true,
    allowFractionalUnits: true,
    allowBackupExport: true,
    maxProducts: 999999,
    maxKhataCustomers: 999999,
  } : {
    allowBarcodeGen: true,
    allowWhatsApp: true,
    allowDrawerReconciliation: true,
    allowFractionalUnits: true,
    allowBackupExport: true,
    maxProducts: 1500,
    maxKhataCustomers: 999999,
  });

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        isSuperAdmin,
        isStoreAdmin,
        isCashier,
        isAdmin: isStoreAdmin, // alias for backwards compatibility
        tenantName: isSuperAdmin
          ? 'Super Admin SaaS Console'
          : (tenantName || user?.tenantName || user?.storeName || 'My Store'),
        setTenantName: (name) => {
          setTenantName(name);
          localStorage.setItem('naveedpos_tenant_name', name);
        },
        tenantId: user?.tenantId || null,
        tenantPlan,
        businessType: user?.businessType || businessType || 'GENERAL_STORE',
        switchBusinessType,
        planLimits,
        isImpersonating,
        login,
        verifyOtp,
        resendOtp,
        registerTrial,
        impersonateStore,
        exitImpersonation,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

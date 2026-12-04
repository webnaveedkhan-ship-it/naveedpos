import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import {
  getPendingOrders,
  getPendingKhata,
  getPendingCount,
  markOrderSynced,
  markOrderFailed,
  markKhataSynced,
  openOfflineDB,
} from '../utils/offlineDb';
import { api, orderService, khataService } from '../services/api';

const OfflineSyncContext = createContext();

export const OfflineSyncProvider = ({ children }) => {
  const { user } = useAuth();
  const tenantId = user?.tenantId || user?._id || localStorage.getItem('naveedpos_tenant_id') || 'default_store';

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [serverReachable, setServerReachable] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [pendingKhata, setPendingKhata] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState(null);
  const [syncNotification, setSyncNotification] = useState(null);
  const [syncErrors, setSyncErrors] = useState([]);

  const isSyncingRef = useRef(false);
  const probeTimerRef = useRef(null);
  const prevOnlineRef = useRef(typeof navigator !== 'undefined' ? navigator.onLine : true);

  // Refresh pending count & lists from IndexedDB
  const refreshPendingQueue = useCallback(async () => {
    if (!tenantId) return;
    try {
      const [orders, khata] = await Promise.all([
        getPendingOrders(tenantId),
        getPendingKhata(tenantId),
      ]);
      setPendingOrders(orders);
      setPendingKhata(khata);
      setPendingCount((orders.length || 0) + (khata.length || 0));
    } catch (err) {
      console.warn('refreshPendingQueue warning:', err);
    }
  }, [tenantId]);

  // Robust live connectivity probe against backend /api/health and origin
  const checkConnectivity = useCallback(async () => {
    let networkReachable = typeof navigator !== 'undefined' ? navigator.onLine : true;

    // 1. Try real HTTP probe to /api/health
    try {
      const res = await api.get('/health', {
        timeout: 4000,
        headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate' },
      });
      const reachable = res.status >= 200 && res.status < 400;
      setIsOnline(true);
      setServerReachable(reachable);
      return true;
    } catch {
      // API health failed, check if origin or head request is reachable
      try {
        if (typeof window !== 'undefined') {
          const pingRes = await fetch(window.location.origin + '/favicon.ico', {
            method: 'HEAD',
            cache: 'no-store',
            mode: 'no-cors',
          });
          setIsOnline(true);
          setServerReachable(true);
          return true;
        }
      } catch {
        // If fetch failed and navigator reports offline, we are offline
        if (!networkReachable) {
          setIsOnline(false);
          setServerReachable(false);
          return false;
        }
        // If navigator is online but endpoints failed (e.g. backend offline), device is online!
        setIsOnline(true);
        setServerReachable(false);
        return true;
      }
    }

    setIsOnline(networkReachable);
    return networkReachable;
  }, []);

  // Flush pending queue items sequentially to the backend
  const syncNow = useCallback(async (options = {}) => {
    if (isSyncingRef.current || !tenantId) return;

    const { force = false } = options;

    // First do a fast connectivity check
    let reachable = await checkConnectivity();
    if (!reachable && !force) {
      // Re-verify navigator
      const navOnline = typeof navigator !== 'undefined' ? navigator.onLine : false;
      if (!navOnline) {
        setIsOnline(false);
        setSyncNotification({
          type: 'warning',
          message: 'No internet connection detected. Offline bills remain safely saved in local storage.',
        });
        setTimeout(() => setSyncNotification(null), 4000);
        return;
      }
    }

    setIsOnline(true);
    isSyncingRef.current = true;
    setIsSyncing(true);
    setSyncErrors([]);

    let syncedOrdersCount = 0;
    let syncedKhataCount = 0;
    const errors = [];

    try {
      const [ordersToSync, khataToSync] = await Promise.all([
        getPendingOrders(tenantId),
        getPendingKhata(tenantId),
      ]);

      if (ordersToSync.length === 0 && khataToSync.length === 0) {
        setSyncNotification({
          type: 'info',
          message: 'All records are already up to date with the server.',
        });
        setTimeout(() => setSyncNotification(null), 3000);
        return;
      }

      // 1. Sync pending orders
      for (const item of ordersToSync) {
        try {
          const res = await orderService.createOrder(item.orderPayload);
          if (res.data?.success || res.status === 200 || res.status === 201) {
            await markOrderSynced(item.clientTxnId);
            syncedOrdersCount++;
            setServerReachable(true);

            const finishedOrder = res.data.order || item.orderPayload;
            window.dispatchEvent(new CustomEvent('sale-completed', { detail: finishedOrder }));
            window.dispatchEvent(new CustomEvent('order-completed', { detail: finishedOrder }));
            window.dispatchEvent(new CustomEvent('dashboard-refresh', { detail: finishedOrder }));
          } else {
            const msg = res.data?.message || 'Server rejected order';
            await markOrderFailed(item.clientTxnId, msg);
            errors.push(`Order ${item.orderPayload?.orderNumber || item.clientTxnId}: ${msg}`);
          }
        } catch (orderErr) {
          console.error('Failed to sync offline order:', orderErr);
          const msg = orderErr.response?.data?.message || orderErr.message || 'Network sync error';
          await markOrderFailed(item.clientTxnId, msg);
          errors.push(`Order ${item.orderPayload?.orderNumber || item.clientTxnId}: ${msg}`);
        }
      }

      // 2. Sync pending khata transactions
      for (const kItem of khataToSync) {
        try {
          const res = await khataService.recordPayment(kItem.customerId, kItem.payload);
          if (res.data?.success || res.status === 200 || res.status === 201) {
            await markKhataSynced(kItem.clientTxnId);
            syncedKhataCount++;
            setServerReachable(true);
            window.dispatchEvent(new CustomEvent('khata-updated', { detail: kItem }));
          }
        } catch (kErr) {
          console.error('Failed to sync offline khata payment:', kErr);
          errors.push(`Khata payment: ${kErr.response?.data?.message || kErr.message}`);
        }
      }

      await refreshPendingQueue();

      const totalSynced = syncedOrdersCount + syncedKhataCount;
      if (totalSynced > 0) {
        setLastSyncTime(new Date());
        setIsOnline(true);
        setServerReachable(true);
        setSyncNotification({
          type: 'success',
          message: `✓ Successfully synced ${totalSynced} offline transaction${
            totalSynced > 1 ? 's' : ''
          } (${syncedOrdersCount} bill${syncedOrdersCount !== 1 ? 's' : ''}${
            syncedKhataCount > 0 ? `, ${syncedKhataCount} khata entry` : ''
          }) to server!`,
        });
        setTimeout(() => setSyncNotification(null), 5500);

        // Refresh global catalog & dashboard
        window.dispatchEvent(new CustomEvent('inventory-updated'));
        window.dispatchEvent(new CustomEvent('dashboard-refresh'));
      } else if (errors.length > 0) {
        setSyncErrors(errors);
        setSyncNotification({
          type: 'error',
          message: `Sync encountered an issue: ${errors[0]}. Orders remain safely saved locally.`,
        });
        setTimeout(() => setSyncNotification(null), 5500);
      }
    } catch (globalSyncErr) {
      console.error('Sync error:', globalSyncErr);
    } finally {
      isSyncingRef.current = false;
      setIsSyncing(false);
    }
  }, [tenantId, checkConnectivity, refreshPendingQueue]);

  // Manual toggle / override for testing or forcing online mode
  const toggleOnlineMode = useCallback(async (forcedState) => {
    const nextState = typeof forcedState === 'boolean' ? forcedState : !isOnline;
    setIsOnline(nextState);
    if (nextState) {
      await checkConnectivity();
      await syncNow({ force: true });
    }
  }, [isOnline, checkConnectivity, syncNow]);

  // Listeners for window online/offline, focus, and visibility events
  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      const isReachable = await checkConnectivity();
      if (isReachable || (typeof navigator !== 'undefined' && navigator.onLine)) {
        // Auto-flush queue when back online!
        setTimeout(() => syncNow(), 600);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      setSyncNotification({
        type: 'warning',
        message: 'Internet connection lost. Switched to Offline POS Mode (Bills will be saved locally).',
      });
      setTimeout(() => setSyncNotification(null), 4500);
    };

    const handleQueueChanged = () => {
      refreshPendingQueue();
    };

    const handleVisibilityOrFocus = () => {
      checkConnectivity().then((reachable) => {
        if (reachable) {
          refreshPendingQueue();
        }
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('offline-queue-changed', handleQueueChanged);
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    // Initial load & connectivity check
    openOfflineDB()
      .then(() => refreshPendingQueue())
      .catch(() => {});

    checkConnectivity();

    // Responsive probe interval: every 6s when offline/pending, every 25s when clean online
    const runProbe = () => {
      checkConnectivity().then((reachable) => {
        if (reachable && !prevOnlineRef.current) {
          prevOnlineRef.current = true;
          syncNow();
        } else if (!reachable) {
          prevOnlineRef.current = false;
        }
      });
    };

    const intervalTime = !isOnline || pendingCount > 0 ? 6000 : 25000;
    probeTimerRef.current = setInterval(runProbe, intervalTime);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('offline-queue-changed', handleQueueChanged);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      if (probeTimerRef.current) clearInterval(probeTimerRef.current);
    };
  }, [isOnline, pendingCount, checkConnectivity, refreshPendingQueue, syncNow]);

  return (
    <OfflineSyncContext.Provider
      value={{
        isOnline,
        serverReachable,
        pendingCount,
        pendingOrders,
        pendingKhata,
        isSyncing,
        lastSyncTime,
        syncNotification,
        syncErrors,
        syncNow,
        toggleOnlineMode,
        checkConnectivity,
        refreshPendingQueue,
        dismissNotification: () => setSyncNotification(null),
      }}
    >
      {children}
    </OfflineSyncContext.Provider>
  );
};

export const useOfflineSync = () => {
  const context = useContext(OfflineSyncContext);
  if (!context) {
    throw new Error('useOfflineSync must be used within an OfflineSyncProvider');
  }
  return context;
};

export default OfflineSyncContext;

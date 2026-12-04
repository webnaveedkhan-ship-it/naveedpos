import React, { useState } from 'react';
import { useOfflineSync } from '../../context/OfflineSyncContext';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ChevronDown,
  X,
  HardDrive,
  Database,
} from 'lucide-react';

const OfflineStatusIndicator = ({ className = '', compact = false }) => {
  const {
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
    dismissNotification,
  } = useOfflineSync();

  const [showDetails, setShowDetails] = useState(false);

  const handlePillClick = () => {
    const next = !showDetails;
    setShowDetails(next);
    if (next) {
      checkConnectivity();
    }
  };

  return (
    <div className={`relative flex items-center ${className}`}>
      {/* 1. Global Sync Notification Banner (Appears on status change / sync success) */}
      {syncNotification && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 animate-fadeIn max-w-md w-full px-4 pointer-events-none">
          <div
            className={`pointer-events-auto p-3 rounded-2xl shadow-2xl backdrop-blur-md border flex items-center justify-between gap-3 ${
              syncNotification.type === 'success'
                ? 'bg-emerald-950/95 border-emerald-500/60 text-emerald-200'
                : syncNotification.type === 'error'
                ? 'bg-rose-950/95 border-rose-500/60 text-rose-200'
                : 'bg-amber-950/95 border-amber-500/60 text-amber-200'
            }`}
          >
            <div className="flex items-center space-x-2.5 min-w-0">
              {syncNotification.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              ) : syncNotification.type === 'error' ? (
                <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
              ) : (
                <WifiOff className="w-5 h-5 text-amber-400 flex-shrink-0" />
              )}
              <span className="text-xs font-bold leading-snug">{syncNotification.message}</span>
            </div>
            <button
              type="button"
              onClick={dismissNotification}
              className="p-1 text-slate-400 hover:text-white rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2. Interactive Status Pill in Header */}
      <div className="flex items-center space-x-1 sm:space-x-1.5">
        <button
          type="button"
          onClick={handlePillClick}
          className={`h-9 px-2 sm:px-3 rounded-xl border text-xs font-bold flex items-center space-x-1.5 transition-all active:scale-95 shadow-xs ${
            isOnline
              ? pendingCount > 0
                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800/80 hover:bg-amber-100'
                : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800/60 hover:bg-emerald-100 dark:hover:bg-emerald-950/50'
              : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/40 hover:bg-amber-500/25 animate-pulse'
          }`}
          title={
            isOnline
              ? pendingCount > 0
                ? `${pendingCount} offline records waiting for sync`
                : 'System Online - Connected to Server'
              : 'Offline POS Mode - Bills will be saved locally'
          }
        >
          {isOnline ? (
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          ) : (
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
          )}

          {isOnline ? (
            <Wifi className="w-3.5 h-3.5 flex-shrink-0" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 flex-shrink-0" />
          )}

          <span className="font-extrabold">
            {isOnline ? (
              pendingCount > 0 ? (
                <>
                  <span>{pendingCount}</span>
                  <span className="hidden sm:inline"> Pending</span>
                </>
              ) : (
                <span className="hidden sm:inline">Online</span>
              )
            ) : (
              <>
                <span className="hidden sm:inline">Offline (Local)</span>
                <span className="sm:hidden">Offline</span>
              </>
            )}
          </span>

          <ChevronDown className={`hidden sm:block w-3 h-3 text-slate-400 transition-transform ${showDetails ? 'rotate-180' : ''}`} />
        </button>

        {/* 3. Sync Now Button (Shows when pending records exist or user wants manual refresh) */}
        {(pendingCount > 0 || !isOnline) && (
          <button
            type="button"
            onClick={() => syncNow({ force: true })}
            disabled={isSyncing}
            className={`h-9 px-2 sm:px-3 rounded-xl border text-xs font-black flex items-center space-x-1 sm:space-x-1.5 transition-all active:scale-95 shadow-xs ${
              isSyncing
                ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40 cursor-wait'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-emerald-600/30'
            }`}
            title="Flush pending offline sales to the server"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px]">
                {pendingCount}
              </span>
            )}
          </button>
        )}
      </div>

      {/* 4. Dropdown Details Popover */}
      {showDetails && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowDetails(false)}
          />
          <div className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto top-14 sm:top-11 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-4 z-50 animate-fadeIn space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    isOnline
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-amber-500/20 text-amber-400'
                  }`}
                >
                  {isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-900 dark:text-white">
                    {isOnline ? 'Online Connection Active' : 'Offline POS Standalone'}
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    {isOnline
                      ? 'Orders stream directly to server'
                      : 'Orders saved locally in browser IndexedDB'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Network & Cloud Health Diagnostics */}
            <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Device Internet:</span>
                <span className="font-bold flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{isOnline ? 'Online (Connected)' : 'Disconnected'}</span>
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Cloud Database:</span>
                <span
                  className={`font-bold flex items-center gap-1.5 ${
                    serverReachable
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-500 dark:text-amber-400'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      serverReachable ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  <span>{serverReachable ? 'Synchronized' : 'Reconnecting / Ready'}</span>
                </span>
              </div>
            </div>

            {/* Storage Info */}
            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold flex items-center justify-center gap-1">
                  <HardDrive className="w-3 h-3 text-cyan-500" />
                  <span>Pending Queue</span>
                </div>
                <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                  {pendingCount}
                </div>
              </div>

              <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold flex items-center justify-center gap-1">
                  <Clock className="w-3 h-3 text-emerald-500" />
                  <span>Last Sync</span>
                </div>
                <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mt-1 truncate">
                  {lastSyncTime ? new Date(lastSyncTime).toLocaleTimeString() : 'Never this session'}
                </div>
              </div>
            </div>

            {/* Pending Items List */}
            {pendingCount > 0 && (
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Pending Transactions ({pendingCount})
                </div>
                {pendingOrders.map((ord) => (
                  <div
                    key={ord.clientTxnId}
                    className="p-2 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-xs flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {ord.orderPayload?.orderNumber || 'Pending Bill'}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Rs. {Number(ord.orderPayload?.grandTotal || 0).toLocaleString()} • {ord.orderPayload?.items?.length || 0} items
                      </div>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-400 text-[10px] font-bold">
                      Pending
                    </span>
                  </div>
                ))}

                {pendingKhata.map((kht) => (
                  <div
                    key={kht.clientTxnId}
                    className="p-2 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-xs flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-amber-600 dark:text-amber-400">
                        Khata Payment
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Rs. {Number(kht.payload?.amount || 0).toLocaleString()}
                      </div>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-400 text-[10px] font-bold">
                      Pending
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Sync & Reconnect Actions */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  syncNow({ force: true });
                }}
                disabled={isSyncing}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-black transition flex items-center justify-center space-x-1.5 shadow-md shadow-emerald-600/30 min-h-[42px] active:scale-95 cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>
                  {isSyncing
                    ? 'Syncing to Server...'
                    : pendingCount > 0
                    ? `Upload & Sync ${pendingCount} Offline Bill${pendingCount > 1 ? 's' : ''} Now`
                    : 'Trigger Sync Now'}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await checkConnectivity();
                    await syncNow({ force: true });
                  }}
                  className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 min-h-[38px] active:scale-95"
                >
                  <Wifi className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Check Online</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toggleOnlineMode(!isOnline);
                  }}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 min-h-[38px] active:scale-95 border ${
                    isOnline
                      ? 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}
                  title="Switch between Online and Offline POS mode"
                >
                  {isOnline ? (
                    <>
                      <WifiOff className="w-3.5 h-3.5 text-amber-500" />
                      <span>Go Offline</span>
                    </>
                  ) : (
                    <>
                      <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Switch Online</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default OfflineStatusIndicator;

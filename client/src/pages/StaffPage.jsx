import React, { useState, useEffect } from 'react';
import { userService, authService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/common/Modal';
import {
  Users,
  UserPlus,
  Shield,
  CheckCircle,
  AlertCircle,
  Trash2,
  Key,
  Copy,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Store,
  Phone,
  Sparkles,
  RefreshCw,
  UserCheck,
  Send,
} from 'lucide-react';

const StaffPage = () => {
  const { user: currentUser, tenantName } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Store Owner Password Reset State
  const [ownerNewPassword, setOwnerNewPassword] = useState('');
  const [showOwnerPassword, setShowOwnerPassword] = useState(false);
  const [isUpdatingOwnerPassword, setIsUpdatingOwnerPassword] = useState(false);
  const [ownerPasswordSuccess, setOwnerPasswordSuccess] = useState(false);
  const [ownerPasswordError, setOwnerPasswordError] = useState('');
  const [copiedOwnerEmail, setCopiedOwnerEmail] = useState(false);
  const [copiedOwnerDetails, setCopiedOwnerDetails] = useState(false);

  // Add Staff Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createFormData, setCreateFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'CASHIER',
    phone: '',
    status: 'active',
  });
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [createError, setCreateError] = useState('');
  const [isSubmittingStaff, setIsSubmittingStaff] = useState(false);

  // Reset Cashier Password Modal State
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [targetStaff, setTargetStaff] = useState(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetError, setResetError] = useState('');
  const [isSubmittingReset, setIsSubmittingReset] = useState(false);

  // Created / Reset Credentials Confirmation Modal State
  const [staffCredentialsNotice, setStaffCredentialsNotice] = useState(null);
  const [copiedStaffCredentials, setCopiedStaffCredentials] = useState(false);
  const [showNoticePassword, setShowNoticePassword] = useState(false);

  const effectiveStoreName =
    tenantName ||
    currentUser?.tenantName ||
    currentUser?.storeName ||
    localStorage.getItem('naveedpos_tenant_name') ||
    'My Retail Store';

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await userService.getUsers();
      if (res.data?.success) {
        setUsers(Array.isArray(res.data.users) ? res.data.users : []);
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const safeUsers = Array.isArray(users) ? users : [];

  useEffect(() => {
    fetchUsers();
  }, []);

  const copyToClipboard = async (text, setCopiedState) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedState(true);
      setTimeout(() => setCopiedState(false), 3000);
    } catch (err) {
      console.warn('Copy failed:', err);
    }
  };

  // Generate random 8-character password
  const generateRandomPassword = () => {
    const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  // -----------------------------------------------------------------
  // 1. STORE OWNER PASSWORD UPDATE
  // -----------------------------------------------------------------
  const handleUpdateOwnerPassword = async (e) => {
    e.preventDefault();
    setOwnerPasswordError('');
    setOwnerPasswordSuccess(false);

    const pw = ownerNewPassword.trim();
    if (!pw || pw.length < 6) {
      setOwnerPasswordError('New password must be at least 6 characters in length.');
      return;
    }

    try {
      setIsUpdatingOwnerPassword(true);
      const res = await authService.updatePassword({ newPassword: pw });
      if (res.data?.success) {
        setOwnerPasswordSuccess(true);
      }
    } catch (err) {
      console.error('Update owner password error:', err);
      setOwnerPasswordError(
        err.response?.data?.message || 'Failed to update store password. Please try again.'
      );
    } finally {
      setIsUpdatingOwnerPassword(false);
    }
  };

  const getOwnerDetailsCopyText = () => {
    return [
      `🔐 NaveedPOS Store Login Details:`,
      `Store: ${effectiveStoreName}`,
      `Owner Name: ${currentUser?.name || 'Store Owner'}`,
      `Login Email: ${currentUser?.email || 'admin@naveedpos.com'}`,
      ownerPasswordSuccess && ownerNewPassword ? `Password: ${ownerNewPassword}` : null,
      `Role: ${currentUser?.role || 'STORE_OWNER'}`,
      `Login URL: ${window.location.origin}/login`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  // -----------------------------------------------------------------
  // 2. STAFF / CASHIER CREATION
  // -----------------------------------------------------------------
  const handleOpenCreateStaff = () => {
    setCreateError('');
    setShowCreatePassword(false);
    const suggestedPassword = generateRandomPassword();
    setCreateFormData({
      name: '',
      email: '',
      password: suggestedPassword,
      role: 'CASHIER',
      phone: '',
      status: 'active',
    });
    setIsCreateModalOpen(true);
  };

  const handleCreateStaffSubmit = async (e) => {
    e.preventDefault();
    setCreateError('');

    if (!createFormData.name.trim() || !createFormData.email.trim() || !createFormData.password) {
      setCreateError('Name, email, and password are required.');
      return;
    }

    if (createFormData.password.length < 6) {
      setCreateError('Password must be at least 6 characters in length.');
      return;
    }

    try {
      setIsSubmittingStaff(true);
      const payload = {
        name: createFormData.name.trim(),
        email: createFormData.email.trim().toLowerCase(),
        password: createFormData.password,
        role: createFormData.role.toUpperCase(),
        phone: createFormData.phone.trim(),
        status: createFormData.status,
      };

      const res = await userService.createUser(payload);
      if (res.data?.success) {
        setIsCreateModalOpen(false);
        fetchUsers();

        // Show credentials confirmation dialog
        setStaffCredentialsNotice({
          isNew: true,
          name: payload.name,
          email: payload.email,
          password: payload.password,
          role: payload.role === 'ADMIN' || payload.role === 'STORE_ADMIN' ? 'Store Administrator' : 'Cashier Terminal',
        });
      }
    } catch (err) {
      console.error('Create staff error:', err);
      setCreateError(err.response?.data?.message || 'Failed to create staff member.');
    } finally {
      setIsSubmittingStaff(false);
    }
  };

  // -----------------------------------------------------------------
  // 3. RESET CASHIER PASSWORD
  // -----------------------------------------------------------------
  const handleOpenResetPassword = (staff) => {
    setTargetStaff(staff);
    setResetError('');
    setShowResetPassword(false);
    setResetPasswordValue(generateRandomPassword());
    setIsResetModalOpen(true);
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!resetPasswordValue || resetPasswordValue.length < 6) {
      setResetError('New password must be at least 6 characters in length.');
      return;
    }

    try {
      setIsSubmittingReset(true);
      setResetError('');

      const res = await userService.resetPassword(targetStaff._id, {
        password: resetPasswordValue,
      });

      if (res.data?.success) {
        setIsResetModalOpen(false);
        setStaffCredentialsNotice({
          isNew: false,
          name: targetStaff.name,
          email: targetStaff.email,
          password: resetPasswordValue,
          role: targetStaff.role === 'admin' || targetStaff.role === 'ADMIN' ? 'Store Administrator' : 'Cashier Terminal',
        });
      }
    } catch (err) {
      console.error('Reset staff password error:', err);
      setResetError(err.response?.data?.message || 'Failed to reset staff password.');
    } finally {
      setIsSubmittingReset(false);
    }
  };

  // -----------------------------------------------------------------
  // 4. TOGGLE STATUS & DELETE
  // -----------------------------------------------------------------
  const handleToggleStatus = async (staff) => {
    const newStatus = staff.status === 'active' ? 'inactive' : 'active';
    try {
      await userService.updateUser(staff._id, { status: newStatus });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user status.');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to remove staff member "${name}"?`)) {
      try {
        await userService.deleteUser(id);
        fetchUsers();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete staff user.');
      }
    }
  };

  const getStaffCredentialsCopyText = (notice) => {
    if (!notice) return '';
    return [
      `🔐 NaveedPOS Staff Credentials:`,
      `Store: ${effectiveStoreName}`,
      `Staff Name: ${notice.name}`,
      `Email Address: ${notice.email}`,
      `Password: ${notice.password}`,
      `Role: ${notice.role}`,
      `Login URL: ${window.location.origin}/login`,
    ].join('\n');
  };

  return (
    <div className="flex-1 p-3 sm:p-6 overflow-y-auto overflow-x-hidden bg-slate-50 dark:bg-slate-950 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-brand-600" />
            Store Account &amp; Staff Credentials
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your store login credentials, reset passwords, and maintain cashier terminal accounts
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateStaff}
          className="min-h-[44px] flex items-center space-x-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 active:scale-[0.97] text-white font-bold text-xs rounded-xl shadow-md shadow-brand-500/20 transition self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Add Cashier / Staff</span>
        </button>
      </div>

      {/* ============================================================= */}
      {/* 1. STORE OWNER LOGIN CREDENTIALS & SECURITY CARD               */}
      {/* ============================================================= */}
      <div className="mb-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs transition-all">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center flex-shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                My Store Login Credentials (اسٹور لاگ اِن معلومات)
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Primary merchant credentials to sign in to your POS dashboard from any mobile or desktop
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Shield className="w-3 h-3 mr-1" />
              {currentUser?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Store Owner / Admin'}
            </span>
          </div>
        </div>

        {/* Credentials Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 py-4">
          {/* Store Name */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Store Name
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate block mt-0.5">
              {effectiveStoreName}
            </span>
          </div>

          {/* Owner Name */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Owner Name
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate block mt-0.5">
              {currentUser?.name || 'Store Owner'}
            </span>
          </div>

          {/* Login Email with 1-Tap Copy */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 flex items-center justify-between sm:col-span-2">
            <div className="truncate mr-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Login Email Address
              </span>
              <span className="text-xs sm:text-sm font-mono font-bold text-brand-600 dark:text-brand-400 truncate block mt-0.5">
                {currentUser?.email || 'admin@naveedpos.com'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => copyToClipboard(currentUser?.email || 'admin@naveedpos.com', setCopiedOwnerEmail)}
              className="min-h-[40px] px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 active:scale-[0.97] flex-shrink-0"
              title="Copy login email"
            >
              {copiedOwnerEmail ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Change / Reset Store Password Form */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <form onSubmit={handleUpdateOwnerPassword} className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-end gap-2.5">
              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Change / Reset Store Owner Password (پاس ورڈ تبدیل کریں)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showOwnerPassword ? 'text' : 'password'}
                    value={ownerNewPassword}
                    onChange={(e) => setOwnerNewPassword(e.target.value)}
                    placeholder="Enter new strong password (min 6 characters)..."
                    className="w-full min-h-[44px] pl-9 pr-10 py-2 text-base sm:text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOwnerPassword(!showOwnerPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label="Toggle password visibility"
                  >
                    {showOwnerPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isUpdatingOwnerPassword || !ownerNewPassword.trim()}
                className="min-h-[44px] px-5 py-2.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md shadow-brand-500/20 active:scale-[0.97] transition flex items-center justify-center space-x-1.5 flex-shrink-0"
              >
                {isUpdatingOwnerPassword ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Key className="w-3.5 h-3.5" />
                    <span>Save New Password</span>
                  </>
                )}
              </button>
            </div>

            {ownerPasswordError && (
              <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl flex items-center text-xs text-red-700 dark:text-red-300">
                <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0 text-red-600" />
                <span>{ownerPasswordError}</span>
              </div>
            )}

            {/* Password Updated Confirmation Card with Copy Button */}
            {ownerPasswordSuccess && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fadeIn">
                <div className="flex items-start space-x-2.5">
                  <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs sm:text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
                      Store Password Successfully Updated!
                    </h4>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-0.5">
                      Your store credentials have been saved. Copy them below to keep in your personal records.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => copyToClipboard(getOwnerDetailsCopyText(), setCopiedOwnerDetails)}
                  className="min-h-[40px] px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-2 shadow-xs active:scale-[0.97] flex-shrink-0"
                >
                  {copiedOwnerDetails ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied Login Details!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Login Details (Email &amp; Password)</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* ============================================================= */}
      {/* 2. CASHIER & STAFF LOGIN MANAGEMENT TABLE                     */}
      {/* ============================================================= */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>Cashier Terminal Accounts ({safeUsers.length})</span>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Cashiers have restricted access to the POS billing counter without seeing store financial profit margins
            </p>
          </div>
        </div>

        {/* Responsive Table Wrapper */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[620px]">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
              <tr>
                <th className="py-3 px-4">Staff Member</th>
                <th className="py-3 px-4">Login Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Loading staff members...
                  </td>
                </tr>
              ) : safeUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-slate-400">
                    <Users className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                    <p className="font-semibold text-slate-700 dark:text-slate-300">No Cashiers Added Yet</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Click "+ Add Cashier / Staff" above to create terminal login credentials for your cashiers.
                    </p>
                  </td>
                </tr>
              ) : (
                safeUsers.map((staff) => (
                  <tr
                    key={staff._id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-850/60 transition"
                  >
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      <div className="flex items-center space-x-2">
                        <span>{staff.name}</span>
                        {staff._id === currentUser?.id && (
                          <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 font-normal">
                            You
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-700 dark:text-slate-300">
                      {staff.email}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          (staff.role || '').toLowerCase() === 'admin'
                            ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                        }`}
                      >
                        <Shield className="w-2.5 h-2.5 mr-1" />
                        {staff.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                      {staff.phone || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(staff)}
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold transition active:scale-95 ${
                          staff.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 hover:bg-emerald-200'
                            : 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400 hover:bg-red-200'
                        }`}
                        title="Click to toggle active/inactive status"
                      >
                        {staff.status === 'active' ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        {/* 1-Tap Reset Password Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenResetPassword(staff)}
                          className="min-h-[34px] px-2.5 py-1 text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/40 border border-slate-200 dark:border-slate-700 rounded-lg text-[11px] font-bold transition flex items-center space-x-1 active:scale-95"
                          title={`Reset password for ${staff.name}`}
                        >
                          <Key className="w-3.5 h-3.5" />
                          <span>Reset Password</span>
                        </button>

                        {/* Delete User */}
                        {staff._id !== currentUser?.id && (
                          <button
                            type="button"
                            onClick={() => handleDelete(staff._id, staff.name)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition"
                            title="Delete staff account"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================= */}
      {/* MODAL 1: ADD STAFF / CASHIER MODAL                            */}
      {/* ============================================================= */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Staff / Cashier Terminal Account"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateStaffSubmit} className="space-y-3">
          {createError && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl flex items-center text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0 text-red-600" />
              <span>{createError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              name="name"
              required
              value={createFormData.name}
              onChange={(e) => setCreateFormData({ ...createFormData, name: e.target.value })}
              placeholder="e.g. Asad Ali (Cashier Counter 1)"
              className="w-full px-3 py-2 text-base sm:text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Login Email Address *
            </label>
            <input
              type="email"
              name="email"
              required
              value={createFormData.email}
              onChange={(e) => setCreateFormData({ ...createFormData, email: e.target.value })}
              placeholder="e.g. cashier1@naveedpos.com"
              className="w-full px-3 py-2 text-base sm:text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white font-mono"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Initial Password (Min 6 chars) *
              </label>
              <button
                type="button"
                onClick={() => setCreateFormData({ ...createFormData, password: generateRandomPassword() })}
                className="text-[11px] font-bold text-brand-600 hover:underline"
              >
                Generate Password
              </button>
            </div>
            <div className="relative">
              <input
                type={showCreatePassword ? 'text' : 'password'}
                name="password"
                required
                minLength="6"
                value={createFormData.password}
                onChange={(e) => setCreateFormData({ ...createFormData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-3 pr-10 py-2 text-base sm:text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white font-mono"
              />
              <button
                type="button"
                onClick={() => setShowCreatePassword(!showCreatePassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showCreatePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Role *
              </label>
              <select
                name="role"
                value={createFormData.role}
                onChange={(e) => setCreateFormData({ ...createFormData, role: e.target.value })}
                className="w-full px-3 py-2 text-base sm:text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white"
              >
                <option value="CASHIER">Cashier Terminal</option>
                <option value="STORE_ADMIN">Store Administrator</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Mobile Number
              </label>
              <input
                type="text"
                name="phone"
                value={createFormData.phone}
                onChange={(e) => setCreateFormData({ ...createFormData, phone: e.target.value })}
                placeholder="0300-1234567"
                className="w-full px-3 py-2 text-base sm:text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmittingStaff}
              className="min-h-[44px] px-5 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-[0.97] rounded-xl shadow-md transition disabled:opacity-50"
            >
              {isSubmittingStaff ? 'Creating Account...' : 'Create Staff Member'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ============================================================= */}
      {/* MODAL 2: RESET CASHIER PASSWORD MODAL                         */}
      {/* ============================================================= */}
      <Modal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        title={`Reset Password for ${targetStaff?.name || 'Staff'}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleResetPasswordSubmit} className="space-y-3">
          {resetError && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl flex items-center text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0 text-red-600" />
              <span>{resetError}</span>
            </div>
          )}

          <div className="p-3 bg-slate-50 dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-750 text-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Target Staff Account</span>
            <div className="font-bold text-slate-900 dark:text-white text-sm">{targetStaff?.name}</div>
            <div className="font-mono text-slate-500 text-xs mt-0.5">{targetStaff?.email}</div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                New Password (Min 6 chars) *
              </label>
              <button
                type="button"
                onClick={() => setResetPasswordValue(generateRandomPassword())}
                className="text-[11px] font-bold text-brand-600 hover:underline"
              >
                Generate Password
              </button>
            </div>
            <div className="relative">
              <input
                type={showResetPassword ? 'text' : 'password'}
                required
                minLength="6"
                value={resetPasswordValue}
                onChange={(e) => setResetPasswordValue(e.target.value)}
                placeholder="Enter new cashier password..."
                className="w-full px-3 pr-10 py-2 text-base sm:text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white font-mono"
              />
              <button
                type="button"
                onClick={() => setShowResetPassword(!showResetPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={() => setIsResetModalOpen(false)}
              className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmittingReset}
              className="min-h-[44px] px-5 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-[0.97] rounded-xl shadow-md transition disabled:opacity-50"
            >
              {isSubmittingReset ? 'Saving...' : 'Update Password'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ============================================================= */}
      {/* MODAL 3: CREDENTIALS CONFIRMATION & 1-TAP COPY MODAL          */}
      {/* ============================================================= */}
      {staffCredentialsNotice && (
        <Modal
          isOpen={!!staffCredentialsNotice}
          onClose={() => setStaffCredentialsNotice(null)}
          title={staffCredentialsNotice.isNew ? 'Cashier Account Created!' : 'Password Reset Successfully!'}
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-2xl flex items-center space-x-2.5 text-emerald-900 dark:text-emerald-200 text-xs">
              <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <span>
                {staffCredentialsNotice.isNew
                  ? `New cashier terminal login created for ${staffCredentialsNotice.name}.`
                  : `Password successfully updated for ${staffCredentialsNotice.name}.`}
              </span>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Store:</span>
                <span className="font-bold text-slate-900 dark:text-white">{effectiveStoreName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Staff Name:</span>
                <span className="font-bold text-slate-900 dark:text-white">{staffCredentialsNotice.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Role:</span>
                <span className="font-bold text-slate-900 dark:text-white">{staffCredentialsNotice.role}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Login Email:</span>
                <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{staffCredentialsNotice.email}</span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-slate-200 dark:border-slate-700">
                <span className="text-slate-500 font-medium">New Password:</span>
                <div className="flex items-center space-x-2">
                  <span className="font-mono font-black text-slate-900 dark:text-white text-sm">
                    {showNoticePassword ? staffCredentialsNotice.password : '••••••••'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowNoticePassword(!showNoticePassword)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showNoticePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                type="button"
                onClick={() => copyToClipboard(getStaffCredentialsCopyText(staffCredentialsNotice), setCopiedStaffCredentials)}
                className="flex-1 min-h-[44px] py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center space-x-2 transition active:scale-[0.97]"
              >
                {copiedStaffCredentials ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Copied Credentials!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Credentials</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setStaffCredentialsNotice(null)}
                className="min-h-[44px] px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition"
              >
                Done
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default StaffPage;

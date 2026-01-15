import { useEffect, useState } from 'react';
import { Search, Users as UsersIcon, Shield, UserX, User as UserIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { supabase } from '../../lib/supabase';
import { User } from '../../types';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const { showToast } = useToast();

  const itemsPerPage = 20;

  useEffect(() => {
    loadUsers();
  }, [searchQuery, currentPage]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('users')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage - 1);

      if (searchQuery) {
        query = query.or(`full_name.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%,phone.ilike.%${searchQuery}%`);
      }

      const { data, error, count } = await query;

      if (error) throw error;

      setUsers(data || []);
      setTotalCount(count || 0);
    } catch (error: any) {
      showToast(error.message || 'Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    loadUsers();
  };

  const handlePromoteToAdmin = async (userId: string) => {
    if (!confirm('Are you sure you want to promote this user to admin?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('users')
        .update({ role: 'admin' })
        .eq('id', userId);

      if (error) throw error;

      showToast('User promoted to admin successfully', 'success');
      loadUsers();
    } catch (error: any) {
      showToast(error.message || 'Failed to promote user', 'error');
    }
  };

  const handleDemoteAdmin = async (userId: string) => {
    const adminCount = users.filter(u => u.role === 'admin').length;

    if (adminCount <= 1) {
      showToast('Cannot remove the last admin', 'error');
      return;
    }

    if (!confirm('Are you sure you want to demote this admin to regular user?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('users')
        .update({ role: 'user' })
        .eq('id', userId);

      if (error) throw error;

      showToast('Admin demoted to user successfully', 'success');
      loadUsers();
    } catch (error: any) {
      showToast(error.message || 'Failed to demote admin', 'error');
    }
  };

  const handleToggleDisabled = async (userId: string, currentlyDisabled: boolean) => {
    if (userId === currentUser?.id) {
      showToast('You cannot disable your own account', 'error');
      return;
    }

    const action = currentlyDisabled ? 'enable' : 'disable';
    if (!confirm(`Are you sure you want to ${action} this user?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('users')
        .update({ is_disabled: !currentlyDisabled })
        .eq('id', userId);

      if (error) throw error;

      showToast(`User ${action}d successfully`, 'success');
      loadUsers();
    } catch (error: any) {
      showToast(error.message || `Failed to ${action} user`, 'error');
    }
  };

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users Management</h1>
          <p className="text-gray-600 mt-1">Manage user accounts and roles</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, or phone..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Search
            </button>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading users...</p>
              </div>
            </div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <UsersIcon className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p>No users found</p>
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Phone
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Joined
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map(user => (
                      <tr key={user.id} className={`hover:bg-gray-50 ${user.is_disabled ? 'opacity-50' : ''}`}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <UserIcon className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {user.full_name}
                                {user.id === currentUser?.id && (
                                  <span className="ml-2 text-xs text-blue-600">(You)</span>
                                )}
                              </div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{user.phone || 'N/A'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${
                            user.role === 'admin'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {user.role === 'admin' && <Shield className="w-3 h-3" />}
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            user.is_disabled
                              ? 'bg-red-100 text-red-800'
                              : 'bg-brand-teal-100 text-brand-teal-700'
                          }`}>
                            {user.is_disabled ? 'Disabled' : 'Active'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">
                            {new Date(user.created_at).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-2">
                            {user.role === 'user' ? (
                              <button
                                onClick={() => handlePromoteToAdmin(user.id)}
                                className="px-3 py-1 text-xs font-medium text-purple-600 hover:text-purple-900 hover:bg-purple-50 rounded"
                                title="Promote to Admin"
                              >
                                Make Admin
                              </button>
                            ) : user.id !== currentUser?.id && (
                              <button
                                onClick={() => handleDemoteAdmin(user.id)}
                                className="px-3 py-1 text-xs font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded"
                                title="Demote to User"
                              >
                                Remove Admin
                              </button>
                            )}

                            {user.id !== currentUser?.id && (
                              <button
                                onClick={() => handleToggleDisabled(user.id, user.is_disabled)}
                                className={`px-3 py-1 text-xs font-medium rounded ${
                                  user.is_disabled
                                    ? 'text-brand-gold-500 hover:text-brand-teal-700 hover:bg-brand-teal-50'
                                    : 'text-red-600 hover:text-red-900 hover:bg-red-50'
                                }`}
                                title={user.is_disabled ? 'Enable User' : 'Disable User'}
                              >
                                {user.is_disabled ? 'Enable' : 'Disable'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden divide-y divide-gray-200">
                {users.map(user => (
                  <div key={user.id} className={`p-4 space-y-3 ${user.is_disabled ? 'opacity-50' : ''}`}>
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <UserIcon className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 truncate">
                          {user.full_name}
                          {user.id === currentUser?.id && (
                            <span className="ml-2 text-xs text-blue-600">(You)</span>
                          )}
                        </h3>
                        <p className="text-sm text-gray-500 truncate">{user.email}</p>
                        <p className="text-sm text-gray-600 mt-1">Phone: {user.phone || 'N/A'}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${
                            user.role === 'admin'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {user.role === 'admin' && <Shield className="w-3 h-3" />}
                            {user.role}
                          </span>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            user.is_disabled
                              ? 'bg-red-100 text-red-800'
                              : 'bg-brand-teal-100 text-brand-teal-700'
                          }`}>
                            {user.is_disabled ? 'Disabled' : 'Active'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Joined {new Date(user.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    {user.id !== currentUser?.id && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {user.role === 'user' ? (
                          <button
                            onClick={() => handlePromoteToAdmin(user.id)}
                            className="flex-1 py-2 px-3 bg-purple-50 text-purple-600 rounded-lg text-sm font-medium hover:bg-purple-100"
                          >
                            Make Admin
                          </button>
                        ) : (
                          <button
                            onClick={() => handleDemoteAdmin(user.id)}
                            className="flex-1 py-2 px-3 bg-gray-50 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-100"
                          >
                            Remove Admin
                          </button>
                        )}
                        <button
                          onClick={() => handleToggleDisabled(user.id, user.is_disabled)}
                          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium ${
                            user.is_disabled
                              ? 'bg-brand-teal-50 text-brand-gold-500 hover:bg-brand-teal-100'
                              : 'bg-red-50 text-red-600 hover:bg-red-100'
                          }`}
                        >
                          {user.is_disabled ? 'Enable' : 'Disable'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, totalCount)} of {totalCount} users
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <span className="text-sm text-gray-700">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

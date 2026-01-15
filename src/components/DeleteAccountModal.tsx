import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Trash2, X, Loader2, AlertTriangle } from 'lucide-react';
import { useToast } from '../context/ToastContext';

interface DeleteAccountModalProps {
  onClose: () => void;
}

export function DeleteAccountModal({ onClose }: DeleteAccountModalProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const handleDelete = async (e: FormEvent) => {
    e.preventDefault();

    if (confirmText !== 'DELETE') {
      showToast('Please type DELETE to confirm', 'error');
      return;
    }

    setLoading(true);

    try {
      const { error: listingsError } = await supabase
        .from('listings')
        .update({ is_removed: true })
        .eq('user_id', user?.id);

      if (listingsError) {
        console.error('Error marking listings as removed:', listingsError);
      }

      const { error: userError } = await supabase
        .from('users')
        .update({ is_disabled: true })
        .eq('id', user?.id);

      if (userError) {
        console.error('Error disabling user:', userError);
        showToast('Failed to delete account. Please contact support.', 'error');
        return;
      }

      await logout();
      showToast('Your account has been deleted', 'success');
      navigate('/');
      onClose();
    } catch (error) {
      console.error('Delete account error:', error);
      showToast('An error occurred. Please try again or contact support.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-red-200 bg-red-50">
          <h2 className="text-xl font-semibold text-red-900">Delete Account</h2>
          <button
            onClick={onClose}
            className="text-red-400 hover:text-red-600 transition"
            disabled={loading}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleDelete} className="p-6">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-red-100 rounded-full p-4">
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </div>

          <h3 className="text-lg font-semibold text-center text-gray-900 mb-2">
            Delete your TrustPoint account?
          </h3>
          <p className="text-center text-gray-600 mb-4">
            This action is permanent and cannot be undone.
          </p>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <h4 className="font-medium text-red-900 mb-2">What will happen:</h4>
            <ul className="space-y-1 text-sm text-red-800">
              <li>• Your account will be disabled</li>
              <li>• Your listings will be removed from the marketplace</li>
              <li>• You will lose access to your messages and history</li>
              <li>• This action cannot be reversed</li>
            </ul>
          </div>

          <div className="mb-6">
            <label htmlFor="confirm" className="block text-sm font-medium text-gray-700 mb-2">
              Type <span className="font-bold text-red-600">DELETE</span> to confirm
            </label>
            <input
              type="text"
              id="confirm"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition"
              placeholder="DELETE"
              disabled={loading}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || confirmText !== 'DELETE'}
              className="flex-1 bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition font-medium flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-5 w-5" />
                  <span>Delete Account</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

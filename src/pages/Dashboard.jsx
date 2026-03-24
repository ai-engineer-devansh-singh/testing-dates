import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import { authAPI, linkedinAPI, removeAuthToken } from '../lib/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [linkedinLoading, setLinkedinLoading] = useState(false);

  useEffect(() => {
    fetchUser();

    // Check for LinkedIn OAuth callback
    const linkedinSuccess = searchParams.get('linkedin_success');
    const linkedinError = searchParams.get('linkedin_error');

    if (linkedinSuccess === 'true') {
      toast.success('LinkedIn account connected successfully!');
      // Refresh user data
      fetchUser();
      // Clear URL params
      window.history.replaceState({}, '', '/dashboard');
    } else if (linkedinError) {
      toast.error(`LinkedIn connection failed: ${linkedinError}`);
      window.history.replaceState({}, '', '/dashboard');
    }
  }, [searchParams]);

  const fetchUser = async () => {
    try {
      const response = await authAPI.verify();
      if (response.data.success) {
        setUser(response.data.data.user);
      }
    } catch (error) {
      toast.error('Failed to fetch user data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    removeAuthToken();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const handleLinkedInConnect = async () => {
    setLinkedinLoading(true);
    try {
      const response = await linkedinAPI.getAuthUrl();
      if (response.data.success && response.data.data.authUrl) {
        // Redirect to LinkedIn OAuth page
        window.location.href = response.data.data.authUrl;
      }
    } catch (error) {
      toast.error('Failed to initiate LinkedIn connection');
      setLinkedinLoading(false);
    }
  };

  const handleLinkedInDisconnect = async () => {
    if (!confirm('Are you sure you want to disconnect your LinkedIn account?')) {
      return;
    }

    setLinkedinLoading(true);
    try {
      const response = await linkedinAPI.disconnect();
      if (response.data.success) {
        toast.success('LinkedIn account disconnected');
        setUser({ ...user, linkedinConnected: false });
      }
    } catch (error) {
      toast.error('Failed to disconnect LinkedIn account');
    } finally {
      setLinkedinLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <Button variant="ghost" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Welcome Card */}
          <Card className="md:col-span-2 lg:col-span-3">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back! 👋
            </h2>
            <p className="text-gray-600">
              You have successfully registered and logged in to the WhatsApp Authentication System.
            </p>
          </Card>

          {/* User Info Card */}
          <Card title="Your Profile" subtitle="Account information">
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="text-base text-gray-900">{user?.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Phone Number</p>
                <p className="text-base text-gray-900">{user?.phoneNumber}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Status</p>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  user?.isVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {user?.isVerified ? 'Verified' : 'Pending'}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Member Since</p>
                <p className="text-base text-gray-900">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>
          </Card>

          {/* LinkedIn Connection Card */}
          <Card title="LinkedIn Integration" subtitle="Connect your LinkedIn account">
            <div className="space-y-4">
              <div className="flex items-start">
                <svg className="w-12 h-12 text-blue-600 mr-3" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-3">
                    {user?.linkedinConnected 
                      ? '✓ Your LinkedIn account is connected. Use AI to create and post content directly to LinkedIn.'
                      : 'Connect your LinkedIn account to enable AI-powered posting. You can create and share content automatically.'}
                  </p>
                  <div className="flex items-center gap-2">
                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                      user?.linkedinConnected 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {user?.linkedinConnected ? 'Connected' : 'Not Connected'}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="pt-2 border-t border-gray-200">
                {user?.linkedinConnected ? (
                  <Button 
                    variant="outline" 
                    className="w-full text-red-600 border-red-300 hover:bg-red-50"
                    onClick={handleLinkedInDisconnect}
                    disabled={linkedinLoading}
                  >
                    {linkedinLoading ? 'Disconnecting...' : 'Disconnect LinkedIn'}
                  </Button>
                ) : (
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    onClick={handleLinkedInConnect}
                    disabled={linkedinLoading}
                  >
                    {linkedinLoading ? (
                      <span className="flex items-center justify-center">
                        <Spinner size="sm" className="mr-2" />
                        Connecting...
                      </span>
                    ) : (
                      'Connect LinkedIn Account'
                    )}
                  </Button>
                )}
              </div>
            </div>
          </Card>

          {/* Features Card */}
          <Card title="What's Next?" subtitle="Available features">
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                WhatsApp integration active
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                Auto-response enabled
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                Message queue processing
              </li>
              <li className="flex items-start">
                <span className="text-gray-400 mr-2">○</span>
                AI responses (coming soon)
              </li>
            </ul>
          </Card>

          {/* Instructions Card */}
          <Card title="How It Works" subtitle="System flow">
            <ol className="space-y-2 text-sm text-gray-600 list-decimal list-inside">
              <li>Send a message to the WhatsApp bot</li>
              <li>System checks if you're registered</li>
              <li>Existing users get auto-response</li>
              <li>New users receive registration link</li>
              <li>All messages processed via queue</li>
            </ol>
          </Card>
        </div>
      </main>
    </div>
  );
}

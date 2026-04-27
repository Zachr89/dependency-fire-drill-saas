'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, RefreshCw, Crown, Settings, LogOut } from 'lucide-react';

interface Repository {
  id: number;
  fullName: string;
  isPrivate: boolean;
  lastScanAt: string | null;
}

interface User {
  username: string;
  avatarUrl: string;
  isPremium: boolean;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [repos, setRepos] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    try {
      const [userRes, reposRes] = await Promise.all([
        fetch('/api/user'),
        fetch('/api/repositories'),
      ]);

      if (!userRes.ok || !reposRes.ok) {
        router.push('/api/auth/github');
        return;
      }

      const userData = await userRes.json();
      const reposData = await reposRes.json();

      setUser(userData);
      setRepos(reposData);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      router.push('/api/auth/github');
    } finally {
      setLoading(false);
    }
  }

  async function handleUpgrade() {
    try {
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
      });
      const { url } = await res.json();
      window.location.href = url;
    } catch (error) {
      console.error('Failed to create checkout session:', error);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <Shield className="w-6 h-6 text-red-600" />
            <span className="text-xl font-bold">Dependency Fire Drill</span>
          </Link>

          <div className="flex items-center space-x-4">
            {!user.isPremium && (
              <button
                onClick={handleUpgrade}
                className="flex items-center space-x-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-2 rounded-lg font-semibold hover:from-yellow-500 hover:to-orange-600"
              >
                <Crown className="w-4 h-4" />
                <span>Upgrade to Premium</span>
              </button>
            )}

            <div className="flex items-center space-x-3">
              <img
                src={user.avatarUrl}
                alt={user.username}
                className="w-8 h-8 rounded-full"
              />
              <span className="text-sm font-medium">{user.username}</span>
            </div>

            <Link
              href="/settings"
              className="text-gray-600 hover:text-gray-900"
            >
              <Settings className="w-5 h-5" />
            </Link>

            <Link
              href="/api/auth/logout"
              className="text-gray-600 hover:text-gray-900"
            >
              <LogOut className="w-5 h-5" />
            </Link>
          </div>
        </nav>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Premium Banner */}
        {user.isPremium && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-4 mb-8 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Crown className="w-6 h-6 text-yellow-600" />
              <div>
                <p className="font-semibold">Premium Active</p>
                <p className="text-sm text-gray-600">
                  Unlimited private repo scans + CI/CD integration
                </p>
              </div>
            </div>
            <Link
              href="/settings"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Manage subscription →
            </Link>
          </div>
        )}

        {/* Repositories */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Your Repositories</h2>
            <button
              onClick={() => fetchDashboardData()}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>
          </div>

          <div className="divide-y divide-gray-200">
            {repos.length === 0 ? (
              <div className="px-6 py-12 text-center text-gray-600">
                <p className="mb-4">No repositories found.</p>
                <p className="text-sm">
                  Install the GitHub App on your repositories to get started.
                </p>
              </div>
            ) : (
              repos.map((repo) => (
                <div
                  key={repo.id}
                  className="px-6 py-4 flex items-center justify-between hover:bg-gray-50"
                >
                  <div>
                    <Link
                      href={`/dashboard/repo/${repo.id}`}
                      className="font-medium text-blue-600 hover:text-blue-700"
                    >
                      {repo.fullName}
                    </Link>
                    <div className="text-sm text-gray-600 mt-1">
                      {repo.isPrivate ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                          Private
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                          Public
                        </span>
                      )}
                      {repo.lastScanAt && (
                        <span className="ml-3">
                          Last scan:{' '}
                          {new Date(repo.lastScanAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {repo.isPrivate && !user.isPremium ? (
                    <button
                      onClick={handleUpgrade}
                      className="text-sm bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600"
                    >
                      Upgrade to Scan
                    </button>
                  ) : (
                    <Link
                      href={`/dashboard/repo/${repo.id}/scan`}
                      className="text-sm bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                    >
                      Run Scan
                    </Link>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

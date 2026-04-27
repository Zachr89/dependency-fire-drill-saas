import Link from 'next/link';
import { Shield, GitBranch, Bell, DollarSign } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="w-6 h-6 text-red-600" />
            <span className="text-xl font-bold">Dependency Fire Drill</span>
          </div>
          <div className="flex items-center space-x-6">
            <Link href="/pricing" className="text-gray-600 hover:text-gray-900">
              Pricing
            </Link>
            <Link href="/docs" className="text-gray-600 hover:text-gray-900">
              Docs
            </Link>
            <Link
              href="/api/auth/github"
              className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800"
            >
              Sign in with GitHub
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-5xl font-bold mb-6">
          See What Your Dependencies Can{' '}
          <span className="text-red-600">Really Do</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          Visualize the blast radius of supply chain attacks. Which packages can
          access your secrets? Exfiltrate data? Execute arbitrary code? Find out
          before attackers do.
        </p>
        <div className="flex items-center justify-center space-x-4">
          <Link
            href="/api/auth/github"
            className="bg-red-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-red-700"
          >
            Scan Your First Repo (Free)
          </Link>
          <Link
            href="https://github.com/yourusername/dependency-fire-drill"
            className="border border-gray-300 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-50"
          >
            View on GitHub
          </Link>
        </div>

        {/* Demo Screenshot Placeholder */}
        <div className="mt-16 border border-gray-200 rounded-lg overflow-hidden shadow-xl">
          <div className="bg-gray-900 text-white p-4 text-left font-mono text-sm">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-3 h-3 bg-red-500 rounded-full" />
              <div className="w-3 h-3 bg-yellow-500 rounded-full" />
              <div className="w-3 h-3 bg-green-500 rounded-full" />
            </div>
            <div className="text-green-400">$ dependency-fire-drill scan</div>
            <div className="mt-2 text-gray-400">
              🔍 Analyzing 247 dependencies...
            </div>
            <div className="mt-1 text-yellow-300">
              ⚠️ Found 3 packages with filesystem access
            </div>
            <div className="mt-1 text-red-400">
              🚨 CRITICAL: 'malicious-pkg' can execute arbitrary code
            </div>
          </div>
          <div className="bg-white p-8 text-left">
            <div className="text-sm text-gray-500 mb-2">Blast Radius Visualization</div>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-red-600">127</div>
                <div className="text-sm text-gray-600">Affected Packages</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-600">18</div>
                <div className="text-sm text-gray-600">Network Access</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">102</div>
                <div className="text-sm text-gray-600">Safe</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-red-100 rounded-lg mb-4">
              <Shield className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Blast Radius Analysis</h3>
            <p className="text-gray-600">
              See exactly which packages can access sensitive resources—filesystem,
              network, environment variables, or execute arbitrary code.
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mb-4">
              <GitBranch className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">CI/CD Integration</h3>
            <p className="text-gray-600">
              Automatic PR comments showing new dependencies' risk profiles. Block
              merges if critical vulnerabilities are detected.
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-4">
              <Bell className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Real-time Alerts</h3>
            <p className="text-gray-600">
              Get notified via Slack or Discord when new CVEs affect your
              dependencies. Track historical trends over time.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing CTA */}
      <section className="bg-gray-50 border-y border-gray-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Free for Public Repos. $29/mo for Private.
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Start scanning in 60 seconds. No credit card required for public repos.
          </p>
          <Link
            href="/pricing"
            className="inline-flex items-center bg-red-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-red-700"
          >
            <DollarSign className="w-5 h-5 mr-2" />
            View Pricing
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-600">
          <p>&copy; 2026 Dependency Fire Drill. Built by developers, for developers.</p>
        </div>
      </footer>
    </div>
  );
}

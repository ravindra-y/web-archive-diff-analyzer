import React from 'react';

/**
 * Navbar component - displays app title and logo
 */
const Navbar = () => {
  return (
    <nav className="bg-dark-card border-b border-dark-border shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            {/* Logo */}
            <div className="flex-shrink-0">
              <svg
                className="w-10 h-10 text-secondary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>

            {/* Title */}
            <div>
              <h1 className="text-2xl font-bold text-white">
                Historical Web Archive Analyzer
              </h1>
              <p className="text-sm text-gray-400">
                Compare website snapshots across time
              </p>
            </div>
          </div>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;

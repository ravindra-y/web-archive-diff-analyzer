import React, { useState } from 'react';

/**
 * InputSection component - URL input and analyze button
 * @param {Function} onAnalyze - Callback when analyze is triggered
 * @param {Boolean} loading - Loading state
 */
const InputSection = ({ onAnalyze, loading }) => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Basic URL validation
    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    // Add protocol if missing
    let formattedUrl = url.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = 'https://' + formattedUrl;
    }

    // Validate URL format
    try {
      new URL(formattedUrl);
      onAnalyze(formattedUrl);
    } catch (err) {
      setError('Please enter a valid URL');
    }
  };

  return (
    <div className="bg-dark-card rounded-lg shadow-xl p-6 border border-dark-border">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* URL Input */}
        <div>
          <label htmlFor="url" className="block text-sm font-medium text-gray-300 mb-2">
            Website URL
          </label>
          <div className="flex space-x-3">
            <input
              type="text"
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="e.g., example.com or https://example.com"
              className="flex-1 px-4 py-3 bg-dark-bg border border-dark-border rounded-lg
                       text-white placeholder-gray-500 focus:outline-none focus:ring-2
                       focus:ring-secondary focus:border-transparent transition"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-secondary hover:bg-accent text-white font-semibold
                       rounded-lg transition duration-200 disabled:opacity-50
                       disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="spinner w-5 h-5 border-2"></div>
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  <span>Analyze</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="flex items-center space-x-2 text-red-400 text-sm">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Example URLs */}
        <div className="text-sm text-gray-400">
          <span className="font-medium">Try examples:</span>
          <div className="flex flex-wrap gap-2 mt-2">
            {['example.com', 'google.com', 'github.com'].map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setUrl(example)}
                className="px-3 py-1 bg-dark-bg border border-dark-border rounded
                         hover:border-secondary transition text-xs"
                disabled={loading}
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
};

export default InputSection;

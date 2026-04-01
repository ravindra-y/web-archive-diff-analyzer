import React from 'react';
import { downloadJSON } from '../utils/api';

/**
 * SummaryPanel component - displays analysis summary and export options
 * @param {Object} analysis - Analysis results
 */
const SummaryPanel = ({ analysis }) => {
  if (!analysis) {
    return null;
  }

  const { changes, oldSnapshot, newSnapshot } = analysis;

  const handleExport = () => {
    const filename = `archive-analysis-${new Date().toISOString().split('T')[0]}.json`;
    downloadJSON(analysis, filename);
  };

  return (
    <div className="bg-dark-card rounded-lg shadow-xl p-6 border border-dark-border">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
        <svg className="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <span>Summary</span>
      </h2>

      {/* Statistics Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Text Changes */}
        <div className="bg-dark-bg rounded-lg p-4 border border-dark-border">
          <div className="flex items-center space-x-2 mb-2">
            <svg className="w-5 h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
            </svg>
            <span className="text-sm text-gray-400">Text Added</span>
          </div>
          <div className="text-2xl font-bold text-green-400">
            {changes.summary.textAdded}
          </div>
          <div className="text-xs text-gray-500 mt-1">segments</div>
        </div>

        <div className="bg-dark-bg rounded-lg p-4 border border-dark-border">
          <div className="flex items-center space-x-2 mb-2">
            <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
            </svg>
            <span className="text-sm text-gray-400">Text Removed</span>
          </div>
          <div className="text-2xl font-bold text-red-400">
            {changes.summary.textRemoved}
          </div>
          <div className="text-xs text-gray-500 mt-1">segments</div>
        </div>

        {/* Link Changes */}
        <div className="bg-dark-bg rounded-lg p-4 border border-dark-border">
          <div className="flex items-center space-x-2 mb-2">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            <span className="text-sm text-gray-400">Links Added</span>
          </div>
          <div className="text-2xl font-bold text-green-400">
            {changes.summary.linksAdded}
          </div>
          <div className="text-xs text-gray-500 mt-1">links</div>
        </div>

        <div className="bg-dark-bg rounded-lg p-4 border border-dark-border">
          <div className="flex items-center space-x-2 mb-2">
            <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            <span className="text-sm text-gray-400">Links Removed</span>
          </div>
          <div className="text-2xl font-bold text-red-400">
            {changes.summary.linksRemoved}
          </div>
          <div className="text-xs text-gray-500 mt-1">links</div>
        </div>
      </div>

      {/* Snapshot Stats */}
      <div className="bg-dark-bg rounded-lg p-4 border border-dark-border mb-6">
        <h3 className="text-sm font-semibold text-gray-300 mb-3">Snapshot Statistics</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-gray-500 mb-1">Old Version</div>
            <div className="text-gray-300">
              Text: {oldSnapshot.stats.textLength.toLocaleString()} chars
            </div>
            <div className="text-gray-300">
              Links: {oldSnapshot.stats.linkCount}
            </div>
          </div>
          <div>
            <div className="text-gray-500 mb-1">New Version</div>
            <div className="text-gray-300">
              Text: {newSnapshot.stats.textLength.toLocaleString()} chars
            </div>
            <div className="text-gray-300">
              Links: {newSnapshot.stats.linkCount}
            </div>
          </div>
        </div>
      </div>

      {/* Archive Links */}
      <div className="space-y-2 mb-6">
        <a
          href={oldSnapshot.archiveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-4 py-2 bg-dark-bg border border-dark-border
                   rounded-lg hover:border-secondary transition text-sm"
        >
          <span className="text-gray-300">View Old Snapshot</span>
          <svg className="w-4 h-4 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
        <a
          href={newSnapshot.archiveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-4 py-2 bg-dark-bg border border-dark-border
                   rounded-lg hover:border-secondary transition text-sm"
        >
          <span className="text-gray-300">View New Snapshot</span>
          <svg className="w-4 h-4 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>

      {/* Export Button */}
      <button
        onClick={handleExport}
        className="w-full px-4 py-3 bg-secondary hover:bg-accent text-white font-semibold
                 rounded-lg transition duration-200 flex items-center justify-center space-x-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        <span>Export as JSON</span>
      </button>
    </div>
  );
};

export default SummaryPanel;

import React from 'react';
import { downloadJSON } from '../utils/api';

/**
 * Enhanced SummaryPanel component - displays comprehensive analysis summary
 * @param {Object} analysis - Analysis results with enhanced metadata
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
    <div className="bg-dark-card rounded-lg shadow-xl p-6 border border-dark-border max-h-[800px] overflow-y-auto">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
        <svg className="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <span>Detailed Summary</span>
      </h2>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-dark-bg rounded-lg p-3 border border-dark-border">
          <div className="text-xs text-gray-500 mb-1">Text Added</div>
          <div className="text-xl font-bold text-green-400">{changes.summary.textAdded}</div>
        </div>
        <div className="bg-dark-bg rounded-lg p-3 border border-dark-border">
          <div className="text-xs text-gray-500 mb-1">Text Removed</div>
          <div className="text-xl font-bold text-red-400">{changes.summary.textRemoved}</div>
        </div>
        <div className="bg-dark-bg rounded-lg p-3 border border-dark-border">
          <div className="text-xs text-gray-500 mb-1">Links Added</div>
          <div className="text-xl font-bold text-green-400">{changes.summary.linksAdded}</div>
        </div>
        <div className="bg-dark-bg rounded-lg p-3 border border-dark-border">
          <div className="text-xs text-gray-500 mb-1">Links Removed</div>
          <div className="text-xl font-bold text-red-400">{changes.summary.linksRemoved}</div>
        </div>

        {/* NEW: Image Changes */}
        {(changes.summary.imagesAdded > 0 || changes.summary.imagesRemoved > 0) && (
          <>
            <div className="bg-dark-bg rounded-lg p-3 border border-dark-border">
              <div className="text-xs text-gray-500 mb-1">Images Added</div>
              <div className="text-xl font-bold text-green-400">{changes.summary.imagesAdded || 0}</div>
            </div>
            <div className="bg-dark-bg rounded-lg p-3 border border-dark-border">
              <div className="text-xs text-gray-500 mb-1">Images Removed</div>
              <div className="text-xl font-bold text-red-400">{changes.summary.imagesRemoved || 0}</div>
            </div>
          </>
        )}

        {/* NEW: Word Count Change */}
        <div className="col-span-2 bg-dark-bg rounded-lg p-3 border border-dark-border">
          <div className="text-xs text-gray-500 mb-1">Word Count Change</div>
          <div className={`text-xl font-bold ${changes.summary.wordCountChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {changes.summary.wordCountChange >= 0 ? '+' : ''}{changes.summary.wordCountChange?.toLocaleString() || 0}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {oldSnapshot.stats.wordCount?.toLocaleString() || 0} → {newSnapshot.stats.wordCount?.toLocaleString() || 0} words
          </div>
        </div>
      </div>

      {/* NEW: Page Titles */}
      {oldSnapshot.metadata && newSnapshot.metadata && (
        <div className="bg-dark-bg rounded-lg p-4 border border-dark-border mb-4">
          <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center space-x-2">
            <svg className="w-4 h-4 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
            </svg>
            <span>Page Titles</span>
          </h3>
          <div className="space-y-2 text-sm">
            <div className="p-2 bg-red-900/10 rounded border border-red-900/30">
              <div className="text-xs text-red-400 mb-1">Old:</div>
              <div className="text-gray-300">{oldSnapshot.metadata.title || 'No title'}</div>
            </div>
            <div className="p-2 bg-green-900/10 rounded border border-green-900/30">
              <div className="text-xs text-green-400 mb-1">New:</div>
              <div className="text-gray-300">{newSnapshot.metadata.title || 'No title'}</div>
            </div>
          </div>
        </div>
      )}

      {/* NEW: Technologies Detected */}
      {(oldSnapshot.technologies?.length > 0 || newSnapshot.technologies?.length > 0) && (
        <div className="bg-dark-bg rounded-lg p-4 border border-dark-border mb-4">
          <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center space-x-2">
            <svg className="w-4 h-4 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            <span>Technologies</span>
          </h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <div className="text-xs text-red-400 mb-2">Old:</div>
              <div className="flex flex-wrap gap-1">
                {oldSnapshot.technologies && oldSnapshot.technologies.length > 0 ? (
                  oldSnapshot.technologies.map((tech, idx) => (
                    <span key={idx} className="px-2 py-1 bg-red-900/20 text-red-300 text-xs rounded border border-red-800">
                      {tech}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-500 text-xs">None detected</span>
                )}
              </div>
            </div>
            <div>
              <div className="text-xs text-green-400 mb-2">New:</div>
              <div className="flex flex-wrap gap-1">
                {newSnapshot.technologies && newSnapshot.technologies.length > 0 ? (
                  newSnapshot.technologies.map((tech, idx) => (
                    <span key={idx} className="px-2 py-1 bg-green-900/20 text-green-300 text-xs rounded border border-green-800">
                      {tech}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-500 text-xs">None detected</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comprehensive Statistics */}
      <div className="bg-dark-bg rounded-lg p-4 border border-dark-border mb-4">
        <h3 className="text-sm font-semibold text-gray-300 mb-3">Content Statistics</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-xs text-red-400 mb-2">Old Snapshot</div>
            <div className="space-y-1 text-gray-300">
              <div>Words: {oldSnapshot.stats.wordCount?.toLocaleString() || 0}</div>
              <div>Links: {oldSnapshot.stats.linkCount}</div>
              <div>Images: {oldSnapshot.stats.imageCount || 0}</div>
              <div>Headings: {oldSnapshot.stats.headingCount}</div>
              <div>Paragraphs: {oldSnapshot.stats.paragraphCount || 0}</div>
              <div>Forms: {oldSnapshot.stats.formCount || 0}</div>
            </div>
          </div>
          <div>
            <div className="text-xs text-green-400 mb-2">New Snapshot</div>
            <div className="space-y-1 text-gray-300">
              <div>Words: {newSnapshot.stats.wordCount?.toLocaleString() || 0}</div>
              <div>Links: {newSnapshot.stats.linkCount}</div>
              <div>Images: {newSnapshot.stats.imageCount || 0}</div>
              <div>Headings: {newSnapshot.stats.headingCount}</div>
              <div>Paragraphs: {newSnapshot.stats.paragraphCount || 0}</div>
              <div>Forms: {newSnapshot.stats.formCount || 0}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Archive Links */}
      <div className="space-y-2 mb-4">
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
        <span>Export Full Report (JSON)</span>
      </button>
    </div>
  );
};

export default SummaryPanel;

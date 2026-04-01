import React, { useState } from 'react';

/**
 * DiffViewer component - displays side-by-side comparison of changes
 * @param {Object} analysis - Analysis results
 */
const DiffViewer = ({ analysis }) => {
  const [activeTab, setActiveTab] = useState('text');

  if (!analysis) {
    return null;
  }

  const { oldSnapshot, newSnapshot, changes } = analysis;

  return (
    <div className="bg-dark-card rounded-lg shadow-xl border border-dark-border overflow-hidden">
      {/* Header */}
      <div className="bg-dark-bg px-6 py-4 border-b border-dark-border">
        <h2 className="text-xl font-bold text-white mb-2">Comparison Results</h2>
        <div className="flex items-center space-x-4 text-sm text-gray-400">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span>{oldSnapshot.date}</span>
          </div>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>{newSnapshot.date}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-dark-border bg-dark-bg">
        <button
          onClick={() => setActiveTab('text')}
          className={`px-6 py-3 font-medium transition ${activeTab === 'text'
              ? 'text-secondary border-b-2 border-secondary'
              : 'text-gray-400 hover:text-gray-300'
            }`}
        >
          Text Changes
        </button>
        <button
          onClick={() => setActiveTab('links')}
          className={`px-6 py-3 font-medium transition ${activeTab === 'links'
              ? 'text-secondary border-b-2 border-secondary'
              : 'text-gray-400 hover:text-gray-300'
            }`}
        >
          Link Changes
        </button>
      </div>

      {/* Content */}
      <div className="p-6 max-h-96 overflow-y-auto">
        {activeTab === 'text' && (
          <div className="space-y-4">
            {/* Added Text */}
            {changes.addedText.length > 0 && (
              <div>
                <h3 className="text-green-400 font-semibold mb-3 flex items-center space-x-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                  </svg>
                  <span>Added Text ({changes.addedText.length} segments)</span>
                </h3>
                <div className="space-y-2">
                  {changes.addedText.slice(0, 10).map((text, index) => (
                    <div key={index} className="diff-added text-sm break-words whitespace-normal">
                      {text.substring(0, 200)}{text.length > 200 ? '...' : ''}
                    </div>
                  ))}
                  {changes.addedText.length > 10 && (
                    <div className="text-xs text-gray-500 italic">
                      + {changes.addedText.length - 10} more segments
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Removed Text */}
            {changes.removedText.length > 0 && (
              <div>
                <h3 className="text-red-400 font-semibold mb-3 flex items-center space-x-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                  </svg>
                  <span>Removed Text ({changes.removedText.length} segments)</span>
                </h3>
                <div className="space-y-2">
                  {changes.removedText.slice(0, 10).map((text, index) => (
                    <div key={index} className="diff-removed text-sm break-words whitespace-normal">
                      {text.substring(0, 200)}{text.length > 200 ? '...' : ''}
                    </div>
                  ))}
                  {changes.removedText.length > 10 && (
                    <div className="text-xs text-gray-500 italic">
                      + {changes.removedText.length - 10} more segments
                    </div>
                  )}
                </div>
              </div>
            )}

            {changes.addedText.length === 0 && changes.removedText.length === 0 && (
              <div className="text-center text-gray-500 py-8">
                No significant text changes detected
              </div>
            )}
          </div>
        )}

        {activeTab === 'links' && (
          <div className="space-y-4">
            {/* Added Links */}
            {changes.addedLinks.length > 0 && (
              <div>
                <h3 className="text-green-400 font-semibold mb-3 flex items-center space-x-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                  </svg>
                  <span>Added Links ({changes.addedLinks.length})</span>
                </h3>
                <div className="space-y-2">
                  {changes.addedLinks.map((link, index) => (
                    <div key={index} className="diff-added text-sm">
                      <div className="font-medium text-green-300 break-words">{link.text}</div>
                      <div className="text-xs text-gray-400 break-all">{link.href}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Removed Links */}
            {changes.removedLinks.length > 0 && (
              <div>
                <h3 className="text-red-400 font-semibold mb-3 flex items-center space-x-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                  </svg>
                  <span>Removed Links ({changes.removedLinks.length})</span>
                </h3>
                <div className="space-y-2">
                  {changes.removedLinks.map((link, index) => (
                    <div key={index} className="diff-removed text-sm">
                      <div className="font-medium text-red-300 break-words">{link.text}</div>
                      <div className="text-xs text-gray-400 break-all">{link.href}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {changes.addedLinks.length === 0 && changes.removedLinks.length === 0 && (
              <div className="text-center text-gray-500 py-8">
                No link changes detected
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DiffViewer;

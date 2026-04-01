import React, { useState } from 'react';

/**
 * VisualPreview component - shows how the website looked using iframe
 * @param {Object} oldSnapshot - Old snapshot data
 * @param {Object} newSnapshot - New snapshot data
 */
const VisualPreview = ({ oldSnapshot, newSnapshot }) => {
  const [activeView, setActiveView] = useState('split'); // 'split',  'old', 'new'

  if (!oldSnapshot || !newSnapshot) {
    return null;
  }

  return (
    <div className="bg-dark-card rounded-lg shadow-xl border border-dark-border overflow-hidden">
      {/* Header */}
      <div className="bg-dark-bg px-6 py-4 border-b border-dark-border">
        <h2 className="text-xl font-bold text-white mb-3 flex items-center space-x-2">
          <svg className="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <span>Visual Preview</span>
        </h2>

        {/* View Mode Selector */}
        <div className="flex space-x-2">
          <button
            onClick={() => setActiveView('split')}
            className={`px-4 py-2 rounded-lg font-medium transition ${activeView === 'split'
                ? 'bg-secondary text-white'
                : 'bg-dark-bg text-gray-400 hover:text-gray-300'
              }`}
          >
            <span className="flex items-center space-x-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 4H5a2 2 0 00-2 2v14a2 2 0 002 2h4m0-18v18m0-18a2 2 0 012-2h4a2 2 0 012 2m0 0v18m0-18a2 2 0 012 2v14a2 2 0 01-2 2h-4" />
              </svg>
              <span>Split View</span>
            </span>
          </button>
          <button
            onClick={() => setActiveView('old')}
            className={`px-4 py-2 rounded-lg font-medium transition ${activeView === 'old'
                ? 'bg-secondary text-white'
                : 'bg-dark-bg text-gray-400 hover:text-gray-300'
              }`}
          >
            Old Version
          </button>
          <button
            onClick={() => setActiveView('new')}
            className={`px-4 py-2 rounded-lg font-medium transition ${activeView === 'new'
                ? 'bg-secondary text-white'
                : 'bg-dark-bg text-gray-400 hover:text-gray-300'
              }`}
          >
            New Version
          </button>
        </div>
      </div>

      {/* Preview Content */}
      <div className="p-4 bg-dark-bg">
        {activeView === 'split' && (
          <div className="grid grid-cols-2 gap-4">
            {/* Old Version */}
            <div className="border border-dark-border rounded-lg overflow-hidden">
              <div className="bg-dark-card px-4 py-2 border-b border-dark-border">
                <div className="text-sm text-gray-400">Old: {oldSnapshot.date}</div>
                <div className="text-xs text-red-400 font-semibold mt-1">
                  {oldSnapshot.metadata.title}
                </div>
              </div>
              <div className="bg-white relative" style={{ height: '500px' }}>
                <iframe
                  src={oldSnapshot.iframeUrl}
                  className="w-full h-full border-0"
                  title="Old Version Preview"
                  sandbox="allow-same-origin allow-scripts"
                />
                <div className="absolute top-0 left-0 right-0 bg-red-900/20 px-3 py-1 text-xs text-red-300 border-b border-red-800">
                  ⚠️ Archived {oldSnapshot.date}
                </div>
              </div>
            </div>

            {/* New Version */}
            <div className="border border-dark-border rounded-lg overflow-hidden">
              <div className="bg-dark-card px-4 py-2 border-b border-dark-border">
                <div className="text-sm text-gray-400">New: {newSnapshot.date}</div>
                <div className="text-xs text-green-400 font-semibold mt-1">
                  {newSnapshot.metadata.title}
                </div>
              </div>
              <div className="bg-white relative" style={{ height: '500px' }}>
                <iframe
                  src={newSnapshot.iframeUrl}
                  className="w-full h-full border-0"
                  title="New Version Preview"
                  sandbox="allow-same-origin allow-scripts"
                />
                <div className="absolute top-0 left-0 right-0 bg-green-900/20 px-3 py-1 text-xs text-green-300 border-b border-green-800">
                  ⚠️ Archived {newSnapshot.date}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeView === 'old' && (
          <div className="border border-dark-border rounded-lg overflow-hidden">
            <div className="bg-dark-card px-4 py-3 border-b border-dark-border">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-semibold text-white">{oldSnapshot.metadata.title}</div>
                  <div className="text-sm text-gray-400">{oldSnapshot.date}</div>
                </div>
                <a
                  href={oldSnapshot.archiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 bg-secondary hover:bg-accent text-white text-sm rounded transition"
                >
                  Open in Wayback Machine
                </a>
              </div>
            </div>
            <div className="bg-white relative" style={{ height: '600px' }}>
              <iframe
                src={oldSnapshot.iframeUrl}
                className="w-full h-full border-0"
                title="Old Version Full Preview"
                sandbox="allow-same-origin allow-scripts"
              />
            </div>
          </div>
        )}

        {activeView === 'new' && (
          <div className="border border-dark-border rounded-lg overflow-hidden">
            <div className="bg-dark-card px-4 py-3 border-b border-dark-border">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-semibold text-white">{newSnapshot.metadata.title}</div>
                  <div className="text-sm text-gray-400">{newSnapshot.date}</div>
                </div>
                <a
                  href={newSnapshot.archiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 bg-secondary hover:bg-accent text-white text-sm rounded transition"
                >
                  Open in Wayback Machine
                </a>
              </div>
            </div>
            <div className="bg-white relative" style={{ height: '600px' }}>
              <iframe
                src={newSnapshot.iframeUrl}
                className="w-full h-full border-0"
                title="New Version Full Preview"
                sandbox="allow-same-origin allow-scripts"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VisualPreview;

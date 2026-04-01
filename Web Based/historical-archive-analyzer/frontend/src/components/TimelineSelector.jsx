import React, { useState, useEffect } from 'react';

/**
 * TimelineSelector component - allows selecting two snapshots to compare
 * @param {Array} snapshots - Available snapshots
 * @param {Function} onSelect - Callback when snapshots are selected
 * @param {Boolean} loading - Loading state
 */
const TimelineSelector = ({ snapshots, onSelect, loading }) => {
  const [selectedIndex1, setSelectedIndex1] = useState(0);
  const [selectedIndex2, setSelectedIndex2] = useState(snapshots.length - 1);

  // Auto-select oldest and latest when snapshots load
  useEffect(() => {
    if (snapshots.length >= 2) {
      setSelectedIndex1(0);
      setSelectedIndex2(snapshots.length - 1);
    }
  }, [snapshots]);

  const handleCompare = () => {
    if (selectedIndex1 === selectedIndex2) {
      alert('Please select two different snapshots');
      return;
    }

    const snapshot1 = snapshots[selectedIndex1];
    const snapshot2 = snapshots[selectedIndex2];

    onSelect(snapshot1.timestamp, snapshot2.timestamp);
  };

  if (snapshots.length === 0) {
    return null;
  }

  return (
    <div className="bg-dark-card rounded-lg shadow-xl p-6 border border-dark-border">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
        <svg className="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span>Select Snapshots to Compare</span>
      </h2>

      <div className="text-sm text-gray-400 mb-4">
        Found {snapshots.length} snapshots from{' '}
        <span className="text-secondary font-medium">{snapshots[0].formattedDate}</span> to{' '}
        <span className="text-secondary font-medium">
          {snapshots[snapshots.length - 1].formattedDate}
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* First Snapshot Selector */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            First Snapshot (Older)
          </label>
          <select
            value={selectedIndex1}
            onChange={(e) => setSelectedIndex1(Number(e.target.value))}
            className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg
                     text-white focus:outline-none focus:ring-2 focus:ring-secondary
                     focus:border-transparent"
            disabled={loading}
          >
            {snapshots.map((snapshot, index) => (
              <option key={index} value={index}>
                {snapshot.formattedDate}
              </option>
            ))}
          </select>

          {snapshots[selectedIndex1] && (
            <a
              href={snapshots[selectedIndex1].archiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1 text-xs text-secondary hover:text-accent mt-2"
            >
              <span>View in Wayback Machine</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          )}
        </div>

        {/* Second Snapshot Selector */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Second Snapshot (Newer)
          </label>
          <select
            value={selectedIndex2}
            onChange={(e) => setSelectedIndex2(Number(e.target.value))}
            className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg
                     text-white focus:outline-none focus:ring-2 focus:ring-secondary
                     focus:border-transparent"
            disabled={loading}
          >
            {snapshots.map((snapshot, index) => (
              <option key={index} value={index}>
                {snapshot.formattedDate}
              </option>
            ))}
          </select>

          {snapshots[selectedIndex2] && (
            <a
              href={snapshots[selectedIndex2].archiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1 text-xs text-secondary hover:text-accent mt-2"
            >
              <span>View in Wayback Machine</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          )}
        </div>
      </div>

      {/* Compare Button */}
      <button
        onClick={handleCompare}
        disabled={loading || selectedIndex1 === selectedIndex2}
        className="w-full px-6 py-3 bg-secondary hover:bg-accent text-white font-semibold
                 rounded-lg transition duration-200 disabled:opacity-50
                 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
      >
        {loading ? (
          <>
            <div className="spinner w-5 h-5 border-2"></div>
            <span>Comparing...</span>
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <span>Compare Snapshots</span>
          </>
        )}
      </button>
    </div>
  );
};

export default TimelineSelector;

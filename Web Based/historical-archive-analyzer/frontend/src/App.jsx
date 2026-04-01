import React, { useState } from 'react';
import Navbar from './components/Navbar';
import InputSection from './components/InputSection';
import TimelineSelector from './components/TimelineSelector';
import DiffViewer from './components/DiffViewer';
import VisualPreview from './components/VisualPreview';
import SummaryPanelEnhanced from './components/SummaryPanelEnhanced';
import { fetchSnapshots, analyzeSnapshots } from './utils/api';

/**
 * Main App component - Historical Web Archive Diff Analyzer
 * Manages the overall state and orchestrates all child components
 */
function App() {
  // State management
  const [url, setUrl] = useState('');
  const [snapshots, setSnapshots] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState('input'); // 'input', 'timeline', 'results'

  /**
   * Step 1: Fetch available snapshots for the entered URL
   * @param {string} targetUrl - Website URL to analyze
   */
  const handleAnalyze = async (targetUrl) => {
    setLoading(true);
    setError('');
    setUrl(targetUrl);
    setSnapshots([]);
    setAnalysis(null);

    try {
      console.log('Fetching snapshots for:', targetUrl);
      const data = await fetchSnapshots(targetUrl);

      if (!data.snapshots || data.snapshots.length < 2) {
        setError('Not enough snapshots found. The URL must have at least 2 archived versions.');
        setStep('input');
      } else {
        setSnapshots(data.snapshots);
        setStep('timeline');
      }
    } catch (err) {
      console.error('Error fetching snapshots:', err);
      setError(err.error || 'Failed to fetch snapshots. Please check the URL and try again.');
      setStep('input');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Step 2: Compare selected snapshots
   * @param {string} timestamp1 - First snapshot timestamp
   * @param {string} timestamp2 - Second snapshot timestamp
   */
  const handleCompareSnapshots = async (timestamp1, timestamp2) => {
    setLoading(true);
    setError('');

    try {
      console.log('Comparing snapshots:', timestamp1, 'vs', timestamp2);
      const data = await analyzeSnapshots(url, timestamp1, timestamp2);

      setAnalysis(data);
      setStep('results');
    } catch (err) {
      console.error('Error analyzing snapshots:', err);
      setError(err.error || 'Failed to analyze snapshots. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Reset to initial state
   */
  const handleReset = () => {
    setUrl('');
    setSnapshots([]);
    setAnalysis(null);
    setError('');
    setStep('input');
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Navigation Bar */}
      <Navbar />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-900/50 border border-red-500 rounded-lg p-4 flex items-start space-x-3">
            <svg className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <div>
              <h3 className="text-red-400 font-semibold">Error</h3>
              <p className="text-red-300 text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Step 1: URL Input */}
        <div className="mb-8">
          <InputSection onAnalyze={handleAnalyze} loading={loading} />
        </div>

        {/* Step 2: Timeline Selector (shown after snapshots are loaded) */}
        {step !== 'input' && snapshots.length > 0 && (
          <div className="mb-8">
            <TimelineSelector
              snapshots={snapshots}
              onSelect={handleCompareSnapshots}
              loading={loading}
            />
          </div>
        )}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="spinner w-16 h-16 mb-4"></div>
            <p className="text-gray-400 text-lg">
              {step === 'input' || step === 'timeline'
                ? 'Fetching historical snapshots...'
                : 'Analyzing differences...'}
            </p>
            <p className="text-gray-500 text-sm mt-2">
              This may take a moment
            </p>
          </div>
        )}

        {/* Step 3: Results View (shown after analysis is complete) */}
        {step === 'results' && analysis && !loading && (
          <div className="space-y-8">
            {/* Results Header */}
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Analysis Complete</h2>
              <button
                onClick={handleReset}
                className="px-4 py-2 bg-dark-card border border-dark-border rounded-lg
                         hover:border-secondary transition text-sm text-gray-300
                         hover:text-white flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>New Analysis</span>
              </button>
            </div>

            {/* NEW: Visual Preview Section */}
            <div className="mb-8">
              <VisualPreview
                oldSnapshot={analysis.oldSnapshot}
                newSnapshot={analysis.newSnapshot}
              />
            </div>

            {/* Split Layout: Diff Viewer (Left) and Summary (Right) */}
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Diff Viewer - Takes 2/3 of the width */}
              <div className="lg:col-span-2">
                <DiffViewer analysis={analysis} />
              </div>

              {/* Enhanced Summary Panel - Takes 1/3 of the width */}
              <div className="lg:col-span-1">
                <SummaryPanelEnhanced analysis={analysis} />
              </div>
            </div>
          </div>
        )}

        {/* Empty State (no results yet) */}
        {step === 'input' && !loading && !error && (
          <div className="text-center py-16">
            <svg
              className="w-24 h-24 text-gray-600 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="text-xl font-semibold text-gray-400 mb-2">
              Ready to Analyze
            </h3>
            <p className="text-gray-500">
              Enter a website URL above to compare its historical versions
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

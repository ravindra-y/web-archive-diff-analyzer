import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

/**
 * Fetch available snapshots for a given URL
 * @param {string} url - Website URL
 * @returns {Promise} - API response with snapshots
 */
export const fetchSnapshots = async (url) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/snapshots`, {
      params: { url },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Analyze differences between two snapshots
 * @param {string} url - Website URL
 * @param {string} timestamp1 - First snapshot timestamp (optional)
 * @param {string} timestamp2 - Second snapshot timestamp (optional)
 * @returns {Promise} - Analysis results
 */
export const analyzeSnapshots = async (
  url,
  timestamp1 = null,
  timestamp2 = null,
) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/analyze`, {
      url,
      timestamp1,
      timestamp2,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Download analysis report as JSON
 * @param {Object} data - Analysis data
 * @param {string} filename - File name
 */
export const downloadJSON = (data, filename = "analysis-report.json") => {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

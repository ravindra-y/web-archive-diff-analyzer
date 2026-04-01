const express = require("express");
const cors = require("cors");
const axios = require("axios");
const cheerio = require("cheerio");
const DiffMatchPatch = require("diff-match-patch");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;
const dmp = new DiffMatchPatch();

// Middleware
app.use(cors());
app.use(express.json());

/**
 * Helper function to fetch available snapshots from Wayback Machine
 * @param {string} url - Target website URL
 * @returns {Array} - Array of snapshot timestamps
 */
async function fetchSnapshots(url) {
  const timeoutMs = 45000;
  const maxAttempts = 1;

  const variants = [url];

  // Fallback variant: hostname/path without protocol can return faster/more stable CDX results.
  try {
    const parsed = new URL(url);
    const noProtocol = `${parsed.hostname}${parsed.pathname}${parsed.search}`;
    if (noProtocol && !variants.includes(noProtocol)) {
      variants.unshift(noProtocol);
    }
  } catch (_) {
    // Keep original URL variant only if parsing fails.
  }

  for (const variant of variants) {
    const apiUrl = `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(variant)}&output=json&fl=timestamp,original&filter=statuscode:200&collapse=timestamp:6`;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        const response = await axios.get(apiUrl, {
          timeout: timeoutMs,
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            Accept: "application/json,text/plain,*/*",
          },
        });

        if (!response.data || response.data.length <= 1) {
          break;
        }

        // Skip header row and format data
        return response.data.slice(1).map((item) => ({
          timestamp: item[0],
          url: item[1],
          archiveUrl: `https://web.archive.org/web/${item[0]}/${item[1]}`,
        }));
      } catch (error) {
        const canRetry =
          attempt < maxAttempts &&
          (error.code === "ECONNABORTED" ||
            error.code === "ETIMEDOUT" ||
            error.response?.status >= 500 ||
            error.response?.status === 429);

        if (!canRetry) {
          console.error(
            `Error fetching snapshots (variant: ${variant}, attempt: ${attempt}):`,
            error.message,
          );
          break;
        }
      }
    }
  }

  throw new Error(
    "Failed to fetch snapshots from Wayback Machine. Please try again in a few moments.",
  );
}

/**
 * Helper function to fetch HTML content from a specific snapshot
 * @param {string} timestamp - Wayback timestamp
 * @param {string} url - Original URL
 * @returns {string} - HTML content
 */
async function fetchSnapshotHTML(timestamp, url) {
  try {
    const archiveUrl = `https://web.archive.org/web/${timestamp}id_/${url}`;
    const response = await axios.get(archiveUrl, {
      timeout: 20000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching snapshot HTML:", error.message);
    throw new Error("Failed to fetch snapshot content");
  }
}

/**
 * Extract comprehensive data from HTML using cheerio
 * @param {string} html - HTML content
 * @returns {Object} - Extracted content and metadata
 */
function parseHTML(html) {
  const $ = cheerio.load(html);

  // Extract page metadata
  const metadata = {
    title: $("title").text().trim() || "No title",
    description: $('meta[name="description"]').attr("content") || "",
    keywords: $('meta[name="keywords"]').attr("content") || "",
    author: $('meta[name="author"]').attr("content") || "",
    ogTitle: $('meta[property="og:title"]').attr("content") || "",
    ogDescription: $('meta[property="og:description"]').attr("content") || "",
  };

  // Remove script, style, and other non-content tags
  $("script, style, noscript, iframe").remove();

  // Extract main text content
  const textContent = $("body").text().replace(/\s+/g, " ").trim();

  // Extract all links
  const links = [];
  $("a[href]").each((i, elem) => {
    const href = $(elem).attr("href");
    const text = $(elem).text().trim();
    if (href && !href.startsWith("javascript:") && !href.startsWith("#")) {
      links.push({ href, text });
    }
  });

  // Extract headings for structure analysis
  const headings = [];
  $("h1, h2, h3, h4, h5, h6").each((i, elem) => {
    headings.push({
      level: elem.name,
      text: $(elem).text().trim(),
    });
  });

  // Extract images
  const images = [];
  $("img[src]").each((i, elem) => {
    const src = $(elem).attr("src");
    const alt = $(elem).attr("alt") || "";
    if (src) {
      images.push({ src, alt });
    }
  });

  // Extract paragraphs count
  const paragraphs = $("p").length;

  // Extract word count
  const words = textContent.split(/\s+/).filter((w) => w.length > 0);
  const wordCount = words.length;

  // Extract forms
  const forms = $("form").length;

  // Extract buttons
  const buttons = $(
    "button, input[type='submit'], input[type='button']",
  ).length;

  // Extract external scripts (potential technology detection)
  const scripts = [];
  $("script[src]").each((i, elem) => {
    const src = $(elem).attr("src");
    if (src) {
      scripts.push(src);
    }
  });

  // Detect technologies based on scripts and content
  const technologies = detectTechnologies($, html);

  // Extract social media links
  const socialLinks = links.filter((link) =>
    /facebook|twitter|instagram|linkedin|youtube|github|tiktok/i.test(
      link.href,
    ),
  );

  // Extract email links
  const emailLinks = links.filter((link) => link.href.startsWith("mailto:"));

  return {
    metadata,
    textContent,
    links,
    headings,
    images,
    paragraphs,
    wordCount,
    forms,
    buttons,
    scripts,
    technologies,
    socialLinks,
    emailLinks,
  };
}

/**
 * Detect technologies used on the page
 * @param {CheerioStatic} $ - Cheerio instance
 * @param {string} html - Raw HTML
 * @returns {Array} - Detected technologies
 */
function detectTechnologies($, html) {
  const techs = [];

  // Check for common frameworks/libraries
  if (html.includes("react") || html.includes("React")) techs.push("React");
  if (html.includes("angular") || html.includes("ng-")) techs.push("Angular");
  if (html.includes("vue") || html.includes("Vue")) techs.push("Vue.js");
  if (html.includes("jquery") || html.includes("jQuery")) techs.push("jQuery");
  if (html.includes("bootstrap")) techs.push("Bootstrap");
  if (html.includes("tailwind")) techs.push("Tailwind CSS");
  if ($("[data-gatsby-image-ssr]").length > 0) techs.push("Gatsby");
  if ($("[data-next-app]").length > 0 || html.includes("_next"))
    techs.push("Next.js");
  if (html.includes("wordpress") || html.includes("wp-content"))
    techs.push("WordPress");
  if (html.includes("shopify")) techs.push("Shopify");
  if (html.includes("wix.com")) techs.push("Wix");

  return techs;
}

/**
 * Compare two text strings and generate detailed diff
 * @param {string} oldText - Original text
 * @param {string} newText - New text
 * @returns {Object} - Diff results
 */
function generateTextDiff(oldText, newText) {
  const diffs = dmp.diff_main(oldText, newText);
  dmp.diff_cleanupSemantic(diffs);

  let addedText = [];
  let removedText = [];
  let modifiedSections = [];

  diffs.forEach(([operation, text]) => {
    const cleanText = text.trim();
    if (cleanText.length > 5) {
      // Ignore very small changes
      if (operation === 1) {
        // Addition
        addedText.push(cleanText);
      } else if (operation === -1) {
        // Deletion
        removedText.push(cleanText);
      }
    }
  });

  return {
    addedText,
    removedText,
    totalChanges: diffs.length,
    diffHtml: dmp.diff_prettyHtml(diffs),
  };
}

/**
 * Compare links between two versions
 * @param {Array} oldLinks - Links from old version
 * @param {Array} newLinks - Links from new version
 * @returns {Object} - Link comparison results
 */
function compareLinks(oldLinks, newLinks) {
  const oldHrefs = new Set(oldLinks.map((l) => l.href));
  const newHrefs = new Set(newLinks.map((l) => l.href));

  const removedLinks = oldLinks.filter((l) => !newHrefs.has(l.href));
  const addedLinks = newLinks.filter((l) => !oldHrefs.has(l.href));

  return {
    removedLinks,
    addedLinks,
    totalOld: oldLinks.length,
    totalNew: newLinks.length,
  };
}

/**
 * Format timestamp for display
 * @param {string} timestamp - Wayback timestamp (YYYYMMDDhhmmss)
 * @returns {string} - Formatted date string
 */
function formatTimestamp(timestamp) {
  const year = timestamp.substring(0, 4);
  const month = timestamp.substring(4, 6);
  const day = timestamp.substring(6, 8);
  const hour = timestamp.substring(8, 10);
  const minute = timestamp.substring(10, 12);

  return `${year}-${month}-${day} ${hour}:${minute}`;
}

// API ENDPOINTS

/**
 * GET /api/snapshots
 * Fetch available snapshots for a given URL
 */
app.get("/api/snapshots", async (req, res) => {
  try {
    const { url } = req.query;

    if (!url) {
      return res.status(400).json({ error: "URL parameter is required" });
    }

    const snapshots = await fetchSnapshots(url);

    if (snapshots.length === 0) {
      return res.status(404).json({ error: "No snapshots found for this URL" });
    }

    res.json({
      url,
      totalSnapshots: snapshots.length,
      snapshots: snapshots.map((s) => ({
        ...s,
        formattedDate: formatTimestamp(s.timestamp),
      })),
    });
  } catch (error) {
    console.error("Error in /api/snapshots:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/analyze
 * Main endpoint to analyze differences between two snapshots
 */
app.post("/api/analyze", async (req, res) => {
  try {
    const { url, timestamp1, timestamp2 } = req.body;

    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    let oldTimestamp, newTimestamp;

    // If timestamps not provided, auto-select oldest vs latest
    if (!timestamp1 || !timestamp2) {
      console.log("Auto-selecting timestamps...");
      const snapshots = await fetchSnapshots(url);

      if (snapshots.length < 2) {
        return res.status(400).json({
          error: "Not enough snapshots available. Need at least 2 snapshots.",
        });
      }

      oldTimestamp = snapshots[0].timestamp; // Oldest
      newTimestamp = snapshots[snapshots.length - 1].timestamp; // Latest
    } else {
      oldTimestamp = timestamp1;
      newTimestamp = timestamp2;
    }

    console.log(`Analyzing: ${oldTimestamp} vs ${newTimestamp}`);

    // Fetch HTML content for both snapshots
    const [oldHTML, newHTML] = await Promise.all([
      fetchSnapshotHTML(oldTimestamp, url),
      fetchSnapshotHTML(newTimestamp, url),
    ]);

    // Parse HTML and extract content
    const oldParsed = parseHTML(oldHTML);
    const newParsed = parseHTML(newHTML);

    // Generate text diff
    const textDiff = generateTextDiff(
      oldParsed.textContent,
      newParsed.textContent,
    );

    // Compare links
    const linkDiff = compareLinks(oldParsed.links, newParsed.links);

    // Compare images
    const oldImageSet = new Set(oldParsed.images.map((img) => img.src));
    const newImageSet = new Set(newParsed.images.map((img) => img.src));
    const addedImages = newParsed.images.filter(
      (img) => !oldImageSet.has(img.src),
    );
    const removedImages = oldParsed.images.filter(
      (img) => !newImageSet.has(img.src),
    );

    // Compare technologies
    const oldTechSet = new Set(oldParsed.technologies);
    const newTechSet = new Set(newParsed.technologies);
    const addedTechs = oldParsed.technologies.filter((t) => !newTechSet.has(t));
    const removedTechs = newParsed.technologies.filter(
      (t) => !oldTechSet.has(t),
    );

    // Build response with enhanced data
    const analysis = {
      url,
      oldSnapshot: {
        timestamp: oldTimestamp,
        date: formatTimestamp(oldTimestamp),
        archiveUrl: `https://web.archive.org/web/${oldTimestamp}/${url}`,
        iframeUrl: `https://web.archive.org/web/${oldTimestamp}if_/${url}`,
        metadata: oldParsed.metadata,
        stats: {
          textLength: oldParsed.textContent.length,
          wordCount: oldParsed.wordCount,
          linkCount: oldParsed.links.length,
          headingCount: oldParsed.headings.length,
          imageCount: oldParsed.images.length,
          paragraphCount: oldParsed.paragraphs,
          formCount: oldParsed.forms,
          buttonCount: oldParsed.buttons,
        },
        technologies: oldParsed.technologies,
        socialLinks: oldParsed.socialLinks,
        emailLinks: oldParsed.emailLinks,
      },
      newSnapshot: {
        timestamp: newTimestamp,
        date: formatTimestamp(newTimestamp),
        archiveUrl: `https://web.archive.org/web/${newTimestamp}/${url}`,
        iframeUrl: `https://web.archive.org/web/${newTimestamp}if_/${url}`,
        metadata: newParsed.metadata,
        stats: {
          textLength: newParsed.textContent.length,
          wordCount: newParsed.wordCount,
          linkCount: newParsed.links.length,
          headingCount: newParsed.headings.length,
          imageCount: newParsed.images.length,
          paragraphCount: newParsed.paragraphs,
          formCount: newParsed.forms,
          buttonCount: newParsed.buttons,
        },
        technologies: newParsed.technologies,
        socialLinks: newParsed.socialLinks,
        emailLinks: newParsed.emailLinks,
      },
      changes: {
        addedText: textDiff.addedText,
        removedText: textDiff.removedText,
        addedLinks: linkDiff.addedLinks,
        removedLinks: linkDiff.removedLinks,
        addedImages,
        removedImages,
        addedTechnologies: addedTechs,
        removedTechnologies: removedTechs,
        summary: {
          textAdded: textDiff.addedText.length,
          textRemoved: textDiff.removedText.length,
          linksAdded: linkDiff.addedLinks.length,
          linksRemoved: linkDiff.removedLinks.length,
          imagesAdded: addedImages.length,
          imagesRemoved: removedImages.length,
          wordCountChange: newParsed.wordCount - oldParsed.wordCount,
          totalChanges: textDiff.totalChanges,
        },
      },
      diffHtml: textDiff.diffHtml,
    };

    res.json(analysis);
  } catch (error) {
    console.error("Error in /api/analyze:", error);
    res.status(500).json({ error: error.message });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Historical Archive Analyzer API running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
});

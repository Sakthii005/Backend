const express = require('express');
const axios = require('axios');

const app = express();
const PORT = 3000;

// Fetch numbers from a single URL with 500ms timeout
async function fetchNumbersFromURL(url) {
  try {
    const response = await axios.get(url, { timeout: 500 });
    return response.data.numbers || [];
  } catch (err) {
    console.log(`❌ Error fetching from ${url}: ${err.message}`);
    return []; // Fail gracefully
  }
}

// Merge, remove duplicates, and sort
function mergeUniqueSorted(numbersList) {
  const uniqueSet = new Set();
  numbersList.flat().forEach(num => uniqueSet.add(num));
  return Array.from(uniqueSet).sort((a, b) => a - b);
}

// Route: /numbers?url=http://...&url=http://...
app.get('/numbers', async (req, res) => {
  const urls = req.query.url;

  if (!urls) {
    return res.status(400).json({ error: "Missing 'url' query parameters" });
  }

  const urlArray = Array.isArray(urls) ? urls : [urls];

  try {
    const fetchPromises = urlArray.map(fetchNumbersFromURL);
    const results = await Promise.all(fetchPromises);
    const finalNumbers = mergeUniqueSorted(results);

    res.json({ numbers: finalNumbers });
  } catch (err) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Default route: Redirect to /numbers with pre-filled test URLs
app.get('/', (req, res) => {
  res.redirect('/numbers?url=http://localhost:4000/api1&url=http://localhost:4000/api2&url=http://localhost:4000/api3');
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

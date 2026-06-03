const { format } = require('fast-csv');

const generateCSV = (data, outputStream) => {
  if (!data || data.length === 0) {
    outputStream.end('No data available\n');
    return;
  }

  const csvStream = format({ headers: true });
  csvStream.pipe(outputStream);

  data.forEach((item) => {
    const row = {};
    Object.entries(item).forEach(([key, value]) => {
      if (!key.startsWith('_') && value !== undefined) {
        row[key] = value;
      }
    });
    csvStream.write(row);
  });

  csvStream.end();
};

module.exports = { generateCSV };

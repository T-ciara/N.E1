const PDFDocument = require('pdfkit');

const generatePDF = (data, outputStream) => {
  const doc = new PDFDocument({ margin: 40 });
  doc.pipe(outputStream);

  doc
    .fontSize(20)
    .font('Helvetica-Bold')
    .text('TZW LTD - Fire Extinguisher Management System', { align: 'center' });

  doc.moveDown(0.5);
  doc.fontSize(16).text(data.title, { align: 'center' });
  doc.fontSize(10).fillColor('gray').text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
  doc.fillColor('black').moveDown(1);

  doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
  doc.moveDown(0.5);

  if (!data.items || data.items.length === 0) {
    doc.fontSize(12).text('No records found.', { align: 'center' });
  } else {
    data.items.forEach((item, index) => {
      doc.fontSize(11).font('Helvetica-Bold').text(`Record ${index + 1}`);
      doc.font('Helvetica').fontSize(10);

      Object.entries(item).forEach(([key, value]) => {
        if (value !== null && value !== undefined && !key.startsWith('_')) {
          doc.text(`  ${key}: ${value}`);
        }
      });

      doc.moveDown(0.5);
      if (doc.y > 700) {
        doc.addPage();
      }
    });
  }

  doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
  doc.moveDown(0.5);
  doc.fontSize(9).fillColor('gray').text(`Total records: ${data.items ? data.items.length : 0}`, { align: 'right' });

  doc.end();
};

module.exports = { generatePDF };

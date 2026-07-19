const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const { ORDER_STATUS_LABELS } = require('../utils/constants');

/**
 * Produces Excel/PDF buffers for the "Excel eksport" / "PDF eksport"
 * features. Controllers stream the returned buffer directly to the
 * HTTP response — nothing is written to disk.
 */
class ExportService {
  async ordersToExcel(orders) {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Buyurtmalar');

    sheet.columns = [
      { header: 'Buyurtma ID', key: 'orderId', width: 14 },
      { header: 'Yuk turi', key: 'cargoType', width: 20 },
      { header: 'Og\'irligi (t)', key: 'weightTon', width: 12 },
      { header: 'Qayerdan', key: 'from', width: 22 },
      { header: 'Qayerga', key: 'to', width: 22 },
      { header: 'Yuklash sanasi', key: 'loadingDate', width: 16 },
      { header: 'Telefon', key: 'phone', width: 16 },
      { header: 'Holati', key: 'status', width: 16 },
      { header: 'Haydovchi', key: 'driver', width: 20 },
      { header: 'Yaratilgan', key: 'createdAt', width: 18 },
    ];
    sheet.getRow(1).font = { bold: true };

    orders.forEach((o) => {
      sheet.addRow({
        orderId: o.orderId,
        cargoType: o.cargoType,
        weightTon: o.weightTon,
        from: `${o.fromLocation.region}${o.fromLocation.city ? ', ' + o.fromLocation.city : ''}`,
        to: `${o.toLocation.region}${o.toLocation.city ? ', ' + o.toLocation.city : ''}`,
        loadingDate: new Date(o.loadingDate).toLocaleDateString('uz-UZ'),
        phone: o.owner.phone,
        status: ORDER_STATUS_LABELS[o.status] || o.status,
        driver: o.assignedDriver?.fullName || '-',
        createdAt: new Date(o.createdAt).toLocaleString('uz-UZ'),
      });
    });

    return workbook.xlsx.writeBuffer();
  }

  ordersToPDF(orders) {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });
      const chunks = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(16).text('Yuk Tashish Boti - Buyurtmalar hisoboti', { align: 'center' });
      doc.moveDown();
      doc.fontSize(9);

      orders.forEach((o, idx) => {
        doc.text(
          `${idx + 1}. [${o.orderId}] ${o.cargoType} | ${o.weightTon}t | ` +
            `${o.fromLocation.region} -> ${o.toLocation.region} | ` +
            `${new Date(o.loadingDate).toLocaleDateString('uz-UZ')} | ` +
            `${o.owner.phone} | ${ORDER_STATUS_LABELS[o.status] || o.status}`
        );
        doc.moveDown(0.3);
      });

      doc.end();
    });
  }
}

module.exports = new ExportService();

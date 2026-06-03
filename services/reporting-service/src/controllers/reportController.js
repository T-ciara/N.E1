const axios = require('axios');
const { generatePDF } = require('../utils/pdfExport');
const { generateCSV } = require('../utils/csvExport');

const serviceHeaders = () => ({
  'x-internal-key': process.env.INTERNAL_API_KEY,
});

const fetchExtinguishers = async () => {
  const res = await axios.get(
    `${process.env.EXTINGUISHER_SERVICE_URL}/api/extinguishers/internal/all`,
    { headers: serviceHeaders() }
  );
  return res.data.extinguishers;
};

const fetchInspections = async () => {
  const res = await axios.get(
    `${process.env.INSPECTION_SERVICE_URL}/api/inspections/internal/all`,
    { headers: serviceHeaders() }
  );
  return res.data.inspections;
};

const fetchMaintenance = async () => {
  const res = await axios.get(
    `${process.env.INSPECTION_SERVICE_URL}/api/maintenance/internal/all`,
    { headers: serviceHeaders() }
  );
  return res.data.maintenanceLogs;
};

const getInventoryReport = async (req, res) => {
  try {
    const extinguishers = await fetchExtinguishers();
    const summary = {
      total: extinguishers.length,
      byStatus: {},
      byType: {},
      bySize: {},
    };

    extinguishers.forEach((e) => {
      summary.byStatus[e.status] = (summary.byStatus[e.status] || 0) + 1;
      summary.byType[e.type] = (summary.byType[e.type] || 0) + 1;
      summary.bySize[e.size] = (summary.bySize[e.size] || 0) + 1;
    });

    res.json({ report: 'inventory', generatedAt: new Date(), summary, extinguishers });
  } catch (err) {
    console.error('Inventory report error:', err.message);
    res.status(500).json({ message: 'Failed to generate inventory report' });
  }
};

const getDailyInventory = async (req, res) => {
  try {
    const extinguishers = await fetchExtinguishers();
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const added = extinguishers.filter((e) => e.createdAt.toString().startsWith(date));
    res.json({ report: 'daily_inventory', date, totalAdded: added.length, extinguishers: added });
  } catch {
    res.status(500).json({ message: 'Failed to generate daily inventory report' });
  }
};

const getMonthlyInventory = async (req, res) => {
  try {
    const extinguishers = await fetchExtinguishers();
    const { year = new Date().getFullYear(), month = new Date().getMonth() + 1 } = req.query;
    const prefix = `${year}-${String(month).padStart(2, '0')}`;
    const filtered = extinguishers.filter((e) => e.createdAt.toString().startsWith(prefix));
    res.json({ report: 'monthly_inventory', year, month, total: filtered.length, extinguishers: filtered });
  } catch {
    res.status(500).json({ message: 'Failed to generate monthly inventory report' });
  }
};

const getYearlyInventory = async (req, res) => {
  try {
    const extinguishers = await fetchExtinguishers();
    const { year = new Date().getFullYear() } = req.query;
    const filtered = extinguishers.filter((e) => new Date(e.createdAt).getFullYear() === parseInt(year));
    res.json({ report: 'yearly_inventory', year, total: filtered.length, extinguishers: filtered });
  } catch {
    res.status(500).json({ message: 'Failed to generate yearly inventory report' });
  }
};

const getPendingInspections = async (req, res) => {
  try {
    const inspections = await fetchInspections();
    const pending = inspections.filter((i) => i.status === 'pending');
    res.json({ report: 'pending_inspections', total: pending.length, inspections: pending });
  } catch {
    res.status(500).json({ message: 'Failed to generate pending inspections report' });
  }
};

const getCompletedInspections = async (req, res) => {
  try {
    const inspections = await fetchInspections();
    const completed = inspections.filter((i) => i.status === 'completed');
    res.json({ report: 'completed_inspections', total: completed.length, inspections: completed });
  } catch {
    res.status(500).json({ message: 'Failed to generate completed inspections report' });
  }
};

const getOverdueInspections = async (req, res) => {
  try {
    const inspections = await fetchInspections();
    const today = new Date().toISOString().split('T')[0];
    const overdue = inspections.filter(
      (i) => i.status === 'pending' && i.scheduledDate < today
    );
    res.json({ report: 'overdue_inspections', total: overdue.length, inspections: overdue });
  } catch {
    res.status(500).json({ message: 'Failed to generate overdue inspections report' });
  }
};

const getExpiredExtinguishers = async (req, res) => {
  try {
    const extinguishers = await fetchExtinguishers();
    const today = new Date().toISOString().split('T')[0];
    const expired = extinguishers.filter((e) => e.expiryDate < today || e.status === 'expired');
    res.json({ report: 'expired_extinguishers', total: expired.length, extinguishers: expired });
  } catch {
    res.status(500).json({ message: 'Failed to generate expired extinguishers report' });
  }
};

const getUpcomingExpirations = async (req, res) => {
  try {
    const extinguishers = await fetchExtinguishers();
    const today = new Date();
    const daysAhead = parseInt(req.query.days || 30);
    const cutoff = new Date(today.getTime() + daysAhead * 86400000).toISOString().split('T')[0];
    const todayStr = today.toISOString().split('T')[0];
    const upcoming = extinguishers.filter(
      (e) => e.expiryDate >= todayStr && e.expiryDate <= cutoff
    );
    res.json({ report: 'upcoming_expirations', daysAhead, total: upcoming.length, extinguishers: upcoming });
  } catch {
    res.status(500).json({ message: 'Failed to generate upcoming expirations report' });
  }
};

const getComplianceStatus = async (req, res) => {
  try {
    const extinguishers = await fetchExtinguishers();
    const today = new Date().toISOString().split('T')[0];
    const compliant = extinguishers.filter((e) => e.status === 'active' && e.expiryDate >= today);
    const nonCompliant = extinguishers.filter((e) => e.expiryDate < today || e.status === 'expired');
    const complianceRate = extinguishers.length
      ? ((compliant.length / extinguishers.length) * 100).toFixed(2)
      : 0;

    res.json({
      report: 'compliance_status',
      generatedAt: new Date(),
      total: extinguishers.length,
      compliant: compliant.length,
      nonCompliant: nonCompliant.length,
      complianceRate: `${complianceRate}%`,
    });
  } catch {
    res.status(500).json({ message: 'Failed to generate compliance report' });
  }
};

const getMaintenanceHistory = async (req, res) => {
  try {
    const logs = await fetchMaintenance();
    res.json({ report: 'maintenance_history', total: logs.length, maintenanceLogs: logs });
  } catch {
    res.status(500).json({ message: 'Failed to generate maintenance history report' });
  }
};

const getMaintenanceFrequency = async (req, res) => {
  try {
    const logs = await fetchMaintenance();
    const frequency = {};
    logs.forEach((log) => {
      frequency[log.extinguisherId] = (frequency[log.extinguisherId] || 0) + 1;
    });
    res.json({ report: 'maintenance_frequency', generatedAt: new Date(), frequency });
  } catch {
    res.status(500).json({ message: 'Failed to generate maintenance frequency report' });
  }
};

const getRecentMaintenance = async (req, res) => {
  try {
    const logs = await fetchMaintenance();
    const days = parseInt(req.query.days || 30);
    const cutoff = new Date(Date.now() - days * 86400000).toISOString().split('T')[0];
    const recent = logs.filter((log) => log.maintenanceDate >= cutoff);
    res.json({ report: 'recent_maintenance', daysBack: days, total: recent.length, maintenanceLogs: recent });
  } catch {
    res.status(500).json({ message: 'Failed to generate recent maintenance report' });
  }
};

const exportPDF = async (req, res) => {
  try {
    const { type = 'inventory' } = req.query;
    let data;

    if (type === 'inventory') {
      data = { title: 'Inventory Report', items: await fetchExtinguishers() };
    } else if (type === 'inspections') {
      data = { title: 'Inspections Report', items: await fetchInspections() };
    } else if (type === 'maintenance') {
      data = { title: 'Maintenance Report', items: await fetchMaintenance() };
    } else {
      return res.status(400).json({ message: 'Invalid report type' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${type}-report.pdf"`);
    generatePDF(data, res);
  } catch (err) {
    console.error('PDF export error:', err.message);
    res.status(500).json({ message: 'Failed to export PDF' });
  }
};

const exportCSV = async (req, res) => {
  try {
    const { type = 'inventory' } = req.query;
    let data;

    if (type === 'inventory') {
      data = await fetchExtinguishers();
    } else if (type === 'inspections') {
      data = await fetchInspections();
    } else if (type === 'maintenance') {
      data = await fetchMaintenance();
    } else {
      return res.status(400).json({ message: 'Invalid report type' });
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${type}-report.csv"`);
    generateCSV(data, res);
  } catch (err) {
    console.error('CSV export error:', err.message);
    res.status(500).json({ message: 'Failed to export CSV' });
  }
};

module.exports = {
  getInventoryReport,
  getDailyInventory,
  getMonthlyInventory,
  getYearlyInventory,
  getPendingInspections,
  getCompletedInspections,
  getOverdueInspections,
  getExpiredExtinguishers,
  getUpcomingExpirations,
  getComplianceStatus,
  getMaintenanceHistory,
  getMaintenanceFrequency,
  getRecentMaintenance,
  exportPDF,
  exportCSV,
};

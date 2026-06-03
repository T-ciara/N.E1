require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger/swagger');
const sequelize = require('./config/database');
const inspectionRoutes = require('./routes/inspectionRoutes');
const maintenanceRoutes = require('./routes/maintenanceRoutes');

require('./models/Inspection');
require('./models/MaintenanceLog');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/inspections', inspectionRoutes);
app.use('/api/maintenance', maintenanceRoutes);

app.get('/health', (req, res) => res.json({ service: 'inspection-service', status: 'ok' }));

const PORT = process.env.PORT || 3004;

sequelize.sync({ alter: true }).then(() => {
  app.listen(PORT, () => {
    console.log(`Inspection Service running on port ${PORT}`);
    console.log(`Swagger docs: http://localhost:${PORT}/api-docs`);
  });
}).catch((err) => {
  console.error('Database connection failed:', err.message);
  process.exit(1);
});

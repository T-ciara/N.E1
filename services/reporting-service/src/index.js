require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger/swagger');
const reportRoutes = require('./routes/reportRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/reports', reportRoutes);

app.get('/health', (req, res) => res.json({ service: 'reporting-service', status: 'ok' }));

const PORT = process.env.PORT || 3005;

app.listen(PORT, () => {
  console.log(`Reporting Service running on port ${PORT}`);
  console.log(`Swagger docs: http://localhost:${PORT}/api-docs`);
});

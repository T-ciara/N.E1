require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger/swagger');
const sequelize = require('./config/database');
const extinguisherRoutes = require('./routes/extinguisherRoutes');

require('./models/Extinguisher');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/extinguishers', extinguisherRoutes);

app.get('/health', (req, res) => res.json({ service: 'extinguisher-service', status: 'ok' }));

const PORT = process.env.PORT || 3003;

sequelize.sync({ alter: true }).then(() => {
  app.listen(PORT, () => {
    console.log(`Extinguisher Service running on port ${PORT}`);
    console.log(`Swagger docs: http://localhost:${PORT}/api-docs`);
  });
}).catch((err) => {
  console.error('Database connection failed:', err.message);
  process.exit(1);
});

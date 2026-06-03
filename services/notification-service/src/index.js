require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger/swagger');
const sequelize = require('./config/database');
const notificationRoutes = require('./routes/notificationRoutes');

require('./models/Notification');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/notifications', notificationRoutes);

app.get('/health', (req, res) => res.json({ service: 'notification-service', status: 'ok' }));

const PORT = process.env.PORT || 3006;

sequelize.sync({ alter: true }).then(() => {
  app.listen(PORT, () => {
    console.log(`Notification Service running on port ${PORT}`);
    console.log(`Swagger docs: http://localhost:${PORT}/api-docs`);
  });
}).catch((err) => {
  console.error('Database connection failed:', err.message);
  process.exit(1);
});

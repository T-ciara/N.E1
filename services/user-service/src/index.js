require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger/swagger');
const sequelize = require('./config/database');
const userRoutes = require('./routes/userRoutes');

require('./models/User');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/users', userRoutes);

app.get('/health', (req, res) => res.json({ service: 'user-service', status: 'ok' }));

const PORT = process.env.PORT || 3002;

sequelize.sync({ alter: true }).then(() => {
  app.listen(PORT, () => {
    console.log(`User Service running on port ${PORT}`);
    console.log(`Swagger docs: http://localhost:${PORT}/api-docs`);
  });
}).catch((err) => {
  console.error('Database connection failed:', err.message);
  process.exit(1);
});

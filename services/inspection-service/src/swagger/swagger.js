const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Inspection Service API',
      version: '1.0.0',
      description: 'Inspection & Maintenance Service — TZW LTD Fire Extinguisher Management System',
    },
    servers: [{ url: 'http://localhost:3004' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);

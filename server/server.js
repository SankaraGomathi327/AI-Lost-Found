const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');
const app = require('./app');

const PORT = process.env.PORT || 5000;

// Connect Database and Start Server
connectDB().then(() => {
  const server = app.listen(PORT, () => {
    console.log(`[AI Lost & Found Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}]`);
  });

  // Handle unhandled promise rejections gracefully
  process.on('unhandledRejection', (err) => {
    console.error(`[Unhandled Rejection Error]: ${err.message}`);
  });
});

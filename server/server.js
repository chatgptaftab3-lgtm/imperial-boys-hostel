
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const PORT = process.env.PORT || 5000;

// MongoDB model
const HostelData = mongoose.model(
  'HostelData',
  new mongoose.Schema({
    hostelId: {
      type: String,
      required: true,
      unique: true
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  }),
  'hostel_data'
);

// Test API
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Imperial Boys Hostel API is running',
    database: mongoose.connection.readyState === 1
      ? 'Connected'
      : 'Disconnected'
  });
});

// Get hostel data
app.get('/api/hostel/data', async (req, res) => {
  try {
    const record = await HostelData.findOne({
      hostelId: 'imperial-boys-hostel'
    });

    res.json({
      success: true,
      data: record ? record.data : null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Could not retrieve hostel data'
    });
  }
});

// Save hostel data
app.put('/api/hostel/data', async (req, res) => {
  try {
    const { data } = req.body;

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return res.status(400).json({
        success: false,
        message: 'Valid hostel data is required'
      });
    }

    const record = await HostelData.findOneAndUpdate(
      { hostelId: 'imperial-boys-hostel' },
      {
        $set: {
          data,
          updatedAt: new Date()
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    );

    res.json({
      success: true,
      message: 'Hostel data saved successfully',
      updatedAt: record.updatedAt
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Could not save hostel data'
    });
  }
});

// Start server
async function startServer() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from .env');
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB connected successfully');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Imperial Hostel API running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
}

startServer();

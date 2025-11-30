
const express = require('express');
const bodyParser = require('body-parser');
const morgan = require('morgan');
const fs = require('fs');
const { detectZoneForPoint } = require('./geofence');
const Store = require('./store');
const winston = require('winston');

const app = express();
app.use(bodyParser.json());
app.use(morgan('dev'));

const logger = winston.createLogger({ level: 'info',format: winston.format.simple(),transports: [ new winston.transports.Console() ]});

const zones = JSON.parse(fs.readFileSync('./zones.json', 'utf8'));
const store = new Store();

// Health check
app.get('/health', (req, res) => res.json({status:'ok', uptime: process.uptime()}));

// Accept location events
app.post('/location', (req, res) => {
  try {
    const { vehicleId, timestamp, lat, lon } = req.body;
    if (!vehicleId || typeof lat !== 'number' || typeof lon !== 'number') {
      return res.status(400).json({ error: 'vehicleId, lat, lon required (lat, lon numbers)' });
    }
    const eventTime = timestamp ? new Date(timestamp) : new Date();

    // determine zone
    const matched = detectZoneForPoint(lat, lon, zones);
    const prev = store.get(vehicleId);

    // determine transition
    const prevZoneId = prev ? prev.zoneId : null;
    const newZoneId = matched ? matched.id : null;

    let transition = null;
    if (prevZoneId !== newZoneId) {
      if (prevZoneId && !newZoneId) transition = {type:'exit', from: prevZoneId, to: null};
      else if (!prevZoneId && newZoneId) transition = {type:'enter', from: null, to: newZoneId};
      else transition = {type:'move', from: prevZoneId, to: newZoneId};
      // log transition
      logger.info(`vehicle ${vehicleId} transition: ${JSON.stringify(transition)} at ${eventTime.toISOString()}`);
    }

    // update store
    store.set(vehicleId, {vehicleId,lat, lon,zoneId: newZoneId,zoneName: matched ? matched.name : null,updatedAt: eventTime.toISOString()
    });

    const response = { vehicleId, zoneId: newZoneId, zoneName: matched ? matched.name : null, transition };
    res.json(response);
  } catch (err) {
    logger.error('Error processing location: ' + err.message);
    res.status(500).json({ error: 'internal_error' });
  }
});

// Query current zone of a vehicle
app.get('/vehicle/:id/zone', (req, res) => {
  const id = req.params.id;
  const data = store.get(id);
  if (!data) return res.status(404).json({ error: 'not_found' });
  res.json(data);
});

// simple list zones
app.get('/zones', (req, res) => {
  res.json(zones);
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Geofence Event Processor listening on ${port}`);
});
const fs = require('fs');
const path = require('path');

class Store {
  constructor() {
    this.map = new Map();
    this.persistFile = path.join(__dirname, 'store.json');
    try {
      if (fs.existsSync(this.persistFile)) {
        const raw = fs.readFileSync(this.persistFile, 'utf8');
        const obj = JSON.parse(raw);
        for (const k of Object.keys(obj)) this.map.set(k, obj[k]);
      }
    } catch (e) {
      console.warn('Failed to load persisted store (ok for tests):', e.message);
    }
  }
  get(key){ return this.map.get(key); }
  set(key, val) {
    this.map.set(key, val);
    const obj = Object.fromEntries(this.map);
    fs.writeFile(this.persistFile, JSON.stringify(obj), (err) => {
      if (err) console.warn('failed to persist store:', err.message);
    });
  }
  delete(key){ this.map.delete(key); }
  all(){ return Array.from(this.map.values()); }
}

module.exports = Store;
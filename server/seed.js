import { initializeDatabase } from './db.js';
import db from './db.js';

initializeDatabase();
const count = db.prepare('SELECT COUNT(*) AS count FROM medicines').get();
console.log(`oshudhchinun.db initialized and seeded with ${count.count} Bangladeshi medicines.`);

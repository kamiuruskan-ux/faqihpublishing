import fs from 'fs';

const data = JSON.parse(fs.readFileSync('./firestore_dump.json', 'utf-8'));

function sanitizeForPrint(obj) {
  if (typeof obj !== 'object' || obj === null) return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeForPrint);
  const res = {};
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === 'string' && v.startsWith('data:image')) {
      res[k] = `[BASE64_IMAGE len=${v.length}]`;
    } else if (typeof v === 'string' && v.length > 300) {
      res[k] = v.slice(0, 100) + '... [TRUNCATED]';
    } else {
      res[k] = sanitizeForPrint(v);
    }
  }
  return res;
}

console.log('=== PROJECTS ===');
console.log(JSON.stringify(sanitizeForPrint(data.book_projects), null, 2));

console.log('=== BOOKS ===');
console.log(JSON.stringify(sanitizeForPrint(data.books), null, 2));

console.log('=== USERS in Firestore ===');
console.log(JSON.stringify(sanitizeForPrint(data.users), null, 2));

console.log('=== AUTHORS in Firestore ===');
console.log(JSON.stringify(sanitizeForPrint(data.authors), null, 2));

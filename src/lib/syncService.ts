export class SyncService {
  static async pull() {
    const res = await fetch('/api/data');
    if (res.ok) return await res.json();
    return null;
  }
  
  static async push(data: any) {
    const res = await fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.ok;
  }
}

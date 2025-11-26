/*
Simple script to exercise mock payment and complaint endpoints to trigger notifications.
Usage: node server/scripts/verify_notifications.js
Make sure server is running and server/.env has ADMIN_EMAIL and SENDGRID_API_KEY set.
Optionally set ID_TOKEN env var to include Authorization header for protected endpoints.
*/

const BASE = process.env.BASE_URL || 'http://localhost:4000';
const ID_TOKEN = process.env.ID_TOKEN || '';

async function postJson(path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (ID_TOKEN) headers.Authorization = `Bearer ${ID_TOKEN}`;
  const res = await fetch(`${BASE}${path}`, { method: 'POST', headers, body: JSON.stringify(body) });
  const text = await res.text();
  console.log(path, res.status, text);
  return { status: res.status, text };
}

(async () => {
  try {
    console.log('Initiating mock payment...');
    const pay = await postJson('/api/payments/initiate', { amount: 1000, payerName: 'Verifier', propertyId: 'prop-001' });
    // parse checkout URL from response if JSON
    try {
      const data = JSON.parse(pay.text);
      if (data.checkoutUrl) {
        console.log('Calling mock-checkout:', data.checkoutUrl);
        const res = await fetch(data.checkoutUrl);
        console.log('mock-checkout status', res.status);
      }
    } catch (e) {
      // ignore
    }

    console.log('Posting a sample complaint...');
    await postJson('/api/complaints', { title: 'Test complaint', message: 'This is a test from verify script', propertyId: 'prop-001' });

    console.log('Done. If SENDGRID_API_KEY and ADMIN_EMAIL are set, admin should receive email notifications.');
  } catch (e) {
    console.error('Error running verify script', e);
  }
})();

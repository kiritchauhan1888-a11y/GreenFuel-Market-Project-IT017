const email = 'kirit1018@gmail.com';
const password = 'admin';

async function run() {
  try {
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const loginData = await loginRes.json();
    const token = loginData.token;
    
    const orderPayload = {
      customerDetails: {
        name: 'test', email: 'test@example.com', phone: '1234567890',
        address: 'test', city: 'test', state: 'test', pincode: 'test', country: 'test'
      },
      paymentDetails: { method: 'card' },
      cartItems: [{ id: '65f123456789012345678901', name: 'Test', price: 10, quantity: 1 }],
      subtotal: 10,
      gst: 1.8,
      companyCharges: 0.3,
      total: 12.1
    };
    
    const res = await fetch('http://localhost:5000/api/payment/direct-order', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(orderPayload)
    });
    const text = await res.text();
    console.log('STATUS:', res.status);
    console.log('RESPONSE:', text);
  } catch (err) {
    console.error('ERROR:', err);
  }
}
run();

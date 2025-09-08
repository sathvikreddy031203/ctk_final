// utils/razorpay.js
export const payWithRazorpay = async (rupees = 2) => {
  try {
    const orderRes = await fetch('http://localhost:8080/api/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amountInRupees: rupees })
    })
    const order = await orderRes.json()
    if (!order?.id) throw new Error('Order creation failed')

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency || 'INR',
      name: 'My Demo Store',
      description: `₹${rupees} demo payment`,
      order_id: order.id,
      prefill: {
        name: 'Test User',
        email: 'test@example.com',
        contact: '9999999999'
      },
      handler: async (response) => {
        const verifyRes = await fetch('http://localhost:8080/api/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(response)
        })
        const verify = await verifyRes.json()
        if (verify.ok) {
          alert('Payment successful! ' + response.razorpay_payment_id)
        } else {
          alert('Payment verification failed')
        }
      }
    }

    const rzp = new window.Razorpay(options)
    rzp.on('payment.failed', (res) => {
      alert(res?.error?.description || 'Payment failed')
    })
    rzp.open()
  } catch (err) {
    console.error(err)
    alert(err.message || 'Something went wrong')
  }
}

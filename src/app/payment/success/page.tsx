export default function PaymentSuccess() {
  return (
    <div className='min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white'>
      <div className='bg-white shadow-lg rounded-lg p-8 max-w-md w-full text-center'>
        <h1 className='text-3xl font-bold text-green-600 mb-4'>
          Payment Successful
        </h1>
        <p className='text-lg mb-6'>
          Thank you for your subscription! Your payment has been processed
          successfully.
        </p>
        <a
          href='/dashboard'
          className='inline-block px-6 py-2 bg-primary text-white rounded hover:bg-primary/90 transition'
        >
          Go to Dashboard
        </a>
      </div>
    </div>
  );
}

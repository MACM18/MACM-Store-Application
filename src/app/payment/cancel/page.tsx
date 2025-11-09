export default function PaymentCancel() {
  return (
    <div className='min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white'>
      <div className='bg-white shadow-lg rounded-lg p-8 max-w-md w-full text-center'>
        <h1 className='text-3xl font-bold text-red-600 mb-4'>
          Payment Cancelled
        </h1>
        <p className='text-lg mb-6'>
          Your payment was cancelled. You can try again or contact support if
          you need help.
        </p>
        <a
          href='/payment'
          className='inline-block px-6 py-2 bg-primary text-white rounded hover:bg-primary/90 transition'
        >
          Try Again
        </a>
      </div>
    </div>
  );
}

import { VITE_LOGIN_REQUEST } from '@/config';
import { useMemo } from 'react';

export default function Unauthorized() {
  // Detect environment based on current domain
  const loginUrl = useMemo(() => {
    return VITE_LOGIN_REQUEST;
  }, []);

  const goToLogin = () => {
    window.location.href = loginUrl;
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <h1 className="text-2xl font-bold text-gray-800 mb-2 mt-2">
        {' '}
        Unauthorized Access{' '}
      </h1>{' '}
      <p className="text-gray-600 mb-6">
        {' '}
        Please log in to Aloha to continue.{' '}
      </p>
      <button
        onClick={goToLogin}
        className="px-6 py-3 bg-[#E0CE94] hover:bg-[#E0CE94] text-white font-semibold rounded-lg transition"
      >
        {' '}
        Go to Aloha Login{' '}
      </button>
    </div>
  );
}

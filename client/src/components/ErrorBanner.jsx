import React from 'react';

const ErrorBanner = ({ message, errors }) => {
  if (!message && (!errors || errors.length === 0)) return null;

  return (
    <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-md">
      <div className="flex">
        <div className="ml-3">
          <p className="text-sm text-red-700 font-medium">{message || 'Please correct the errors below.'}</p>
          {errors && errors.length > 0 && (
            <ul className="mt-2 text-sm text-red-600 list-disc list-inside">
              {errors.map((err, idx) => (
                <li key={idx}>{err.message}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorBanner;

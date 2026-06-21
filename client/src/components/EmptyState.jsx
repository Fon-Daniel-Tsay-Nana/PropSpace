import React from 'react';

const EmptyState = ({ message = "No items found." }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-xl border border-dashed border-slate-300 text-center shadow-sm">
      <div className="bg-slate-50 p-4 rounded-full mb-4">
        <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
        </svg>
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-1">Nothing to show</h3>
      <p className="text-slate-500 max-w-sm">{message}</p>
    </div>
  );
};

export default EmptyState;

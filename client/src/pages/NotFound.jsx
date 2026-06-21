import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 py-12 relative overflow-hidden">
      
      {/* Decorative background element */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[300px] font-black text-slate-100 opacity-50 select-none pointer-events-none z-0">
        404
      </div>

      <div className="relative z-10 text-center">
        <div className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-bold tracking-wider uppercase mb-6 inline-block shadow-sm">
          Error 404
        </div>
        
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">
          Looks like you're lost.
        </h1>
        
        <p className="text-slate-500 text-lg mb-10 max-w-md mx-auto">
          We can't seem to find the page you're looking for. It might have been removed, renamed, or didn't exist in the first place.
        </p>
        
        <Link
          to="/"
          className="inline-flex justify-center items-center px-8 py-3 border border-transparent rounded-xl shadow-sm shadow-indigo-200 text-base font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95"
        >
          <svg className="w-5 h-5 mr-2 -ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
          Back to Feed
        </Link>
      </div>
    </div>
  );
};

export default NotFound;

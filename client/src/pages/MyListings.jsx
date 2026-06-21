import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { propertyApi } from '../api/propertyApi';
import PropertyCard from '../components/PropertyCard';
import EmptyState from '../components/EmptyState';

const MyListings = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchMyProperties = async () => {
      setLoading(true);
      setError('');
      
      try {
        const response = await propertyApi.getMine();
        if (isMounted) {
          setProperties(response.data.properties);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Failed to load your listings.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchMyProperties();

    return () => { isMounted = false; };
  }, [retryCount]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"? This cannot be undone.`)) {
      return;
    }

    try {
      await propertyApi.remove(id);
      // Optimistically remove from state without forcing a network refetch
      setProperties(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete property. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Area */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">My Listings</h1>
            <p className="text-slate-500 mt-2">Manage the properties you've posted on PropSpace.</p>
          </div>
          <Link 
            to="/properties/new" 
            className="inline-flex justify-center items-center px-5 py-2.5 border border-transparent rounded-lg shadow-sm shadow-indigo-200 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all active:scale-95 whitespace-nowrap"
          >
            <svg className="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            Add New Property
          </Link>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-md flex justify-between items-center shadow-sm">
            <p className="text-red-700 font-medium">{error}</p>
            <button 
              onClick={() => setRetryCount(c => c + 1)}
              className="px-4 py-1.5 bg-red-100 hover:bg-red-200 text-red-800 rounded-md transition-colors text-sm font-bold"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State (Skeleton Grid) */}
        {loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-pulse flex flex-col h-[420px]">
                <div className="bg-slate-200 h-48 w-full flex-shrink-0"></div>
                <div className="p-5 flex flex-col flex-grow">
                  <div className="h-6 bg-slate-200 rounded w-3/4 mb-4"></div>
                  <div className="h-4 bg-slate-200 rounded w-full mb-2"></div>
                  <div className="h-4 bg-slate-200 rounded w-5/6 mb-auto"></div>
                  <div className="h-10 bg-slate-200 rounded w-full mt-4"></div>
                  <div className="h-10 bg-slate-200 rounded w-full mt-4"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && properties.length === 0 && (
          <div className="mt-8">
            <EmptyState message="You haven't listed any properties yet. Click 'Add New Property' to get started!" />
          </div>
        )}

        {/* Data Grid */}
        {!loading && !error && properties.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {properties.map(property => (
              <PropertyCard 
                key={property.id} 
                property={property} 
                actions={
                  <div className="flex gap-3">
                    <Link 
                      to={`/properties/${property.id}/edit`}
                      className="flex-1 text-center px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold rounded-lg transition-colors border border-slate-200"
                    >
                      Edit
                    </Link>
                    <button 
                      onClick={() => handleDelete(property.id, property.title)}
                      className="flex-1 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-bold rounded-lg transition-colors border border-red-100 hover:border-red-200"
                    >
                      Delete
                    </button>
                  </div>
                }
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default MyListings;

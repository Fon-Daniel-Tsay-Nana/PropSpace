import React, { useState, useEffect, useCallback } from 'react';
import { propertyApi } from '../api/propertyApi';
import PropertyCard from '../components/PropertyCard';
import FilterSidebar from '../components/FilterSidebar';
import EmptyState from '../components/EmptyState';

const Feed = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Pagination and filtering state
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchProperties = async () => {
      setLoading(true);
      setError('');
      
      try {
        // Cleanup empty filter strings before sending to API
        const cleanFilters = Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v !== '')
        );
        
        const response = await propertyApi.getAll({ ...cleanFilters, page, limit: 9 });
        
        if (isMounted) {
          setProperties(response.data.properties);
          setTotalPages(response.data.pages);
          setPage(response.data.page);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Failed to load properties. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProperties();

    return () => { isMounted = false; };
  }, [filters, page, retryCount]);

  const handleFilterApply = (newFilters) => {
    setFilters(newFilters);
    setPage(1); // Reset to first page when applying new filters
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar */}
          <div className="w-full md:w-64 lg:w-72 flex-shrink-0">
            <FilterSidebar onFilterApply={handleFilterApply} />
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Discover Properties</h1>
              <p className="text-slate-500 mt-2">Find your perfect home from our curated selection.</p>
            </div>

            {/* Error State: Show a banner with a retry button instead of breaking layout */}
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

            {/* Loading State: Display a skeleton grid */}
            {loading && !error && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-pulse flex flex-col h-[400px]">
                    <div className="bg-slate-200 h-48 w-full flex-shrink-0"></div>
                    <div className="p-5 flex flex-col flex-grow">
                      <div className="h-6 bg-slate-200 rounded w-3/4 mb-4"></div>
                      <div className="h-4 bg-slate-200 rounded w-full mb-2"></div>
                      <div className="h-4 bg-slate-200 rounded w-5/6 mb-auto"></div>
                      <div className="h-10 bg-slate-200 rounded w-full mt-4"></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty State: Zero results */}
            {!loading && !error && properties.length === 0 && (
              <EmptyState message="No properties match your current filters. Try adjusting your search criteria." />
            )}

            {/* Data Grid: Results found */}
            {!loading && !error && properties.length > 0 && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {properties.map(property => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="mt-12 flex justify-center items-center gap-4">
                    <button 
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700 hover:bg-slate-50 hover:text-indigo-600 disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-slate-700 disabled:cursor-not-allowed font-semibold shadow-sm transition-all"
                    >
                      Previous
                    </button>
                    <span className="text-slate-600 font-medium">Page {page} of {totalPages}</span>
                    <button 
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700 hover:bg-slate-50 hover:text-indigo-600 disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-slate-700 disabled:cursor-not-allowed font-semibold shadow-sm transition-all"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default Feed;

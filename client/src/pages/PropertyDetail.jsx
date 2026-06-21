import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { propertyApi } from '../api/propertyApi';
import EmptyState from '../components/EmptyState';

const PropertyDetail = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchProperty = async () => {
      setLoading(true);
      setError('');
      setNotFound(false);

      try {
        const response = await propertyApi.getById(id);
        if (isMounted) {
          setProperty(response.data.property);
        }
      } catch (err) {
        if (isMounted) {
          if (err.response && err.response.status === 404) {
            setNotFound(true);
          } else {
            setError(err.response?.data?.message || 'Failed to load property details.');
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProperty();

    return () => { isMounted = false; };
  }, [id, retryCount]);

  // ─── Loading State (Skeleton) ──────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-pulse">
          <div className="h-64 sm:h-96 bg-slate-200 w-full"></div>
          <div className="p-6 sm:p-10">
            <div className="h-8 bg-slate-200 rounded w-2/3 mb-6"></div>
            <div className="h-6 bg-slate-200 rounded w-1/4 mb-10"></div>
            <div className="h-4 bg-slate-200 rounded w-full mb-3"></div>
            <div className="h-4 bg-slate-200 rounded w-full mb-3"></div>
            <div className="h-4 bg-slate-200 rounded w-3/4"></div>
          </div>
        </div>
      </div>
    );
  }

  // ─── Not Found (404) State ────────────────────────────────────────────────
  if (notFound) {
    return (
      <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Link to="/" className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center mb-6 transition-colors">
            &larr; Back to feed
          </Link>
          <EmptyState message="The property you're looking for does not exist or has been removed." />
        </div>
      </div>
    );
  }

  // ─── Error State ────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-md flex flex-col items-start shadow-sm">
            <h3 className="text-lg font-bold text-red-800 mb-2">Error Loading Property</h3>
            <p className="text-red-700 mb-5">{error}</p>
            <button 
              onClick={() => setRetryCount(c => c + 1)}
              className="px-5 py-2 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg transition-colors text-sm font-bold shadow-sm"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Fallback safety
  if (!property) return null;

  // ─── Success Render ─────────────────────────────────────────────────────────
  const mainImage = property.imageUrls?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80';

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        <Link to="/" className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center mb-6 transition-colors w-max">
          &larr; Back to feed
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Header Image */}
          <div className="relative h-64 sm:h-96 w-full">
            <img src={mainImage} alt={property.title} className="w-full h-full object-cover" />
            {property.propertyType && (
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full text-sm font-bold text-slate-800 shadow-md">
                {property.propertyType}
              </div>
            )}
          </div>

          <div className="p-6 sm:p-10">
            {/* Title & Price Row */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-6">
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900 mb-2">{property.title}</h1>
                <div className="flex items-center text-slate-500 font-medium">
                  <svg className="w-5 h-5 mr-1.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                  {property.location?.city || 'Unknown'}, {property.location?.country || 'Unknown'}
                </div>
              </div>
              <div className="text-3xl font-extrabold text-emerald-600 bg-emerald-50 px-5 py-2.5 rounded-xl border border-emerald-100 whitespace-nowrap shadow-sm">
                ${property.price.toLocaleString()}
              </div>
            </div>

            <hr className="border-slate-100 my-8" />

            {/* Description */}
            <div className="mb-10">
              <h3 className="text-xl font-bold text-slate-900 mb-4">About this property</h3>
              <div className="prose prose-slate max-w-none">
                <p className="text-slate-600 leading-relaxed whitespace-pre-wrap text-lg">
                  {property.description || 'No detailed description available.'}
                </p>
              </div>
            </div>

            {/* Additional Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-xl border border-slate-100">
              <div>
                <p className="text-sm font-semibold text-slate-500 mb-2">Listed By</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xl overflow-hidden border border-indigo-200 shadow-sm">
                    {property.owner?.avatarUrl ? (
                      <img src={property.owner.avatarUrl} alt={property.owner.username} className="w-full h-full object-cover" />
                    ) : (
                      property.owner?.username?.[0]?.toUpperCase() || '?'
                    )}
                  </div>
                  <span className="font-semibold text-slate-900 text-lg">{property.owner?.username || 'Unknown User'}</span>
                </div>
              </div>
              
              <div className="flex flex-col justify-center">
                <p className="text-sm font-semibold text-slate-500 mb-1">Listed On</p>
                <p className="font-medium text-slate-900 text-lg">
                  {property.createdAt ? new Date(property.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  }) : 'Unknown Date'}
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetail;

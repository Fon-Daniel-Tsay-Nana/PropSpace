import React from 'react';
import { Link } from 'react-router-dom';

const PropertyCard = ({ property, actions }) => {
  // Use the first image or a clean placeholder
  const imageUrl = property.imageUrls?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full group">
      <div className="relative overflow-hidden h-48">
        <img 
          src={imageUrl} 
          alt={property.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
        />
        {property.propertyType && (
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-slate-800 shadow-sm">
            {property.propertyType}
          </div>
        )}
      </div>
      
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2 gap-2">
          <h3 className="text-lg font-bold text-slate-900 line-clamp-1" title={property.title}>
            {property.title}
          </h3>
          <span className="bg-emerald-100 text-emerald-800 text-sm px-2.5 py-1 rounded-md font-bold whitespace-nowrap">
            ${property.price.toLocaleString()}
          </span>
        </div>
        
        <p className="text-slate-500 text-sm mb-4 line-clamp-2 flex-grow">
          {property.description || 'No description provided.'}
        </p>
        
        <div className="flex items-center text-sm text-slate-500 mb-5">
          <svg className="w-4 h-4 mr-1.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
          <span className="truncate">{property.location?.city || 'Unknown City'}, {property.location?.country || 'Unknown'}</span>
        </div>
        
        <Link 
          to={`/properties/${property.id}`} 
          className="block w-full text-center bg-slate-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-semibold py-2.5 rounded-lg transition-colors border border-indigo-100 hover:border-indigo-600"
        >
          View Details
        </Link>
        
        {actions && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyCard;

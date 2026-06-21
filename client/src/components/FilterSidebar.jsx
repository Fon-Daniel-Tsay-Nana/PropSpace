import React, { useState } from 'react';

const FilterSidebar = ({ onFilterApply }) => {
  const [filters, setFilters] = useState({
    city: '',
    minPrice: '',
    maxPrice: '',
    type: ''
  });

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onFilterApply(filters);
  };

  const handleClear = () => {
    const empty = { city: '', minPrice: '', maxPrice: '', type: '' };
    setFilters(empty);
    onFilterApply(empty);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 sticky top-6">
      <h3 className="text-lg font-bold text-slate-900 mb-5 flex items-center">
        <svg className="w-5 h-5 mr-2 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"></path></svg>
        Filters
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">City</label>
          <input 
            type="text" 
            name="city" 
            value={filters.city} 
            onChange={handleChange} 
            placeholder="e.g. London"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Min Price</label>
            <input 
              type="number" 
              name="minPrice" 
              value={filters.minPrice} 
              onChange={handleChange} 
              placeholder="0"
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Max Price</label>
            <input 
              type="number" 
              name="maxPrice" 
              value={filters.maxPrice} 
              onChange={handleChange} 
              placeholder="Any"
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Property Type</label>
          <select 
            name="type" 
            value={filters.type} 
            onChange={handleChange}
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all appearance-none"
          >
            <option value="">All Types</option>
            <option value="Apartment">Apartment</option>
            <option value="House">House</option>
            <option value="Studio">Studio</option>
          </select>
        </div>

        <div className="pt-4 flex gap-3 border-t border-slate-100">
          <button type="button" onClick={handleClear} className="px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium py-2.5 rounded-lg transition-colors">
            Clear
          </button>
          <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-200 font-medium py-2.5 rounded-lg transition-all active:scale-95">
            Apply
          </button>
        </div>
      </form>
    </div>
  );
};

export default FilterSidebar;

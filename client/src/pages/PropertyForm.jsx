import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { propertyApi } from '../api/propertyApi';
import InputField from '../components/InputField';
import ErrorBanner from '../components/ErrorBanner';

const PropertyForm = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    city: '',
    country: '',
    propertyType: '',
    imageUrls: [''] // Start with one empty slot
  });

  const [formErrors, setFormErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [apiValidationErrors, setApiValidationErrors] = useState([]);
  
  const [submitting, setSubmitting] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(isEditMode);

  // Fetch initial data if editing
  useEffect(() => {
    if (!isEditMode) return;
    
    let isMounted = true;
    const fetchProperty = async () => {
      try {
        const response = await propertyApi.getById(id);
        if (isMounted) {
          const prop = response.data.property;
          setFormData({
            title: prop.title || '',
            description: prop.description || '',
            price: prop.price !== undefined && prop.price !== null ? String(prop.price) : '',
            city: prop.location?.city || '',
            country: prop.location?.country || '',
            propertyType: prop.propertyType || '',
            imageUrls: prop.imageUrls?.length > 0 ? prop.imageUrls : ['']
          });
        }
      } catch (err) {
        if (isMounted) {
          setApiError(err.response?.data?.message || 'Failed to load property for editing.');
        }
      } finally {
        if (isMounted) {
          setLoadingInitial(false);
        }
      }
    };
    
    fetchProperty();
    return () => { isMounted = false; };
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, id, value } = e.target;
    const fieldName = name || id;
    
    setFormData(prev => ({ ...prev, [fieldName]: value }));
    
    if (formErrors[fieldName]) {
      setFormErrors(prev => ({ ...prev, [fieldName]: null }));
    }
  };

  const handleImageUrlChange = (index, value) => {
    const newImageUrls = [...formData.imageUrls];
    newImageUrls[index] = value;
    setFormData(prev => ({ ...prev, imageUrls: newImageUrls }));
    
    if (formErrors.imageUrls) {
      setFormErrors(prev => ({ ...prev, imageUrls: null }));
    }
  };

  const addImageUrlField = () => {
    setFormData(prev => ({ ...prev, imageUrls: [...prev.imageUrls, ''] }));
  };

  const removeImageUrlField = (index) => {
    const newImageUrls = formData.imageUrls.filter((_, i) => i !== index);
    if (newImageUrls.length === 0) newImageUrls.push('');
    setFormData(prev => ({ ...prev, imageUrls: newImageUrls }));
  };

  const validate = () => {
    const errors = {};
    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    } else if (formData.title.length > 120) {
      errors.title = 'Title must be 120 characters or fewer';
    }

    if (formData.price === '') {
      errors.price = 'Price is required';
    } else if (isNaN(Number(formData.price)) || Number(formData.price) < 0) {
      errors.price = 'Price must be a valid positive number';
    }

    if (formData.propertyType && !['Apartment', 'House', 'Studio'].includes(formData.propertyType)) {
      errors.propertyType = 'Invalid property type selected';
    }

    const cleanUrls = formData.imageUrls.filter(url => url.trim() !== '');
    for (let url of cleanUrls) {
      try {
        new URL(url);
      } catch (e) {
        errors.imageUrls = 'One or more image URLs are invalid. Ensure they start with http:// or https://';
        break;
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setApiValidationErrors([]);
    
    if (!validate()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      const cleanUrls = formData.imageUrls.filter(url => url.trim() !== '');
      
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        price: Number(formData.price),
        propertyType: formData.propertyType || null,
        location: {
          city: formData.city.trim(),
          country: formData.country.trim()
        },
        imageUrls: cleanUrls.length > 0 ? cleanUrls : undefined
      };

      if (isEditMode) {
        await propertyApi.update(id, payload);
      } else {
        await propertyApi.create(payload);
      }
      
      navigate('/my-listings');
    } catch (err) {
      const res = err.response;
      if (res) {
        if (res.status === 403) {
          setApiError("You don't have permission to edit this property because you are not the owner.");
        } else if (res.status === 404) {
          setApiError("Property not found. It may have been deleted.");
        } else {
          setApiError(res.data?.message || 'An error occurred during save.');
          if (res.data?.errors) {
            setApiValidationErrors(res.data.errors);
          }
        }
      } else {
        setApiError('Network error. Please check your connection.');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
          <p className="text-slate-500 font-medium">Loading property details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">
              {isEditMode ? 'Edit Property' : 'List a New Property'}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {isEditMode 
                ? 'Update the details of your listing below.' 
                : 'Fill out the form below to publish a new property to the feed.'}
            </p>
          </div>
          <Link to="/my-listings" className="text-indigo-600 hover:text-indigo-800 font-medium text-sm transition-colors">
            Cancel
          </Link>
        </div>

        <div className="bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-6 sm:p-10">
            <ErrorBanner message={apiError} errors={apiValidationErrors} />

            <form onSubmit={handleSubmit} className="space-y-8" noValidate>
              
              {/* Basic Info Section */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2 mb-4">Basic Information</h3>
                
                <div className="space-y-5">
                  <InputField
                    label="Property Title *"
                    name="title"
                    type="text"
                    value={formData.title}
                    onChange={handleChange}
                    error={formErrors.title}
                    placeholder="e.g. Modern Studio in Downtown"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <InputField
                      label="Price ($) *"
                      name="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={handleChange}
                      error={formErrors.price}
                      placeholder="1500"
                    />

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Property Type
                      </label>
                      <select
                        name="propertyType"
                        value={formData.propertyType}
                        onChange={handleChange}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                          formErrors.propertyType ? 'border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
                        }`}
                      >
                        <option value="">Select a type...</option>
                        <option value="Apartment">Apartment</option>
                        <option value="House">House</option>
                        <option value="Studio">Studio</option>
                      </select>
                      {formErrors.propertyType && <p className="mt-1 text-sm text-red-600">{formErrors.propertyType}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Description
                    </label>
                    <textarea
                      name="description"
                      rows="4"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe the property's features, amenities, etc."
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none transition-colors"
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Location Section */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2 mb-4">Location</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <InputField
                    label="City"
                    name="city"
                    type="text"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. New York"
                  />
                  <InputField
                    label="Country"
                    name="country"
                    type="text"
                    value={formData.country}
                    onChange={handleChange}
                    placeholder="e.g. USA"
                  />
                </div>
              </div>

              {/* Images Section */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2 mb-4">Photos (URLs)</h3>
                <p className="text-sm text-slate-500 mb-4">Provide direct links to images hosted online (e.g., Imgur, AWS S3).</p>
                
                <div className="space-y-3">
                  {formData.imageUrls.map((url, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <input
                        type="url"
                        value={url}
                        onChange={(e) => handleImageUrlChange(index, e.target.value)}
                        placeholder="https://example.com/image.jpg"
                        className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => removeImageUrlField(index)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove image URL"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </div>
                  ))}
                  {formErrors.imageUrls && <p className="text-sm text-red-600">{formErrors.imageUrls}</p>}
                </div>
                
                <button
                  type="button"
                  onClick={addImageUrlField}
                  className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-800 flex items-center transition-colors"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                  Add another image URL
                </button>
              </div>

              {/* Submit Area */}
              <div className="pt-6 border-t border-slate-200 flex justify-end gap-4">
                <Link
                  to="/my-listings"
                  className="px-6 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold rounded-lg transition-colors"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-sm shadow-indigo-200 transition-colors"
                >
                  {submitting 
                    ? (isEditMode ? 'Saving Changes...' : 'Publishing...') 
                    : (isEditMode ? 'Save Changes' : 'Publish Listing')
                  }
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyForm;

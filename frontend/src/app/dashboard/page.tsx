'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Property, Inquiry } from '../../types';
import { LayoutDashboard, Plus, Trash2, Edit2, MessageSquare, Building, Mail, Phone, Calendar, ArrowUpRight, X, Image as ImageIcon } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<'listings' | 'inquiries'>('listings');
  const [listings, setListings] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Form Modal States
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  // Listing Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [area, setArea] = useState('');
  const [type, setType] = useState('Apartment');
  const [status, setStatus] = useState('FOR_SALE');
  const [featured, setFeatured] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  
  const [submittingForm, setSubmittingForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Authentication check
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login?redirect=/dashboard');
      } else if (user.role !== 'AGENT' && user.role !== 'ADMIN') {
        router.push('/');
      }
    }
  }, [user, authLoading, router]);

  const loadDashboardData = async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      // 1. Fetch properties owned by this agent
      // Query filters backend handles for agents
      const propertiesRes = await api.get('/properties');
      
      // Filter client-side properties belonging to this agent (or show all if admin)
      let agentListings = propertiesRes.data.data.properties;
      if (user.role !== 'ADMIN') {
        agentListings = agentListings.filter((p: Property) => p.agentId === user.id);
      }
      setListings(agentListings);

      // 2. Fetch inquiries submitted to properties
      const inquiriesRes = await api.get('/inquiries');
      setInquiries(inquiriesRes.data.data.inquiries);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user) loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleOpenAddModal = () => {
    setEditingProperty(null);
    setTitle('');
    setDescription('');
    setPrice('');
    setLocation('');
    setAddress('');
    setBedrooms('2');
    setBathrooms('2');
    setArea('1200');
    setType('Apartment');
    setStatus('FOR_SALE');
    setFeatured(false);
    setSelectedFiles(null);
    setFormError(null);
    setShowAddModal(true);
  };

  const handleOpenEditModal = (property: Property) => {
    setEditingProperty(property);
    setTitle(property.title);
    setDescription(property.description);
    setPrice(property.price.toString());
    setLocation(property.location);
    setAddress(property.address);
    setBedrooms(property.bedrooms.toString());
    setBathrooms(property.bathrooms.toString());
    setArea(property.area.toString());
    setType(property.type);
    setStatus(property.status);
    setFeatured(property.featured);
    setSelectedFiles(null);
    setFormError(null);
    setShowAddModal(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingForm(true);
    setFormError(null);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('location', location);
      formData.append('address', address);
      formData.append('bedrooms', bedrooms);
      formData.append('bathrooms', bathrooms);
      formData.append('area', area);
      formData.append('type', type);
      formData.append('status', status);
      formData.append('featured', featured.toString());

      if (selectedFiles) {
        for (let i = 0; i < selectedFiles.length; i++) {
          formData.append('images', selectedFiles[i]);
        }
      }

      let res;
      if (editingProperty) {
        // Retain original images that aren't deleted
        editingProperty.images.forEach(img => {
          formData.append('existingImages', img);
        });
        
        res = await api.put(`/properties/${editingProperty.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        res = await api.post('/properties', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      if (res.data && res.data.status === 'success') {
        setShowAddModal(false);
        loadDashboardData();
      }
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Form submission failed');
    } finally {
      setSubmittingForm(false);
    }
  };

  const handleDeleteProperty = async (propertyId: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try {
      await api.delete(`/properties/${propertyId}`);
      loadDashboardData();
    } catch (err) {
      console.error('Failed to delete property:', err);
    }
  };

  if (authLoading || loadingData) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 rounded-full mb-2" />
        <p className="text-slate-500 font-semibold">Loading agent dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-200 dark:border-slate-800 mb-8 gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white">Agent Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Welcome back, {user?.name}. Manage your assets.</p>
          </div>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-sm font-semibold transition shadow-md shadow-blue-500/10"
        >
          <Plus className="w-4 h-4" />
          <span>Add Property</span>
        </button>
      </div>

      {/* Tabs Menu */}
      <div className="flex space-x-6 border-b border-slate-200 dark:border-slate-800 mb-8">
        <button
          onClick={() => setActiveTab('listings')}
          className={`pb-4 text-sm font-bold border-b-2 transition ${
            activeTab === 'listings'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          My Listings ({listings.length})
        </button>
        <button
          onClick={() => setActiveTab('inquiries')}
          className={`pb-4 text-sm font-bold border-b-2 transition ${
            activeTab === 'inquiries'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          Incoming Inquiries ({inquiries.length})
        </button>
      </div>

      {/* Listings Tab */}
      {activeTab === 'listings' && (
        <div className="space-y-6">
          {listings.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-850">
              <Building className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No Listings Yet</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Submit your first property listing to the market.</p>
              <button
                onClick={handleOpenAddModal}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold"
              >
                Add Listing
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((property) => (
                <div key={property.id} className="group relative bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-sm">
                  <div>
                    <div className="aspect-video w-full rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden mb-4 relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={property.images && property.images.length > 0 ? `${process.env.NEXT_PUBLIC_API_HOST || 'http://localhost:5000'}${property.images[0]}` : 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=400&q=80'}
                        alt={property.title}
                        className="h-full w-full object-cover"
                      />
                      <span className={`absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-2xs font-extrabold text-white uppercase ${
                        property.status === 'FOR_SALE' ? 'bg-indigo-600' : 'bg-emerald-600'
                      }`}>
                        {property.status === 'FOR_SALE' ? 'For Sale' : 'For Rent'}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 dark:text-white line-clamp-1 mb-1">{property.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mb-3">{property.location}</p>
                    <span className="font-extrabold text-lg text-blue-600 dark:text-blue-400">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(property.price)}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 pt-5 mt-5 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => handleOpenEditModal(property)}
                      className="flex-1 flex justify-center items-center py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold transition"
                    >
                      <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProperty(property.id)}
                      className="p-2 bg-red-50 dark:bg-red-950/20 hover:bg-red-100 text-red-600 dark:text-red-400 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Inquiries Tab */}
      {activeTab === 'inquiries' && (
        <div className="space-y-6">
          {inquiries.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-850">
              <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No Inquiries</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Clients will reach out via listing submission forms.</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
              {inquiries.map((inquiry) => (
                <div key={inquiry.id} className="p-6 flex flex-col md:flex-row md:items-start justify-between gap-6 hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition">
                  <div className="space-y-3">
                    <span className="inline-flex items-center text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      <Building className="w-3.5 h-3.5 mr-1" />
                      Inquiry for: {inquiry.property?.title}
                    </span>
                    <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line font-medium italic">
                      &ldquo;{inquiry.message}&rdquo;
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center font-semibold">
                        <Mail className="w-3.5 h-3.5 mr-1" />
                        {inquiry.user.name} ({inquiry.user.email})
                      </span>
                      {inquiry.phone && (
                        <span className="flex items-center font-semibold">
                          <Phone className="w-3.5 h-3.5 mr-1" />
                          {inquiry.phone}
                        </span>
                      )}
                      <span className="flex items-center">
                        <Calendar className="w-3.5 h-3.5 mr-1" />
                        {new Date(inquiry.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex-shrink-0 flex items-center">
                    <a
                      href={`/properties/${inquiry.propertyId}`}
                      target="_blank"
                      className="flex items-center space-x-1 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      <span>View Listing</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Form Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
              {editingProperty ? 'Edit Property Listing' : 'Create New Property Listing'}
            </h2>

            {formError && (
              <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 p-4 rounded-xl flex items-center space-x-3 text-red-800 dark:text-red-300 text-sm mb-6">
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-6">
              {/* Row 1: Title */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Property Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Modern 3-Bedroom Penthouse"
                  className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                />
              </div>

              {/* Row 2: Description */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Description</label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your property in detail..."
                  className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white resize-none"
                />
              </div>

              {/* Row 3: Price, Type, Status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Price (USD)</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g. 350000"
                    className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Property Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="House">House</option>
                    <option value="Condo">Condo</option>
                    <option value="Villa">Villa</option>
                    <option value="Penthouse">Penthouse</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Market Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  >
                    <option value="FOR_SALE">For Sale</option>
                    <option value="FOR_RENT">For Rent</option>
                  </select>
                </div>
              </div>

              {/* Row 4: Bed, Bath, Sq Ft */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Bedrooms</label>
                  <input
                    type="number"
                    required
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Bathrooms</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={bathrooms}
                    onChange={(e) => setBathrooms(e.target.value)}
                    className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Area (Sq Ft)</label>
                  <input
                    type="number"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  />
                </div>
              </div>

              {/* Row 5: Location, Address */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Location (City)</label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. New York, NY"
                    className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Street Address</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. 123 Luxury Ave, Suite 40"
                    className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  />
                </div>
              </div>

              {/* Featured Checkbox */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="featured"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-slate-350 rounded"
                />
                <label htmlFor="featured" className="ml-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Feature this listing on the home page hero slider/catalog
                </label>
              </div>

              {/* File Uploads */}
              <div className="p-4 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/20 transition relative">
                <input
                  type="file"
                  multiple
                  ref={fileInputRef}
                  onChange={(e) => setSelectedFiles(e.target.files)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <ImageIcon className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <span className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {selectedFiles && selectedFiles.length > 0
                    ? `${selectedFiles.length} files selected`
                    : 'Click to select property images (jpeg, png, webp)'}
                </span>
                <span className="text-2xs text-slate-400 mt-1 block">Maximum 10 files allowed. Up to 5MB each.</span>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end space-x-4 border-t border-slate-100 dark:border-slate-800 pt-6 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingForm}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-750 text-white rounded-xl text-sm font-semibold transition"
                >
                  {submittingForm ? 'Saving...' : editingProperty ? 'Save Changes' : 'Create Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

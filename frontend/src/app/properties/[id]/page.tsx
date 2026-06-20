'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../utils/api';
import { Property } from '../../../types';
import PropertyCard from '../../../components/PropertyCard';
import { Bed, Bath, Maximize, MapPin, Phone, MessageSquare, Send, CheckCircle, AlertCircle, Building2 } from 'lucide-react';

export default function PropertyDetailsPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { user } = useAuth();

  const [property, setProperty] = useState<Property | null>(null);
  const [similar, setSimilar] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');

  // Inquiry Form State
  const [message, setMessage] = useState('Hi, I am interested in this property and would like to learn more details.');
  const [phone, setPhone] = useState('');
  const [submittingInquiry, setSubmittingInquiry] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(false);
  const [inquiryError, setInquiryError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPropertyDetails = async () => {
      setLoading(true);
      try {
        const [propRes, simRes] = await Promise.all([
          api.get(`/properties/${id}`),
          api.get(`/properties/${id}/similar`),
        ]);

        if (propRes.data && propRes.data.status === 'success') {
          const propData = propRes.data.data.property;
          setProperty(propData);
          if (propData.images && propData.images.length > 0) {
            setActiveImage(propData.images[0]);
          }
        }
        if (simRes.data && simRes.data.status === 'success') {
          setSimilar(simRes.data.data.properties);
        }
      } catch (err) {
        console.error('Failed to load property details:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchPropertyDetails();
  }, [id]);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push(`/login?redirect=/properties/${id}`);
      return;
    }

    setSubmittingInquiry(true);
    setInquiryError(null);
    setInquirySuccess(false);

    try {
      const res = await api.post('/inquiries', {
        propertyId: id,
        message,
        phone: phone || undefined,
      });

      if (res.data && res.data.status === 'success') {
        setInquirySuccess(true);
        setMessage('Hi, I am interested in this property and would like to learn more details.');
        setPhone('');
      }
    } catch (err: any) {
      setInquiryError(err.response?.data?.message || 'Failed to submit inquiry.');
    } finally {
      setSubmittingInquiry(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/4 mb-4" />
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="col-span-2 space-y-4">
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-5/6" />
          </div>
          <div className="bg-slate-200 dark:bg-slate-800 rounded-2xl h-64" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="text-center py-20">
        <Building2 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
        <p className="text-slate-500 font-medium">Property not found.</p>
        <button onClick={() => router.push('/properties')} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg">
          Back to Catalog
        </button>
      </div>
    );
  }

  const API_HOST = process.env.NEXT_PUBLIC_API_HOST || 'http://localhost:5000';
  const getFullImageUrl = (pathStr: string) => {
    if (!pathStr) return '';
    return pathStr.startsWith('/uploads') ? `${API_HOST}${pathStr}` : pathStr;
  };

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(property.price);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-start justify-between mb-8 gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${
              property.status === 'FOR_SALE' ? 'bg-indigo-600' : 'bg-emerald-600'
            }`}>
              {property.status === 'FOR_SALE' ? 'For Sale' : 'For Rent'}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold text-slate-800 bg-slate-100 dark:bg-slate-850 dark:text-slate-200">
              {property.type}
            </span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900 dark:text-white">
            {property.title}
          </h1>
          <div className="flex items-center text-slate-500 dark:text-slate-400 mt-2">
            <MapPin className="w-4 h-4 mr-1 text-slate-400" />
            <span>{property.address}, {property.location}</span>
          </div>
        </div>

        <div className="text-left md:text-right">
          <span className="text-3xl md:text-4xl font-black text-blue-600 dark:text-blue-400 block">
            {formattedPrice}
            {property.status === 'FOR_RENT' && <span className="text-sm font-medium text-slate-500">/mo</span>}
          </span>
          <span className="text-sm text-slate-400 dark:text-slate-500 mt-1 block">
            {(property.price / property.area).toFixed(0)} / sq ft
          </span>
        </div>
      </div>

      {/* Grid Image Gallery */}
      <div className="space-y-4 mb-10">
        <div className="relative aspect-[21/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 rounded-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getFullImageUrl(activeImage) || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80'}
            alt={property.title}
            className="h-full w-full object-cover transition-transform duration-500"
          />
        </div>
        {property.images && property.images.length > 1 && (
          <div className="flex space-x-4 overflow-x-auto pb-2">
            {property.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImage(img)}
                className={`relative aspect-video w-32 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 border-2 transition ${
                  activeImage === img ? 'border-blue-600' : 'border-transparent opacity-70'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={getFullImageUrl(img)} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Details and Inquiry Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Specs and Description */}
        <div className="lg:col-span-2 space-y-8 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white pb-4 border-b border-slate-100 dark:border-slate-800">
            Property Specifications
          </h2>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl">
              <Bed className="w-6 h-6 text-slate-400 mx-auto mb-2" />
              <span className="block font-black text-lg text-slate-900 dark:text-white">{property.bedrooms}</span>
              <span className="text-xs text-slate-500">Bedrooms</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl">
              <Bath className="w-6 h-6 text-slate-400 mx-auto mb-2" />
              <span className="block font-black text-lg text-slate-900 dark:text-white">{property.bathrooms}</span>
              <span className="text-xs text-slate-500">Bathrooms</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl">
              <Maximize className="w-6 h-6 text-slate-400 mx-auto mb-2" />
              <span className="block font-black text-lg text-slate-900 dark:text-white">{property.area}</span>
              <span className="text-xs text-slate-500">Sq Ft Area</span>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Overview</h3>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {property.description}
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Listing Agent</h3>
            <div className="flex items-center space-x-4 p-4 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-900/50">
              <div className="h-12 w-12 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400 text-lg">
                {property.agent.name.charAt(0)}
              </div>
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">{property.agent.name}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{property.agent.email}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Inquiry Card */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-lg sticky top-24">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Request Information</h3>
          
          {inquirySuccess ? (
            <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 p-5 rounded-xl text-center space-y-3">
              <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
              <h4 className="font-bold text-emerald-800 dark:text-emerald-350">Inquiry Submitted!</h4>
              <p className="text-sm text-emerald-700 dark:text-emerald-400">
                The agent has been notified and will contact you shortly.
              </p>
              <button
                onClick={() => setInquirySuccess(false)}
                className="mt-2 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Submit another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleInquirySubmit} className="space-y-4">
              {inquiryError && (
                <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 p-3 rounded-lg flex items-center space-x-2 text-red-800 dark:text-red-300 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{inquiryError}</span>
                </div>
              )}

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Message</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full mt-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Phone (Optional)</label>
                <div className="mt-1 relative rounded-md">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (123) 456-7890"
                    className="block w-full pl-10 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingInquiry}
                className="w-full flex justify-center items-center py-3 bg-blue-600 hover:bg-blue-750 text-white rounded-lg text-sm font-semibold transition"
              >
                {submittingInquiry ? (
                  'Submitting...'
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    {user ? 'Send Inquiry' : 'Login to Send Inquiry'}
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Similar Listings Section */}
      {similar.length > 0 && (
        <section className="mt-20 border-t border-slate-200 dark:border-slate-800 pt-16">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Similar Properties</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8">Other properties with similar type and price point</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {similar.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

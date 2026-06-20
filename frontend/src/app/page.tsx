'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '../utils/api';
import { Property } from '../types';
import PropertyCard from '../components/PropertyCard';
import { Search, MapPin, Building2, DollarSign, ArrowRight } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Search form state
  const [searchVal, setSearchVal] = useState('');
  const [locationVal, setLocationVal] = useState('');
  const [typeVal, setTypeVal] = useState('');

  useEffect(() => {
    const fetchRecentProperties = async () => {
      try {
        // Fetch up to 3 listings
        const res = await api.get('/properties?limit=3');
        if (res.data && res.data.status === 'success') {
          setProperties(res.data.data.properties);
        }
      } catch (err) {
        console.error('Failed to fetch recent properties:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecentProperties();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const queryParams = new URLSearchParams();
    if (searchVal) queryParams.set('search', searchVal);
    if (locationVal) queryParams.set('location', locationVal);
    if (typeVal) queryParams.set('type', typeVal);
    router.push(`/properties?${queryParams.toString()}`);
  };

  return (
    <div className="w-full flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white py-24 md:py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center relative z-10">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight max-w-4xl leading-tight">
            Find the Perfect Space to Call{' '}
            <span className="bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent">
              Home
            </span>
          </h1>
          <p className="mt-6 text-lg md:text-xl text-slate-300 max-w-2xl">
            LuxeHomes helps you browse premium, luxury real-estate listings across cities. Clean, modern, and verified by agents.
          </p>

          {/* Search Panel */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-12 w-full max-w-4xl p-4 bg-white/10 dark:bg-black/25 backdrop-blur-md border border-white/20 rounded-2xl md:rounded-full grid grid-cols-1 md:grid-cols-4 gap-4 shadow-2xl items-center"
          >
            {/* Keyword Search */}
            <div className="flex items-center px-4 py-2 border-b md:border-b-0 md:border-r border-white/10">
              <Search className="w-5 h-5 text-blue-400 mr-3 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search keywords..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="bg-transparent border-none text-white placeholder-slate-400 text-sm focus:outline-none w-full"
              />
            </div>

            {/* Location Search */}
            <div className="flex items-center px-4 py-2 border-b md:border-b-0 md:border-r border-white/10">
              <MapPin className="w-5 h-5 text-teal-400 mr-3 flex-shrink-0" />
              <input
                type="text"
                placeholder="City or location..."
                value={locationVal}
                onChange={(e) => setLocationVal(e.target.value)}
                className="bg-transparent border-none text-white placeholder-slate-400 text-sm focus:outline-none w-full"
              />
            </div>

            {/* Type Search */}
            <div className="flex items-center px-4 py-2">
              <Building2 className="w-5 h-5 text-indigo-400 mr-3 flex-shrink-0" />
              <select
                value={typeVal}
                onChange={(e) => setTypeVal(e.target.value)}
                className="bg-transparent border-none text-white placeholder-slate-400 text-sm focus:outline-none w-full appearance-none [&>option]:text-black"
              >
                <option value="">All Types</option>
                <option value="Apartment">Apartment</option>
                <option value="House">House</option>
                <option value="Condo">Condo</option>
                <option value="Villa">Villa</option>
                <option value="Penthouse">Penthouse</option>
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-full shadow-lg shadow-blue-500/25 transition duration-300"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900/20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                Featured Properties
              </h2>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                Explore hand-picked listings with exceptional views, specs, and prices.
              </p>
            </div>
            <Link
              href="/properties"
              className="mt-4 md:mt-0 flex items-center text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              View All Properties <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="animate-pulse flex flex-col bg-white dark:bg-slate-900 rounded-2xl overflow-hidden h-96 border border-slate-200 dark:border-slate-800">
                  <div className="bg-slate-200 dark:bg-slate-800 h-48 w-full" />
                  <div className="p-5 flex-1 space-y-4">
                    <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : properties.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
              <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 dark:text-slate-400 font-medium">
                No properties found. Add a listing to get started!
              </p>
              <Link
                href="/dashboard"
                className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
              >
                Go to Dashboard
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

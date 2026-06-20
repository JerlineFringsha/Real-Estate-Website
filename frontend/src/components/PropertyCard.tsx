import React from 'react';
import Link from 'next/link';
import { Property } from '../types';
import { Bed, Bath, Maximize, MapPin } from 'lucide-react';

interface PropertyCardProps {
  property: Property;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const {
    id,
    title,
    price,
    location,
    bedrooms,
    bathrooms,
    area,
    type,
    status,
    images,
  } = property;

  const API_HOST = process.env.NEXT_PUBLIC_API_HOST || 'http://localhost:5000';
  const coverImage = images && images.length > 0
    ? images[0].startsWith('/uploads') ? `${API_HOST}${images[0]}` : images[0]
    : 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'; // fallback luxury house

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(price);

  return (
    <Link
      href={`/properties/${id}`}
      className="group flex flex-col bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      {/* Property Image Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        {/* Badges */}
        <div className="absolute top-4 left-4 z-10 flex space-x-2">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold text-white shadow-md ${
            status === 'FOR_SALE' ? 'bg-indigo-600' : 'bg-emerald-600'
          }`}>
            {status === 'FOR_SALE' ? 'For Sale' : 'For Rent'}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold text-slate-900 bg-white/95 backdrop-blur shadow-md">
            {type}
          </span>
        </div>
        
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={coverImage}
          alt={title}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      </div>

      {/* Details Area */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-baseline mb-2">
            <span className="text-xl font-extrabold text-blue-600 dark:text-blue-400">
              {formattedPrice}
              {status === 'FOR_RENT' && <span className="text-xs font-medium text-slate-500">/mo</span>}
            </span>
          </div>

          <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1 mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {title}
          </h3>

          <div className="flex items-center text-slate-500 dark:text-slate-400 text-xs mb-4">
            <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400 flex-shrink-0" />
            <span className="line-clamp-1">{location}</span>
          </div>
        </div>

        {/* Property Features */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs">
          <div className="flex items-center space-x-1">
            <Bed className="w-4 h-4 text-slate-400" />
            <span className="font-semibold">{bedrooms}</span>
            <span className="text-slate-400">Beds</span>
          </div>
          <div className="flex items-center space-x-1">
            <Bath className="w-4 h-4 text-slate-400" />
            <span className="font-semibold">{bathrooms}</span>
            <span className="text-slate-400">Baths</span>
          </div>
          <div className="flex items-center space-x-1">
            <Maximize className="w-4 h-4 text-slate-400" />
            <span className="font-semibold">{area}</span>
            <span className="text-slate-400">sq ft</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;

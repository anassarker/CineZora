import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Calendar, Play, Download, Eye } from 'lucide-react';
import type { Movie } from '../../lib/supabase';
import { Badge } from '../ui/Badge';

interface MovieCardProps {
  movie: Movie;
  size?: 'sm' | 'md' | 'lg';
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, size = 'md' }) => {
  if (size === 'sm') {
    return (
      <Link to={`/movie/${movie.slug}`} className="flex gap-3 group">
        <div className="relative flex-shrink-0 w-16 h-24 rounded-lg overflow-hidden">
          <img
            src={movie.poster}
            alt={movie.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </div>
        <div className="flex-1 min-w-0 py-1">
          <h4 className="text-sm font-medium text-white group-hover:text-red-400 transition-colors line-clamp-2">{movie.title}</h4>
          <div className="flex items-center gap-2 mt-1">
            <Star size={11} className="text-yellow-400 fill-yellow-400" />
            <span className="text-xs text-gray-400">{movie.rating}</span>
            <span className="text-gray-600">•</span>
            <span className="text-xs text-gray-400">{movie.year}</span>
          </div>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {(movie.genre ?? []).slice(0, 2).map(g => (
              <span key={g} className="text-xs text-gray-500 bg-gray-800 px-1.5 py-0.5 rounded">{g}</span>
            ))}
          </div>
        </div>
      </Link>
    );
  }

  if (size === 'lg') {
    return (
      <Link to={`/movie/${movie.slug}`} className="group block">
        <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-gray-800">
          <img
            src={movie.poster}
            alt={movie.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute top-3 left-3">
            <Badge className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
              <Star size={10} className="fill-yellow-400 mr-1" />
              {movie.rating}
            </Badge>
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300 opacity-0 group-hover:opacity-100">
            <div className="flex gap-2">
              <div className="flex-1 flex items-center justify-center gap-1.5 bg-red-600/90 backdrop-blur-sm text-white text-xs font-medium py-2 px-3 rounded-lg">
                <Play size={12} fill="white" />
                Trailer
              </div>
              <div className="flex-1 flex items-center justify-center gap-1.5 bg-gray-900/90 backdrop-blur-sm text-white text-xs font-medium py-2 px-3 rounded-lg">
                <Download size={12} />
                Download
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3">
          <h3 className="font-semibold text-white group-hover:text-red-400 transition-colors line-clamp-1">{movie.title}</h3>
          <div className="flex items-center gap-2 mt-1">
            <Calendar size={12} className="text-gray-500" />
            <span className="text-xs text-gray-500">{movie.year}</span>
            <span className="text-gray-700">•</span>
            <span className="text-xs text-gray-500">{(movie.genre ?? [])[0] ?? ''}</span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/movie/${movie.slug}`} className="group block bg-gray-900 rounded-xl overflow-hidden border border-gray-800 hover:border-gray-700 transition-all duration-300 hover:shadow-xl hover:shadow-black/30">
      <div className="relative aspect-[16/9] overflow-hidden">
        <img
          src={movie.poster}
          alt={movie.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute top-3 right-3">
          <Badge className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
            <Star size={10} className="fill-yellow-400 mr-1" />
            {movie.rating}
          </Badge>
        </div>
        <div className="absolute top-3 left-3">
          {movie.category && (
            <Badge color={movie.category.color}>{movie.category.name}</Badge>
          )}
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="flex items-center gap-1 text-xs text-white bg-red-600/80 backdrop-blur-sm px-2.5 py-1 rounded-lg">
            <Play size={11} fill="white" /> Trailer
          </span>
          <span className="flex items-center gap-1 text-xs text-white bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-lg">
            <Download size={11} /> Download
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-white group-hover:text-red-400 transition-colors line-clamp-1 mb-1">
          {movie.title}
        </h3>
        <p className="text-sm text-gray-400 line-clamp-2 mb-3">{movie.description}</p>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <Calendar size={11} />
            <span>{movie.year}</span>
            <span>•</span>
            <span>{(movie.genre ?? []).slice(0, 2).join(', ')}</span>
          </div>
          <div className="flex items-center gap-1">
            <Eye size={11} />
            <span>{(movie.views ?? 0).toLocaleString()}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

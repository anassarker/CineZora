import React, { useState, useEffect } from 'react';
import { Film, Filter, Search, SlidersHorizontal } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { MovieCard } from '../../components/shared/MovieCard';
import { AdBanner } from '../../components/shared/AdBanner';
import { contentService } from '../../lib/contentService';
import { Seo } from '../../components/shared/Seo';
import { supabaseService } from '../../lib/supabaseService';
import type { Movie, Category } from '../../lib/supabase';

export const MoviesPage: React.FC = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    void Promise.all([contentService.getPublishedMovies(), supabaseService.getCategories()])
      .then(([movieData, categoryData]) => {
        setMovies(movieData);
        setCategories(categoryData);
      });
  }, []);

  const years = ['all', ...Array.from(new Set(movies.map(m => (m.year ?? '').toString()).filter(Boolean))).sort((a, b) => b.localeCompare(a))];

  const filteredMovies = movies
    .filter(m => {
      if (selectedCategory !== 'all' && m.category_id !== selectedCategory) return false;
      if (selectedYear !== 'all' && (m.year ?? '').toString() !== selectedYear) return false;
      if (searchQuery && !m.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sortBy === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sortBy === 'rating') return (b.rating ?? 0) - (a.rating ?? 0);
      if (sortBy === 'views') return (b.views ?? 0) - (a.views ?? 0);
      return 0;
    });

  return (
    <div className="min-h-screen bg-gray-950">
      <Seo title="All Movies" description="Browse all movies on CineZora — ratings, trailers, storylines and download guides across action, drama, sci-fi and more." path="/movies" />
      <Navbar />

      {/* Hero */}
      <div className="relative pt-16 pb-8 bg-gradient-to-b from-gray-900 to-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-900/40">
              <Film size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white">All Movies</h1>
              <p className="text-gray-400 text-sm">{filteredMovies.length} movies available</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Ad Banner */}
        <AdBanner position="header" className="mb-6" />

        {/* Search & Filters */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies by title..."
                className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-300 hover:text-white text-sm transition-colors"
            >
              <SlidersHorizontal size={16} />
              Filters
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-gray-800">
              {/* Category Filter */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="all">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Year Filter */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Year</label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  {years.map(y => (
                    <option key={y} value={y}>{y === 'all' ? 'All Years' : y}</option>
                  ))}
                </select>
              </div>

              {/* Sort */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="rating">Highest Rated</option>
                  <option value="views">Most Viewed</option>
                </select>
              </div>

              {/* Reset */}
              <div className="flex items-end">
                <button
                  onClick={() => { setSelectedCategory('all'); setSelectedYear('all'); setSortBy('newest'); setSearchQuery(''); }}
                  className="w-full px-3 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white rounded-lg text-sm transition-colors flex items-center justify-center gap-1.5"
                >
                  <Filter size={14} /> Reset
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedCategory === 'all' ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${selectedCategory === cat.id ? 'text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
              style={selectedCategory === cat.id ? { backgroundColor: cat.color } : {}}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Movies Grid */}
        {filteredMovies.length === 0 ? (
          <div className="text-center py-20">
            <Film size={48} className="text-gray-700 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-400">No movies found</h3>
            <p className="text-sm text-gray-600 mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
            {filteredMovies.map((movie, idx) => (
              <React.Fragment key={movie.id}>
                <MovieCard movie={movie} size="lg" />
                {(idx + 1) % 10 === 0 && (
                  <div className="col-span-2 sm:col-span-3 lg:col-span-4 xl:col-span-5">
                    <AdBanner position="in-content" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

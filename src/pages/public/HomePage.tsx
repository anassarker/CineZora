import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Film, BookOpen, ChevronRight, Star, Play, Flame, Clock } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { MovieCard } from '../../components/shared/MovieCard';
import { PostCard } from '../../components/shared/PostCard';
import { AdBanner } from '../../components/shared/AdBanner';
import { Badge } from '../../components/ui/Badge';
import { contentService } from '../../lib/contentService';
import { Seo } from '../../components/shared/Seo';
import { SITE_DESCRIPTION, SITE_URL } from '../../lib/site';
import { supabaseService } from '../../lib/supabaseService';
import type { Movie, Post, Category } from '../../lib/supabase';

export const HomePage: React.FC = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    void Promise.all([
      contentService.getPublishedMovies(),
      contentService.getPosts(),
      supabaseService.getCategories(),
    ]).then(([movieData, postData, categoryData]) => {
      setMovies(movieData);
      setPosts(postData);
      setCategories(categoryData);
    });
  }, []);

  const featuredMovie = movies[0];
  const trendingMovies = movies.slice(0, 6);
  const latestMovies = movies.slice(0, 8);
  const featuredPost = posts[0];
  const latestPosts = posts.slice(1, 5);

  return (
    <div className="min-h-screen bg-gray-950">
      <Seo title="CineZora – Movie Blog & Entertainment Hub" description={SITE_DESCRIPTION} path="/" jsonLd={{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'CineZora', url: SITE_URL, potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' } }} />
      <Navbar />

      {/* Hero Section */}
      {featuredMovie && (
        <section className="relative min-h-screen flex items-end pb-16 pt-24">
          <div className="absolute inset-0 overflow-hidden">
            <img
              src={featuredMovie.poster}
              alt={featuredMovie.title}
              className="w-full h-full object-cover scale-110"
              style={{ filter: 'blur(2px)' }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/80 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-gray-950/50" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 mb-4">
                <span className="flex items-center gap-1.5 text-xs font-medium text-red-400 bg-red-900/30 border border-red-800/50 px-3 py-1 rounded-full">
                  <Flame size={12} className="fill-red-400" /> Featured
                </span>
                {featuredMovie.category && (
                  <Badge color={featuredMovie.category.color}>{featuredMovie.category.name}</Badge>
                )}
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight mb-4">
                {featuredMovie.title}
              </h1>

              <div className="flex items-center gap-4 mb-4">
                <span className="flex items-center gap-1.5 text-yellow-400">
                  <Star size={16} className="fill-yellow-400" />
                  <span className="font-semibold">{featuredMovie.rating}/10</span>
                </span>
                <span className="text-gray-400">{featuredMovie.year}</span>
                <span className="text-gray-400">•</span>
                <span className="text-gray-400">{(featuredMovie.genre ?? []).join(', ')}</span>
              </div>

              <p className="text-gray-300 text-lg leading-relaxed mb-8 line-clamp-3">
                {featuredMovie.description}
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  to={`/movie/${featuredMovie.slug}`}
                  className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-lg shadow-red-900/40 hover:shadow-red-900/60"
                >
                  <Play size={18} fill="white" />
                  Watch Trailer
                </Link>
                <Link
                  to={`/movie/${featuredMovie.slug}`}
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-semibold px-6 py-3 rounded-xl border border-white/20 transition-all"
                >
                  <Film size={18} />
                  Read More
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Ad Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <AdBanner position="header" />
      </div>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
          <Link to="/movies" className="flex-shrink-0 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-full hover:bg-red-700 transition-colors">
            All
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 bg-gray-900 border border-gray-800 text-gray-400 text-sm font-medium rounded-full hover:border-gray-600 hover:text-white transition-all"
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Movies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-red-600/20 rounded-lg flex items-center justify-center">
              <TrendingUp size={16} className="text-red-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Trending Movies</h2>
              <p className="text-xs text-gray-500">Most viewed this week</p>
            </div>
          </div>
          <Link to="/movies" className="flex items-center gap-1 text-sm text-red-400 hover:text-red-300 transition-colors">
            View All <ChevronRight size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {trendingMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} size="lg" />
          ))}
        </div>
      </section>

      {/* Latest Movies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600/20 rounded-lg flex items-center justify-center">
              <Clock size={16} className="text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Latest Movies</h2>
              <p className="text-xs text-gray-500">Freshly added</p>
            </div>
          </div>
          <Link to="/movies" className="flex items-center gap-1 text-sm text-red-400 hover:text-red-300 transition-colors">
            View All <ChevronRight size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {latestMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      </section>

      {/* Sidebar + Blog Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Blog Posts */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-purple-600/20 rounded-lg flex items-center justify-center">
                  <BookOpen size={16} className="text-purple-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Latest Articles</h2>
                  <p className="text-xs text-gray-500">Movie news & reviews</p>
                </div>
              </div>
              <Link to="/blog" className="flex items-center gap-1 text-sm text-red-400 hover:text-red-300 transition-colors">
                View All <ChevronRight size={16} />
              </Link>
            </div>

            {featuredPost && (
              <div className="mb-6">
                <PostCard post={featuredPost} featured />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {latestPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Sidebar Ad */}
            <AdBanner position="sidebar" />

            {/* Popular Categories */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                <span className="w-6 h-6 bg-red-600/20 rounded-lg flex items-center justify-center">
                  <Film size={12} className="text-red-400" />
                </span>
                Popular Categories
              </h3>
              <div className="space-y-2">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-gray-800 transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                      <span className="text-sm text-gray-400 group-hover:text-white transition-colors">{cat.name}</span>
                    </div>
                    <span className="text-xs text-gray-600 group-hover:text-gray-400 transition-colors">
                      {cat.post_count || 0}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Trending Posts */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                <span className="w-6 h-6 bg-orange-600/20 rounded-lg flex items-center justify-center">
                  <TrendingUp size={12} className="text-orange-400" />
                </span>
                Trending Posts
              </h3>
              <div className="space-y-4">
                {posts.slice(0, 5).map((post, idx) => (
                  <Link key={post.id} to={`/blog/${post.slug}`} className="flex items-start gap-3 group">
                    <span className="text-2xl font-black text-gray-800 group-hover:text-red-600 transition-colors leading-none mt-1">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 group-hover:text-white transition-colors line-clamp-2 leading-snug">
                        {post.title}
                      </h4>
                      <p className="text-xs text-gray-600 mt-1">{(post.views ?? 0).toLocaleString()} views</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Popular Tags */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h3 className="font-semibold text-white mb-4">Popular Tags</h3>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set(posts.flatMap(p => p.tags ?? []))).slice(0, 15).map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Ad */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <AdBanner position="footer" />
      </div>

      <Footer />
    </div>
  );
};

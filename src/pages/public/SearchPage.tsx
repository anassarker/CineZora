import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Film, BookOpen } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { MovieCard } from '../../components/shared/MovieCard';
import { PostCard } from '../../components/shared/PostCard';
import { contentService } from '../../lib/contentService';
import { Seo } from '../../components/shared/Seo';
import type { Movie, Post } from '../../lib/supabase';

export const SearchPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [movies, setMovies] = useState<Movie[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'movies' | 'blog'>('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query) {
      setLoading(true);
      const q = query.toLowerCase();
      Promise.all([contentService.getPublishedMovies(), contentService.getPosts()]).then(([allMoviesData, allPostsData]) => {
      const allMovies = allMoviesData.filter(m =>
        m.status === 'published' && (
          m.title.toLowerCase().includes(q) ||
          (m.genre ?? []).some(g => (g ?? '').toLowerCase().includes(q)) ||
          (m.director ?? '').toLowerCase().includes(q) ||
          (m.movie_cast ?? (m as any).cast ?? []).some((c: string) => (c ?? '').toLowerCase().includes(q))
        )
      );
      const allPosts = allPostsData.filter(p =>
        p.status === 'published' && (
          p.title.toLowerCase().includes(q) ||
          (p.excerpt ?? '').toLowerCase().includes(q) ||
          (p.tags ?? []).some(t => (t ?? '').toLowerCase().includes(q))
        )
      );
      setMovies(allMovies);
      setPosts(allPosts);
      }).finally(() => setLoading(false));
    } else {
      setMovies([]);
      setPosts([]);
      setLoading(false);
    }
  }, [query]);

  const totalResults = movies.length + posts.length;

  return (
    <div className="min-h-screen bg-gray-950">
      <Seo title="Search" description="Search movies and articles on CineZora." path="/search" noindex />
      <Navbar />

      <div className="pt-24 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Search size={24} className="text-red-400" />
              <h1 className="text-2xl font-bold text-white">Search Results</h1>
            </div>
            {query && (
              <p className="text-gray-400">
                {loading ? (
                  <>Searching for "<span className="text-white font-medium">{query}</span>"...</>
                ) : (
                  <>{totalResults} results for "<span className="text-white font-medium">{query}</span>"</>
                )}
              </p>
            )}
          </div>

          {/* Live Search Input */}
          <div className="relative mb-8">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              defaultValue={query}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const val = (e.target as HTMLInputElement).value;
                  window.location.href = `/search?q=${encodeURIComponent(val)}`;
                }
              }}
              placeholder="Search movies, blogs, genres..."
              className="w-full bg-gray-900 border border-gray-700 rounded-xl text-white placeholder-gray-500 pl-12 pr-4 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-2 mb-6">
            {[
              { key: 'all', label: 'All Results', count: totalResults },
              { key: 'movies', label: 'Movies', count: movies.length },
              { key: 'blog', label: 'Blog Posts', count: posts.length },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.key ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          {loading && query ? (
            <div className="text-center py-20">
              <Search size={48} className="text-gray-700 mx-auto mb-4" />
              <p className="text-gray-400">Loading...</p>
            </div>
          ) : totalResults === 0 && query ? (
            <div className="text-center py-20">
              <Search size={48} className="text-gray-700 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-400">No results found</h3>
              <p className="text-sm text-gray-600 mt-1">Try different keywords or browse our categories</p>
              <div className="flex items-center justify-center gap-3 mt-6">
                <Link to="/movies" className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors">
                  <Film size={16} /> Browse Movies
                </Link>
                <Link to="/blog" className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg text-sm hover:bg-gray-700 transition-colors">
                  <BookOpen size={16} /> Read Blog
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-10">
              {/* Movies */}
              {(activeTab === 'all' || activeTab === 'movies') && movies.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Film size={18} className="text-red-400" />
                    <h2 className="text-lg font-semibold text-white">Movies ({movies.length})</h2>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {movies.map(m => <MovieCard key={m.id} movie={m} size="lg" />)}
                  </div>
                </div>
              )}

              {/* Blog */}
              {(activeTab === 'all' || activeTab === 'blog') && posts.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <BookOpen size={18} className="text-purple-400" />
                    <h2 className="text-lg font-semibold text-white">Blog Posts ({posts.length})</h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {posts.map(p => <PostCard key={p.id} post={p} />)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Grid3X3, ChevronRight } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { MovieCard } from '../../components/shared/MovieCard';
import { PostCard } from '../../components/shared/PostCard';
import { AdBanner } from '../../components/shared/AdBanner';
import { contentService } from '../../lib/contentService';
import { Seo } from '../../components/shared/Seo';
import { supabaseService } from '../../lib/supabaseService';
import type { Category, Movie, Post } from '../../lib/supabase';

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    void Promise.all([
      supabaseService.getCategories(),
      contentService.getPublishedMovies(),
      contentService.getPosts(),
    ]).then(([categories, movieData, postData]) => {
      const found = categories.find(category => category.slug === slug) ?? null;
      setCategory(found);
      setMovies(found ? movieData.filter(movie => movie.category_id === found.id) : []);
      setPosts(found ? postData.filter(post => post.category_id === found.id) : []);
    }).finally(() => setLoading(false));
    window.scrollTo(0, 0);
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <Seo title="Loading Category" description="Loading category on CineZora." noindex />
        <Navbar />
        <p className="text-gray-400">Loading...</p>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <Seo title="Category Not Found" description="This category could not be found on CineZora." noindex />
        <Navbar />
        <p className="text-gray-400">Category not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <Seo title={`${category.name} Movies & Articles`} description={category.description || `Browse ${category.name} movies and articles on CineZora.`} path={`/category/${category.slug}`} />
      <Navbar />

      <div className="pt-16">
        {/* Header */}
        <div className="relative py-12" style={{ background: `linear-gradient(135deg, ${category.color}15, transparent)` }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
              <Link to="/" className="hover:text-gray-400">Home</Link>
              <ChevronRight size={14} />
              <span className="text-gray-400">{category.name}</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${category.color}20` }}>
                <Grid3X3 size={24} style={{ color: category.color }} />
              </div>
              <div>
                <h1 className="text-3xl font-black text-white">{category.name}</h1>
                <p className="text-gray-400 mt-0.5">
                  {movies.length + posts.length} items • {category.description ?? ''}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <AdBanner position="header" className="mb-6" />

          {movies.length > 0 && (
            <section className="mb-10">
              <h2 className="text-xl font-bold text-white mb-4">Movies</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {movies.map(m => <MovieCard key={m.id} movie={m} size="lg" />)}
              </div>
            </section>
          )}

          {posts.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-white mb-4">Articles</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {posts.map(p => <PostCard key={p.id} post={p} />)}
              </div>
            </section>
          )}

          {movies.length === 0 && posts.length === 0 && (
            <div className="text-center py-20 text-gray-400">
              <Grid3X3 size={48} className="mx-auto mb-4 text-gray-700" />
              <p>No content in this category yet.</p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

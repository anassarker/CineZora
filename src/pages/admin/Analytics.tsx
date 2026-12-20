import React, { useEffect, useState } from 'react';
import { Eye, Film, BookOpen, TrendingUp, Star, BarChart3 } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { supabase } from '../../lib/supabase';
import type { Movie, Post } from '../../lib/supabase';

export const Analytics: React.FC = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    (async () => {
      const [mv, ps] = await Promise.all([
        supabase.from('movies').select('*'),
        supabase.from('posts').select('*'),
      ]);
      setMovies(((mv.data ?? []) as Movie[]).sort((a, b) => (b.views ?? 0) - (a.views ?? 0)));
      setPosts(((ps.data ?? []) as Post[]).sort((a, b) => (b.views ?? 0) - (a.views ?? 0)));
    })();
  }, []);

  const totalMovieViews = movies.reduce((a, m) => a + (m.views ?? 0), 0);
  const totalPostViews = posts.reduce((a, p) => a + (p.views ?? 0), 0);
  const totalViews = totalMovieViews + totalPostViews;

  const statCards = [
    { label: 'Total Views', value: totalViews.toLocaleString(), icon: Eye, color: 'blue', change: '' },
    { label: 'Movie Views', value: totalMovieViews.toLocaleString(), icon: Film, color: 'red', change: '' },
    { label: 'Blog Views', value: totalPostViews.toLocaleString(), icon: BookOpen, color: 'purple', change: '' },
    { label: 'Avg Rating', value: (movies.reduce((a, m) => a + m.rating, 0) / movies.length || 0).toFixed(1), icon: Star, color: 'yellow', change: '' },
  ];

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-600/20 text-blue-400',
    red: 'bg-red-600/20 text-red-400',
    purple: 'bg-purple-600/20 text-purple-400',
    yellow: 'bg-yellow-600/20 text-yellow-400',
  };

  const maxMovieViews = Math.max(...movies.map(m => (m.views ?? 0)), 1);
  const maxPostViews = Math.max(...posts.map(p => (p.views ?? 0)), 1);

  return (
    <AdminLayout>
      <div className="mb-6">
        <h2 className="text-2xl font-black text-white">Analytics</h2>
        <p className="text-gray-400 text-sm">Performance overview of your content</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color, change }) => (
          <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colorMap[color]}`}>
              <Icon size={18} />
            </div>
            <div className="text-2xl font-black text-white mb-0.5">{value}</div>
            <div className="text-xs text-gray-500 mb-1">{label}</div>
            <div className="text-xs text-green-400">{change} this month</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Movies */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-800 flex items-center gap-2">
            <BarChart3 size={16} className="text-red-400" />
            <h3 className="font-semibold text-white">Top Movies by Views</h3>
          </div>
          <div className="p-5 space-y-4">
            {movies.slice(0, 8).map((movie, idx) => (
              <div key={movie.id}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-gray-600 w-5">{idx + 1}</span>
                    <img src={movie.poster} alt="" className="w-7 h-10 object-cover rounded" />
                    <span className="text-sm text-white truncate max-w-[140px]">{movie.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-yellow-400">⭐ {movie.rating}</span>
                    <span className="text-xs text-gray-400 font-medium">{(movie.views ?? 0).toLocaleString()}</span>
                  </div>
                </div>
                <div className="h-1.5 bg-gray-800 rounded-full ml-[26px] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full"
                    style={{ width: `${(movie.views / maxMovieViews) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Posts */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-800 flex items-center gap-2">
            <TrendingUp size={16} className="text-purple-400" />
            <h3 className="font-semibold text-white">Top Blog Posts by Views</h3>
          </div>
          <div className="p-5 space-y-4">
            {posts.slice(0, 8).map((post, idx) => (
              <div key={post.id}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-gray-600 w-5">{idx + 1}</span>
                    <img src={post.featured_image} alt="" className="w-10 h-7 object-cover rounded" />
                    <span className="text-sm text-white truncate max-w-[160px]">{post.title}</span>
                  </div>
                  <span className="text-xs text-gray-400 font-medium">{(post.views ?? 0).toLocaleString()}</span>
                </div>
                <div className="h-1.5 bg-gray-800 rounded-full ml-[26px] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-600 to-pink-500 rounded-full"
                    style={{ width: `${(post.views / maxPostViews) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content Distribution */}
      <div className="mt-6 bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h3 className="font-semibold text-white mb-4">Content by Status</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Published Movies', count: movies.filter(m => m.status === 'published').length, color: 'text-green-400' },
            { label: 'Draft Movies', count: movies.filter(m => m.status === 'draft').length, color: 'text-gray-400' },
            { label: 'Published Posts', count: posts.filter(p => p.status === 'published').length, color: 'text-green-400' },
            { label: 'Draft Posts', count: posts.filter(p => p.status === 'draft').length, color: 'text-gray-400' },
          ].map(item => (
            <div key={item.label} className="text-center p-4 bg-gray-800 rounded-xl">
              <div className={`text-3xl font-black ${item.color} mb-1`}>{item.count}</div>
              <div className="text-xs text-gray-500">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

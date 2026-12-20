import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Film, BookOpen, Eye, Tag, Megaphone, TrendingUp, Plus, Clock, Star, MessageCircle } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { supabase } from '../../lib/supabase';
import type { Movie, Post } from '../../lib/supabase';
import { format } from 'date-fns';

export const Dashboard: React.FC = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [stats, setStats] = useState({
    totalMovies: 0,
    totalPosts: 0,
    totalViews: 0,
    totalCategories: 0,
    totalAds: 0,
    totalComments: 0,
  });

  useEffect(() => {
    (async () => {
      const [mv, ps, ct, ad, cm] = await Promise.all([
        supabase.from('movies').select('*').order('created_at', { ascending: false }),
        supabase.from('posts').select('*').order('created_at', { ascending: false }),
        supabase.from('categories').select('id'),
        supabase.from('ads').select('id,is_active'),
        supabase.from('comments').select('id'),
      ]);
      const m = (mv.data ?? []) as Movie[];
      const p = (ps.data ?? []) as Post[];
      setMovies(m.slice(0, 5));
      setPosts(p.slice(0, 5));
      setStats({
        totalMovies: m.length,
        totalPosts: p.length,
        totalViews: [...m, ...p].reduce((acc, item) => acc + (item.views ?? 0), 0),
        totalCategories: ct.data?.length ?? 0,
        totalAds: (ad.data ?? []).filter((a: any) => a.is_active).length,
        totalComments: cm.data?.length ?? 0,
      });
    })();
  }, []);

  const statCards = [
    { label: 'Total Movies', value: stats.totalMovies, icon: Film, color: 'red', link: '/hexa-panel/movies' },
    { label: 'Blog Posts', value: stats.totalPosts, icon: BookOpen, color: 'purple', link: '/hexa-panel/posts' },
    { label: 'Total Views', value: stats.totalViews.toLocaleString(), icon: Eye, color: 'blue', link: '/hexa-panel/analytics' },
    { label: 'Categories', value: stats.totalCategories, icon: Tag, color: 'green', link: '/hexa-panel/categories' },
    { label: 'Active Ads', value: stats.totalAds, icon: Megaphone, color: 'orange', link: '/hexa-panel/ads' },
    { label: 'Comments', value: stats.totalComments, icon: MessageCircle, color: 'pink', link: '/hexa-panel/comments' },
  ];

  const colorMap: Record<string, string> = {
    red: 'bg-red-600/20 text-red-400',
    purple: 'bg-purple-600/20 text-purple-400',
    blue: 'bg-blue-600/20 text-blue-400',
    green: 'bg-green-600/20 text-green-400',
    orange: 'bg-orange-600/20 text-orange-400',
    pink: 'bg-pink-600/20 text-pink-400',
  };

  return (
    <AdminLayout>
      {/* Welcome */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black text-white">Dashboard</h2>
          <p className="text-gray-400 text-sm mt-0.5">Welcome back! Here's what's happening.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/hexa-panel/movies/new" className="flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors">
            <Plus size={15} /> Add Movie
          </Link>
          <Link to="/hexa-panel/posts/new" className="flex items-center gap-1.5 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm font-medium rounded-lg transition-colors">
            <Plus size={15} /> Add Post
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color, link }) => (
          <Link
            key={label}
            to={link}
            className="bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-xl p-4 transition-all hover:shadow-lg hover:shadow-black/20 group"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colorMap[color]}`}>
              <Icon size={18} />
            </div>
            <div className="text-2xl font-black text-white mb-0.5 group-hover:text-red-400 transition-colors">{value}</div>
            <div className="text-xs text-gray-500">{label}</div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { label: 'Add Movie', href: '/hexa-panel/movies/new', icon: Film, color: 'bg-red-600 hover:bg-red-700' },
          { label: 'New Post', href: '/hexa-panel/posts/new', icon: BookOpen, color: 'bg-purple-600 hover:bg-purple-700' },
          { label: 'Add Category', href: '/hexa-panel/categories', icon: Tag, color: 'bg-green-600 hover:bg-green-700' },
          { label: 'Manage Ads', href: '/hexa-panel/ads', icon: Megaphone, color: 'bg-orange-600 hover:bg-orange-700' },
        ].map(({ label, href, icon: Icon, color }) => (
          <Link
            key={href}
            to={href}
            className={`${color} text-white rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-colors text-center`}
          >
            <Icon size={20} />
            <span className="text-sm font-medium">{label}</span>
          </Link>
        ))}
      </div>

      {/* Recent Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Movies */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <Film size={16} className="text-red-400" /> Recent Movies
            </h3>
            <Link to="/hexa-panel/movies" className="text-xs text-red-400 hover:text-red-300">View All</Link>
          </div>
          <div className="divide-y divide-gray-800">
            {movies.map((movie) => (
              <div key={movie.id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-800/50 transition-colors">
                <img src={movie.poster} alt={movie.title} className="w-8 h-12 object-cover rounded-lg flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{movie.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-500">{movie.year}</span>
                    <span className="flex items-center gap-0.5 text-xs text-yellow-400">
                      <Star size={10} className="fill-yellow-400" />{movie.rating}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${movie.status === 'published' ? 'bg-green-900/40 text-green-400' : 'bg-gray-700 text-gray-400'}`}>
                    {movie.status}
                  </span>
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Eye size={10} />{(movie.views ?? 0).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Posts */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <BookOpen size={16} className="text-purple-400" /> Recent Posts
            </h3>
            <Link to="/hexa-panel/posts" className="text-xs text-red-400 hover:text-red-300">View All</Link>
          </div>
          <div className="divide-y divide-gray-800">
            {posts.map((post) => (
              <div key={post.id} className="flex items-start gap-3 px-5 py-3 hover:bg-gray-800/50 transition-colors">
                <img src={post.featured_image} alt={post.title} className="w-12 h-8 object-cover rounded flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{post.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock size={10} />{format(new Date(post.created_at), 'MMM dd')}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <Eye size={10} />{(post.views ?? 0).toLocaleString()}
                    </span>
                  </div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${post.status === 'published' ? 'bg-green-900/40 text-green-400' : 'bg-gray-700 text-gray-400'}`}>
                  {post.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Performing */}
      <div className="mt-6 bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-800">
          <TrendingUp size={16} className="text-orange-400" />
          <h3 className="font-semibold text-white">Top Performing Content</h3>
        </div>
        <div className="p-5">
          <div className="space-y-3">
            {[...movies, ...posts]
              .sort((a, b) => b.views - a.views)
              .slice(0, 5)
              .map((item, idx) => {
                const isMovie = 'poster' in item;
                const maxViews = Math.max(...[...movies, ...posts].map(x => x.views));
                const percentage = (item.views / maxViews) * 100;
                return (
                  <div key={item.id} className="flex items-center gap-4">
                    <span className="text-lg font-black text-gray-700 w-6 text-center">{idx + 1}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-white truncate max-w-[60%]">{item.title}</span>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-1.5 py-0.5 rounded ${isMovie ? 'bg-red-900/30 text-red-400' : 'bg-purple-900/30 text-purple-400'}`}>
                            {isMovie ? 'Movie' : 'Blog'}
                          </span>
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Eye size={10} />{(item.views ?? 0).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

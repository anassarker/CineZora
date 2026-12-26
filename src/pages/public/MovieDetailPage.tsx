import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Calendar, User, Film, Download, Play, ExternalLink, Eye, Tag, Share2, MessageCircle, ChevronRight } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { MovieCard } from '../../components/shared/MovieCard';
import { AdBanner } from '../../components/shared/AdBanner';
import { Badge } from '../../components/ui/Badge';
import { dataService } from '../../lib/mockData';
import { contentService } from '../../lib/contentService';
import { commentService, isUuid } from '../../lib/commentService';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Seo } from '../../components/shared/Seo';
import { SITE_URL } from '../../lib/site';
import type { Movie, Comment } from '../../lib/supabase';
import { format } from 'date-fns';

export const MovieDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [relatedMovies, setRelatedMovies] = useState<Movie[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [showTrailer, setShowTrailer] = useState(false);
  const [commentForm, setCommentForm] = useState({ name: '', email: '', content: '' });
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentSubmitted, setCommentSubmitted] = useState(false);
  const [commentError, setCommentError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setCommentSubmitted(false);
    setCommentError('');
    contentService.getPublishedMovies().then(all => {
    const found = all.find(m => m.slug === slug);
    if (found) {
      setMovie(found);
      const foundGenre = found.genre ?? [];
      const related = all.filter(m => m.id !== found.id && (
        m.category_id === found.category_id || (m.genre ?? []).some(g => foundGenre.includes(g))
      )).slice(0, 6);
      setRelatedMovies(related);
      const localComments = () => dataService.getComments().filter(c => c.movie_id === found.id && c.is_approved);
      if (isSupabaseConfigured && isUuid(found.id)) {
        // Count this view (best-effort; the RPC bumps movies.views by 1 and
        // returns the new total so the reader sees the live number).
        supabase.rpc('increment_movie_views', { p_movie_id: found.id }).then(
          ({ data }) => {
            if (typeof data === 'number') {
              setMovie(prev => (prev && prev.id === found.id ? { ...prev, views: data } : prev));
            }
          },
          () => { /* view counting must never break the page */ }
        );
        commentService.getApprovedComments({ movieId: found.id })
          .then(setComments)
          .catch(() => setComments(localComments()));
      } else {
        setComments(localComments());
      }
    }
    }).finally(() => setLoading(false));
    window.scrollTo(0, 0);
  }, [slug]);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!movie || !commentForm.name.trim() || !commentForm.content.trim()) return;
    setCommentLoading(true);
    setCommentError('');
    try {
      if (isSupabaseConfigured && isUuid(movie.id)) {
        await commentService.submitComment({
          movie_id: movie.id,
          author_name: commentForm.name.trim(),
          author_email: commentForm.email.trim(),
          content: commentForm.content.trim(),
        });
      } else {
        const newComment: Comment = {
          id: dataService.generateId(),
          movie_id: movie.id,
          author_name: commentForm.name,
          author_email: commentForm.email,
          content: commentForm.content,
          is_approved: false,
          created_at: new Date().toISOString(),
        };
        const allComments = dataService.getComments();
        dataService.saveComments([...allComments, newComment]);
      }
      setCommentForm({ name: '', email: '', content: '' });
      setCommentSubmitted(true);
    } catch {
      setCommentError('Sorry, your comment could not be submitted. Please try again.');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: movie?.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <Seo title="Loading Movie" description="Loading movie on CineZora." noindex />
        <Navbar />
        <p className="text-gray-400">Loading...</p>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <Seo title="Movie Not Found" description="This movie could not be found on CineZora." noindex />
        <Navbar />
        <div className="text-center">
          <Film size={48} className="text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400">Movie not found</p>
          <Link to="/movies" className="text-red-400 hover:text-red-300 text-sm mt-2 inline-block">← Back to Movies</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <Seo
        title={movie.seo_title || `${movie.title} (${movie.year})`}
        description={movie.seo_description || movie.description}
        path={`/movie/${movie.slug}`}
        image={movie.poster}
        type="video.movie"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Movie',
          name: movie.title,
          description: movie.description,
          image: movie.poster,
          datePublished: String(movie.year),
          genre: movie.genre ?? [],
          director: { '@type': 'Person', name: movie.director ?? '' },
          actor: (movie.movie_cast ?? (movie as any).cast ?? []).map((name: string) => ({ '@type': 'Person', name })),
          aggregateRating: { '@type': 'AggregateRating', ratingValue: movie.rating ?? 0, bestRating: 10, ratingCount: Math.max(1, Math.round((movie.views ?? 0) / 100)) },
          url: `${SITE_URL}/movie/${movie.slug}`,
        }}
      />
      <Navbar />

      {/* Hero Banner */}
      <div className="relative pt-16">
        <div className="absolute inset-0 h-96 overflow-hidden">
          <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover opacity-20" style={{ filter: 'blur(20px)' }} />
          <div className="absolute inset-0 bg-gradient-to-b from-gray-950/50 via-gray-950/80 to-gray-950" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
            <Link to="/" className="hover:text-gray-400">Home</Link>
            <ChevronRight size={14} />
            <Link to="/movies" className="hover:text-gray-400">Movies</Link>
            <ChevronRight size={14} />
            <span className="text-gray-400">{movie.title}</span>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Poster */}
            <div className="flex-shrink-0">
              <div className="relative w-48 sm:w-64 mx-auto lg:mx-0">
                <img
                  src={movie.poster}
                  alt={movie.title}
                  className="w-full rounded-2xl shadow-2xl shadow-black/60"
                />
                <div className="absolute top-3 right-3">
                  <Badge className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-sm px-2.5 py-1">
                    <Star size={12} className="fill-yellow-400 mr-1" />
                    {movie.rating}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="flex flex-wrap gap-2 mb-3">
                {(movie.genre ?? []).map(g => (
                  <Badge key={g} className="bg-gray-800 text-gray-300 border border-gray-700">{g}</Badge>
                ))}
              </div>

              <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">{movie.title}</h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mb-4">
                <span className="flex items-center gap-1.5">
                  <Star size={14} className="text-yellow-400 fill-yellow-400" />
                  <span className="font-semibold text-white">{movie.rating}/10</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar size={14} />
                  {movie.year}
                </span>
                <span className="flex items-center gap-1.5">
                  <User size={14} />
                  {movie.director}
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye size={14} />
                  {(movie.views ?? 0).toLocaleString()} views
                </span>
              </div>

              <p className="text-gray-300 leading-relaxed mb-6">{movie.description}</p>

              {/* Cast */}
              {movie.cast_details && movie.cast_details.length > 0 ? (
                <div className="mb-5">
                  <h2 className="text-sm font-semibold text-gray-400 mb-3">Cast</h2>
                  <div className="flex gap-4 overflow-x-auto pb-2">
                    {movie.cast_details.map((c) => (
                      <div key={c.name} className="flex-shrink-0 w-20 text-center">
                        {c.photo ? (
                          <img src={c.photo} alt={c.name} loading="lazy"
                            className="w-20 h-24 object-cover rounded-xl border border-gray-800" />
                        ) : (
                          <div className="w-20 h-24 rounded-xl border border-gray-800 bg-gray-800 flex items-center justify-center text-gray-500 text-xl font-bold">
                            {c.name.charAt(0)}
                          </div>
                        )}
                        <p className="text-xs text-white font-medium mt-1.5 leading-tight">{c.name}</p>
                        {c.character && <p className="text-[11px] text-gray-500 leading-tight">as {c.character}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mb-4">
                  <span className="text-sm text-gray-500 font-medium">Cast: </span>
                  <span className="text-sm text-gray-300">{((movie as any).movie_cast || (movie as any).cast || []).join(', ')}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mb-6">
                <button
                  onClick={() => setShowTrailer(true)}
                  className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-red-900/30"
                >
                  <Play size={16} fill="white" /> Watch Trailer
                </button>
                <button
                  onClick={handleShare}
                  className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white font-medium px-5 py-2.5 rounded-xl transition-colors"
                >
                  <Share2 size={16} /> Share
                </button>
              </div>

              {/* Smart Links */}
              {movie.smart_links && movie.smart_links.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-400 mb-2">Quick Links</h3>
                  <div className="flex flex-wrap gap-2">
                    {movie.smart_links.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium transition-all hover:opacity-90"
                        style={{ backgroundColor: link.button_color }}
                      >
                        <ExternalLink size={14} />
                        {link.button_text}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Trailer Modal */}
            {showTrailer && movie.trailer_url && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setShowTrailer(false)}>
                <div className="w-full max-w-4xl" onClick={e => e.stopPropagation()}>
                  <div className="relative aspect-video rounded-2xl overflow-hidden">
                    <iframe
                      src={movie.trailer_url.replace('watch?v=', 'embed/') + '?autoplay=1'}
                      title="Trailer"
                      className="w-full h-full"
                      allowFullScreen
                      allow="autoplay"
                    />
                  </div>
                  <button onClick={() => setShowTrailer(false)} className="mt-4 text-gray-400 hover:text-white text-sm mx-auto block">
                    ✕ Close Trailer
                  </button>
                </div>
              </div>
            )}

            {/* Storyline */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                <Film size={18} className="text-red-400" /> Storyline
              </h2>
              <p className="text-gray-300 leading-relaxed">{movie.storyline || movie.description}</p>
            </div>

            {/* Movie Details */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h2 className="text-lg font-bold text-white mb-4">Movie Details</h2>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: movie.media_type === 'series' ? 'Creator' : 'Director', value: movie.director ?? '' },
                  { label: 'Release Year', value: (movie.year ?? '').toString() },
                  ...(movie.release_date ? [{ label: 'Release Date', value: format(new Date(movie.release_date + 'T00:00:00'), 'MMM dd, yyyy') }] : []),
                  ...(movie.runtime_minutes ? [{ label: movie.media_type === 'series' ? 'Episode Runtime' : 'Runtime', value: `${Math.floor(movie.runtime_minutes / 60) > 0 ? `${Math.floor(movie.runtime_minutes / 60)}h ` : ''}${movie.runtime_minutes % 60}m` }] : []),
                  ...(movie.language ? [{ label: 'Language', value: movie.language }] : []),
                  { label: 'Rating', value: `${movie.rating ?? 0}/10` },
                  { label: 'Genre', value: (movie.genre ?? []).join(', ') },
                  { label: 'Cast', value: (movie.movie_cast ?? (movie as any).cast ?? []).slice(0, 3).join(', ') },
                  { label: 'Category', value: movie.category?.name || '' },
                ].filter(({ value }) => value).map(({ label, value }) => (
                  <div key={label} className="border-b border-gray-800 pb-3">
                    <dt className="text-xs text-gray-500 uppercase font-medium mb-1">{label}</dt>
                    <dd className="text-sm text-gray-300">{value}</dd>
                  </div>
                ))}
              </div>
            </div>

            {/* Trailer */}
            {movie.trailer_url && (
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Play size={18} className="text-red-400" /> Official Trailer
                </h2>
                <div className="aspect-video rounded-xl overflow-hidden">
                  <iframe
                    src={movie.trailer_url.replace('watch?v=', 'embed/')}
                    title={`${movie.title} Trailer`}
                    className="w-full h-full"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
              </div>
            )}

            {/* In-content Ad */}
            <AdBanner position="in-content" />

            {/* Download Links */}
            {movie.download_links && movie.download_links.length > 0 && (
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Download size={18} className="text-green-400" /> Download Links
                </h2>
                <div className="space-y-3">
                  {movie.download_links.map((link) => (
                    <div key={link.id} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg border border-gray-700 hover:border-green-600/40 transition-colors">
                      <div>
                        <p className="text-sm font-medium text-white">{link.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-green-400 font-medium">{link.quality}</span>
                          <span className="text-gray-600">•</span>
                          <span className="text-xs text-gray-400">{link.size}</span>
                        </div>
                      </div>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-3 py-2 rounded-lg transition-colors"
                      >
                        <Download size={13} /> Download
                      </a>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-600 mt-3">⚠️ Downloads are for personal use only. Respect copyright laws.</p>
              </div>
            )}

            {/* Tags */}
            {movie.tags && movie.tags.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <Tag size={14} className="text-gray-500" />
                {movie.tags.map(tag => (
                  <span key={tag} className="px-2.5 py-1 bg-gray-800 text-gray-400 text-xs rounded-lg">#{tag}</span>
                ))}
              </div>
            )}

            {/* Comments */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <MessageCircle size={18} className="text-blue-400" />
                Comments ({comments.length})
              </h2>

              {comments.length > 0 ? (
                <div className="space-y-4 mb-6">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                        {(comment.author_name || '?').charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-white">{comment.author_name}</span>
                          <span className="text-xs text-gray-500">
                            {format(new Date(comment.created_at), 'MMM dd, yyyy')}
                          </span>
                        </div>
                        <p className="text-sm text-gray-300 leading-relaxed">{comment.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm mb-6">No comments yet. Be the first!</p>
              )}

              {/* Comment Form */}
              <div className="border-t border-gray-800 pt-5">
                <h3 className="text-sm font-semibold text-gray-300 mb-4">Leave a Comment</h3>
                {commentSubmitted && (
                  <p className="mb-4 text-sm text-green-400 bg-green-900/20 border border-green-800/40 rounded-lg px-3 py-2.5">
                    Thanks, your comment is awaiting moderation.
                  </p>
                )}
                {commentError && (
                  <p className="mb-4 text-sm text-red-400 bg-red-900/20 border border-red-800/40 rounded-lg px-3 py-2.5">
                    {commentError}
                  </p>
                )}
                <form onSubmit={handleCommentSubmit} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Your Name *"
                      value={commentForm.name}
                      onChange={(e) => setCommentForm(f => ({ ...f, name: e.target.value }))}
                      required
                      className="bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                    <input
                      type="email"
                      placeholder="Email (optional)"
                      value={commentForm.email}
                      onChange={(e) => setCommentForm(f => ({ ...f, email: e.target.value }))}
                      className="bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <textarea
                    placeholder="Write your comment..."
                    value={commentForm.content}
                    onChange={(e) => setCommentForm(f => ({ ...f, content: e.target.value }))}
                    required
                    rows={4}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                  />
                  <button
                    type="submit"
                    disabled={commentLoading}
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-medium px-5 py-2.5 rounded-lg transition-colors text-sm"
                  >
                    {commentLoading ? 'Submitting...' : 'Post Comment'}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <AdBanner position="sidebar" />

            {/* Related Movies */}
            {relatedMovies.length > 0 && (
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                <h3 className="font-semibold text-white mb-4">Related Movies</h3>
                <div className="space-y-4">
                  {relatedMovies.map((m) => (
                    <MovieCard key={m.id} movie={m} size="sm" />
                  ))}
                </div>
              </div>
            )}

            {/* Movie Info Card */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h3 className="font-semibold text-white mb-3">Movie Info</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Director</span>
                  <span className="text-gray-300 font-medium">{movie.director}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Year</span>
                  <span className="text-gray-300 font-medium">{movie.year}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Rating</span>
                  <span className="text-yellow-400 font-medium">⭐ {movie.rating}/10</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Genre</span>
                  <span className="text-gray-300 font-medium text-right max-w-[60%]">{(movie.genre ?? []).join(', ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Views</span>
                  <span className="text-gray-300 font-medium">{(movie.views ?? 0).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Movies Section */}
        {relatedMovies.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-white mb-6">You Might Also Like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {relatedMovies.map(m => (
                <MovieCard key={m.id} movie={m} size="lg" />
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

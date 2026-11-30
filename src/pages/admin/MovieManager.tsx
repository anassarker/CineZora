import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, Search, Film, Star, Upload, Image as ImageIcon } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { movieService } from '../../lib/movieService';
import { supabaseService } from '../../lib/supabaseService';
import type { Movie, Category, DownloadLink } from '../../lib/supabase';
import toast from 'react-hot-toast';

const emptyMovie: Omit<Movie, 'id' | 'created_at' | 'updated_at' | 'views'> = {
  title: '',
  slug: '',
  poster: '',
  description: '',
  storyline: '',
  genre: [],
  year: new Date().getFullYear(),
  rating: 7.0,
  movie_cast: [],
  director: '',
  trailer_url: '',
  download_links: [],
  smart_links: [],
  status: 'draft',
  seo_title: '',
  seo_description: '',
  category_id: '',
  tags: [],
};

const generateSlug = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

export const MovieManager: React.FC = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [form, setForm] = useState<typeof emptyMovie>({ ...emptyMovie });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [posterDragActive, setPosterDragActive] = useState(false);

  // For download links
  const [dlForm, setDlForm] = useState<DownloadLink>({ id: '', title: '', url: '', quality: '', size: '' });

  useEffect(() => {
  const loadData = async () => {
    try {
      const [movieData, categoryData] = await Promise.all([
        movieService.getMovies(),
        supabaseService.getCategories(),
      ]);
      setMovies(movieData || []);
      setCategories(categoryData);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load movies or categories');
    }
  };

  void loadData();
}, []);

  const filtered = movies.filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase()) ||
    m.director.toLowerCase().includes(search.toLowerCase())
  );

  const getUniqueSlug = (baseSlug: string, currentMovieId?: string) => {
    const cleanBase = generateSlug(baseSlug) || `movie-${Date.now()}`;
    const usedSlugs = new Set(
      movies
        .filter(movie => movie.id !== currentMovieId)
        .map(movie => movie.slug)
        .filter(Boolean)
    );

    if (!usedSlugs.has(cleanBase)) return cleanBase;

    let count = 2;
    let candidate = `${cleanBase}-${count}`;

    while (usedSlugs.has(candidate)) {
      count += 1;
      candidate = `${cleanBase}-${count}`;
    }

    return candidate;
  };

  const imageToDataUrl = (file: File): Promise<string> => new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select an image file.'));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const maxWidth = 900;
        const scale = Math.min(1, maxWidth / image.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('Could not process this image.'));
          return;
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      image.onerror = () => reject(new Error('Could not read this image.'));
      image.src = String(reader.result);
    };

    reader.onerror = () => reject(new Error('Could not open this file.'));
    reader.readAsDataURL(file);
  });

  const handlePosterFile = async (file?: File) => {
    if (!file) return;

    try {
      const poster = await imageToDataUrl(file);
      setForm(f => ({ ...f, poster }));
      toast.success('Poster selected');
    } catch (err) {
      toast.error((err as Error).message || 'Poster upload failed');
    }
  };

  const openAdd = () => {
    setEditingMovie(null);
    setForm({ ...emptyMovie });
    setIsModalOpen(true);
  };

  const openEdit = (movie: Movie) => {
  setEditingMovie(movie);
  setForm({
    title: movie.title,
    slug: movie.slug,
    poster: movie.poster,
    description: movie.description,
    storyline: movie.storyline,
    genre: movie.genre,
    year: movie.year,
    rating: movie.rating,

    movie_cast: movie.movie_cast,
    director: movie.director,
    trailer_url: movie.trailer_url,

    download_links: movie.download_links,
    smart_links: movie.smart_links,
    status: movie.status,
    seo_title: movie.seo_title,
    seo_description: movie.seo_description,
    category_id: movie.category_id,
    tags: movie.tags,
  });
  setIsModalOpen(true);
};
const handleSave = async () => {
  if (!form.title.trim()) {
    toast.error('Title is required');
    return;
  }

  setLoading(true);

  try {
    const slug = getUniqueSlug(form.slug || form.title, editingMovie?.id);

    if (editingMovie) {
      const updatedMovie = await movieService.updateMovie(
        editingMovie.id,
        {
          ...form,
          category_id: form.category_id || null,
          slug,
          updated_at: new Date().toISOString(),
        }
      );

      setMovies(prev =>
        prev.map(m =>
          m.id === editingMovie.id ? updatedMovie : m
        )
      );

      toast.success('Movie updated!');
    } else {
      const newMovie = await movieService.createMovie({
        ...form,
        category_id: form.category_id || null,
        slug,
        views: 0,
      });

      setMovies(prev => [newMovie, ...prev]);

      toast.success('Movie added!');
    }

    setIsModalOpen(false);
  } catch (err) {
    console.error(err);
    const message = (err as { code?: string; message?: string })?.code === '23505'
      ? 'A movie with this slug already exists. Change the slug and try again.'
      : 'Failed to save movie';
    toast.error(message);
  } finally {
    setLoading(false);
  }
};

const handleDelete = async (id: string) => {
  try {
    await movieService.deleteMovie(id);

    setMovies(prev =>
      prev.filter(movie => movie.id !== id)
    );

    setDeleteId(null);

    toast.success('Movie deleted!');
  } catch (err) {
    console.error(err);
    toast.error('Delete failed');
  }
};

  const toggleStatus = async (movie: Movie) => {
  try {
    const updatedMovie = await movieService.updateMovie(
      movie.id,
      {
        status:
          movie.status === 'published'
            ? 'draft'
            : 'published',
      }
    );

    setMovies(prev =>
      prev.map(m =>
        m.id === movie.id ? updatedMovie : m
      )
    );

    toast.success(
      `Movie ${
        movie.status === 'published'
          ? 'drafted'
          : 'published'
      }!`
    );
  } catch (err) {
    console.error(err);
    toast.error('Status update failed');
  }
};
  const addDownloadLink = () => {
    if (!dlForm.title || !dlForm.url) return;
    const link: DownloadLink = {
  ...dlForm,
  id: crypto.randomUUID()
};
    setForm(f => ({ ...f, download_links: [...f.download_links, link] }));
    setDlForm({ id: '', title: '', url: '', quality: '', size: '' });
  };

  const removeDownloadLink = (id: string) => {
    setForm(f => ({ ...f, download_links: f.download_links.filter(l => l.id !== id) }));
  };

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black text-white">Movies</h2>
          <p className="text-gray-400 text-sm">{movies.length} movies total</p>
        </div>
        <Button onClick={openAdd}><Plus size={16} /> Add Movie</Button>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search movies..."
          className="w-full bg-gray-900 border border-gray-800 rounded-lg text-white pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
        />
      </div>

      {/* Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Movie</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase hidden md:table-cell">Rating</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Year</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Views</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filtered.map(movie => (
                <tr key={movie.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img src={movie.poster} alt={movie.title} className="w-8 h-12 object-cover rounded-lg flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-white">{movie.title}</p>
                        <p className="text-xs text-gray-500 truncate max-w-[200px]">{movie.director}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 hidden md:table-cell">
                    <span className="flex items-center gap-1 text-sm text-yellow-400">
                      <Star size={12} className="fill-yellow-400" />{movie.rating}
                    </span>
                  </td>
                  <td className="px-5 py-3 hidden sm:table-cell">
                    <span className="text-sm text-gray-400">{movie.year}</span>
                  </td>
                  <td className="px-5 py-3 hidden lg:table-cell">
                    <span className="text-sm text-gray-400">{movie.views.toLocaleString()}</span>
                  </td>
                  <td className="px-5 py-3">
                    <button onClick={() => toggleStatus(movie)}
                      className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${
                        movie.status === 'published'
                          ? 'bg-green-900/40 text-green-400 hover:bg-green-900/60'
                          : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                      }`}>
                      {movie.status}
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => toggleStatus(movie)}
                        className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
                        {movie.status === 'published' ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button onClick={() => openEdit(movie)}
                        className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-900/20 rounded-lg transition-colors">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => setDeleteId(movie.id)}
                        className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Film size={32} className="mx-auto mb-2" />
              <p className="text-sm">No movies found</p>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}
        title={editingMovie ? 'Edit Movie' : 'Add New Movie'} size="2xl">
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Movie Title *" value={form.title}
              onChange={e => { setForm(f => ({ ...f, title: e.target.value, slug: generateSlug(e.target.value)})); }}
              placeholder="e.g. Dune: Part Two" />
            <Input label="Slug" value={form.slug}
              onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
              placeholder="auto-generated" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Poster Image</label>
            <label
              onDragOver={e => {
                e.preventDefault();
                setPosterDragActive(true);
              }}
              onDragLeave={() => setPosterDragActive(false)}
              onDrop={e => {
                e.preventDefault();
                setPosterDragActive(false);
                handlePosterFile(e.dataTransfer.files?.[0]);
              }}
              className={`flex min-h-[116px] cursor-pointer items-center justify-center rounded-lg border border-dashed px-4 py-5 text-center transition-colors ${
                posterDragActive
                  ? 'border-red-500 bg-red-500/10'
                  : 'border-gray-700 bg-gray-800 hover:border-gray-500'
              }`}
            >
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={e => handlePosterFile(e.target.files?.[0])}
              />
              <span className="flex flex-col items-center gap-2 text-sm text-gray-400">
                <Upload size={22} />
                <span className="font-medium text-gray-200">Drop poster here or select from disk</span>
                <span>JPG, PNG, or WebP</span>
              </span>
            </label>
          </div>

          {form.poster && (
            <div className="flex items-end gap-3">
              <img src={form.poster} alt="Preview" className="w-24 h-36 object-cover rounded-lg border border-gray-700" />
              <button
                type="button"
                onClick={() => setForm(f => ({ ...f, poster: '' }))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-700 px-3 py-2 text-sm text-gray-300 hover:border-red-500 hover:text-red-300"
              >
                <ImageIcon size={14} /> Remove poster
              </button>
            </div>
          )}

          <Textarea label="Description" value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="Short movie description..." rows={3} />

          <Textarea label="Storyline" value={form.storyline}
            onChange={e => setForm(f => ({ ...f, storyline: e.target.value }))}
            placeholder="Full storyline..." rows={4} />

          <div className="grid grid-cols-3 gap-4">
            <Input label="Director" value={form.director}
              onChange={e => setForm(f => ({ ...f, director: e.target.value }))}
              placeholder="Christopher Nolan" />
            <Input label="Year" type="number" value={form.year}
              onChange={e => setForm(f => ({ ...f, year: parseInt(e.target.value) }))} />
            <Input label="Rating (0-10)" type="number" step="0.1" min="0" max="10"
              value={form.rating}
              onChange={e => setForm(f => ({ ...f, rating: parseFloat(e.target.value) }))} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Genre (comma-separated)" value={form.genre.join(', ')}
              onChange={e => setForm(f => ({ ...f, genre: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))}
              placeholder="Action, Drama, Sci-Fi" />
            <Input label="Cast (comma-separated)" value={form.movie_cast.join(', ')}
onChange={e =>
  setForm(f => ({
    ...f,
    movie_cast: e.target.value
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
  }))
}
              placeholder="Actor 1, Actor 2" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Trailer URL" value={form.trailer_url}
              onChange={e => setForm(f => ({ ...f, trailer_url: e.target.value }))}
              placeholder="https://youtube.com/watch?v=..." />
            <Select label="Category" value={form.category_id}
              onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
              options={[{ value: '', label: 'Select category' }, ...categories.map(c => ({ value: c.id, label: c.name }))]} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Tags (comma-separated)" value={form.tags.join(', ')}
              onChange={e => setForm(f => ({ ...f, tags: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))}
              placeholder="action, 2024, blockbuster" />
            <Select label="Status" value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value as 'draft' | 'published' }))}
              options={[{ value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }]} />
          </div>

          {/* Download Links */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Download Links</label>
            {form.download_links.map(dl => (
              <div key={dl.id} className="flex items-center justify-between p-2.5 bg-gray-800 rounded-lg mb-2">
                <span className="text-sm text-gray-300">{dl.title} – {dl.quality} ({dl.size})</span>
                <button onClick={() => removeDownloadLink(dl.id)} className="text-red-400 hover:text-red-300 p-1">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <div className="grid grid-cols-4 gap-2 mt-2">
              <input placeholder="Title" value={dlForm.title} onChange={e => setDlForm(f => ({ ...f, title: e.target.value }))}
                className="bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
              <input placeholder="URL" value={dlForm.url} onChange={e => setDlForm(f => ({ ...f, url: e.target.value }))}
                className="bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
              <input placeholder="Quality (1080p)" value={dlForm.quality} onChange={e => setDlForm(f => ({ ...f, quality: e.target.value }))}
                className="bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
              <input placeholder="Size (2.4 GB)" value={dlForm.size} onChange={e => setDlForm(f => ({ ...f, size: e.target.value }))}
                className="bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
            <Button variant="outline" size="sm" className="mt-2" onClick={addDownloadLink}>
              <Plus size={14} /> Add Download Link
            </Button>
          </div>

          {/* SEO */}
          <div className="space-y-3 border-t border-gray-800 pt-4">
            <p className="text-sm font-medium text-gray-300">SEO Settings</p>
            <Input label="SEO Title" value={form.seo_title}
              onChange={e => setForm(f => ({ ...f, seo_title: e.target.value }))}
              placeholder="SEO optimized title" />
            <Textarea label="SEO Description" value={form.seo_description}
              onChange={e => setForm(f => ({ ...f, seo_description: e.target.value }))}
              placeholder="Meta description (150-160 characters)" rows={2} />
          </div>

          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} loading={loading} className="flex-1">
              {editingMovie ? 'Update Movie' : 'Add Movie'}
            </Button>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Delete" size="sm">
        <p className="text-gray-300 mb-4">Are you sure you want to delete this movie? This action cannot be undone.</p>
        <div className="flex gap-3">
          <Button variant="danger" onClick={() => deleteId && handleDelete(deleteId)} className="flex-1">Delete</Button>
          <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
        </div>
      </Modal>
    </AdminLayout>
  );
};

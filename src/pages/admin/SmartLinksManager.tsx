import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Link2, ExternalLink } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { contentService } from '../../lib/contentService';
import { movieService } from '../../lib/movieService';
import type { SmartLink, Movie } from '../../lib/supabase';
import toast from 'react-hot-toast';

const PRESET_COLORS = [
  { name: 'Red', value: '#ef4444' },
  { name: 'Green', value: '#10b981' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Pink', value: '#ec4899' },
];

const BUTTON_TEMPLATES = [
  { text: 'Watch Now', color: '#ef4444' },
  { text: 'Download Free', color: '#10b981' },
  { text: 'Stream Online', color: '#6366f1' },
  { text: 'Visit Website', color: '#3b82f6' },
  { text: 'Read More', color: '#8b5cf6' },
  { text: 'Play Now', color: '#f97316' },
];

export const SmartLinksManager: React.FC = () => {
  const [links, setLinks] = useState<SmartLink[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<SmartLink | null>(null);
  const [form, setForm] = useState({
    title: '', url: '', button_color: '#ef4444', button_text: 'Watch Now',
    movie_id: '', post_id: '',
  });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    contentService.getMovies().then(allMovies => {
      setMovies(allMovies);
      const allLinks: SmartLink[] = allMovies.flatMap(m =>
        (m.smart_links || []).map(l => ({ ...l, movie_id: m.id }))
      );
      setLinks(allLinks);
    });
  }, []);

  const openAdd = () => {
    setEditingLink(null);
    setForm({ title: '', url: '', button_color: '#ef4444', button_text: 'Watch Now', movie_id: '', post_id: '' });
    setIsModalOpen(true);
  };

  const openEdit = (link: SmartLink) => {
    setEditingLink(link);
    setForm({
      title: link.title, url: link.url, button_color: link.button_color,
      button_text: link.button_text, movie_id: link.movie_id || '', post_id: link.post_id || '',
    });
    setIsModalOpen(true);
  };

  const refreshLinks = (updatedMovies: Movie[]) => {
    setMovies(updatedMovies);
    setLinks(updatedMovies.flatMap(m =>
      (m.smart_links || []).map(l => ({ ...l, movie_id: m.id }))
    ));
  };

  const handleSave = async () => {
    if (!form.title || !form.url || !form.button_text) { toast.error('All fields are required'); return; }
    if (!form.movie_id) { toast.error('Select a movie for this smart link'); return; }
    setLoading(true);

    try {
      const newLink: SmartLink = {
        id: editingLink?.id || crypto.randomUUID(),
        title: form.title, url: form.url, button_color: form.button_color,
        button_text: form.button_text, movie_id: form.movie_id || undefined,
        post_id: form.post_id || undefined, created_at: new Date().toISOString(),
      };

      const targetMovie = movies.find(movie => movie.id === form.movie_id);
      if (!targetMovie) throw new Error('Movie not found');

      const existing = (targetMovie.smart_links || []).filter(link => link.id !== newLink.id);
      const updatedMovie = await movieService.updateMovie(targetMovie.id, {
        smart_links: [...existing, newLink],
        updated_at: new Date().toISOString(),
      });

      const updatedMovies = movies.map(movie => movie.id === updatedMovie.id ? updatedMovie : movie);
      refreshLinks(updatedMovies);

      toast.success(editingLink ? 'Link updated!' : 'Smart link added!');
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error('Smart link save failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const movie = movies.find(m => (m.smart_links || []).some(link => link.id === id));
      if (!movie) throw new Error('Smart link movie not found');

      const updatedMovie = await movieService.updateMovie(movie.id, {
        smart_links: (movie.smart_links || []).filter(link => link.id !== id),
        updated_at: new Date().toISOString(),
      });

      refreshLinks(movies.map(m => m.id === updatedMovie.id ? updatedMovie : m));
      setDeleteId(null);
      toast.success('Link deleted!');
    } catch (err) {
      console.error(err);
      toast.error('Smart link delete failed');
    }
  };

  const getMovieName = (movieId?: string) => {
    if (!movieId) return 'Global';
    return movies.find(m => m.id === movieId)?.title || 'Unknown';
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black text-white">Smart Links</h2>
          <p className="text-gray-400 text-sm">Manage call-to-action buttons for movies and posts</p>
        </div>
        <Button onClick={openAdd}><Plus size={16} /> Add Smart Link</Button>
      </div>

      {/* Templates */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-6">
        <h3 className="font-semibold text-white mb-3">Button Templates</h3>
        <div className="flex flex-wrap gap-2">
          {BUTTON_TEMPLATES.map(t => (
            <button key={t.text}
              onClick={() => { setForm(f => ({ ...f, button_text: t.text, button_color: t.color })); setIsModalOpen(true); }}
              className="px-4 py-2 rounded-lg text-white text-sm font-medium transition-all hover:opacity-90"
              style={{ backgroundColor: t.color }}>
              {t.text}
            </button>
          ))}
        </div>
      </div>

      {/* Links List */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Button</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">URL</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase hidden md:table-cell">Movie</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {links.map(link => (
                <tr key={link.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1.5 rounded-lg text-white text-xs font-medium"
                        style={{ backgroundColor: link.button_color }}>
                        {link.button_text}
                      </span>
                      <span className="text-sm text-gray-400">{link.title}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 hidden sm:table-cell">
                    <a href={link.url} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 max-w-[200px] truncate">
                      <ExternalLink size={11} />{link.url}
                    </a>
                  </td>
                  <td className="px-5 py-3 hidden md:table-cell">
                    <span className="text-xs text-gray-400">{getMovieName(link.movie_id)}</span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(link)}
                        className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-900/20 rounded-lg transition-colors">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => setDeleteId(link.id)}
                        className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {links.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Link2 size={32} className="mx-auto mb-2" />
              <p className="text-sm">No smart links yet. Add one!</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}
        title={editingLink ? 'Edit Smart Link' : 'Add Smart Link'} size="md">
        <div className="space-y-4">
          <Input label="Link Title *" value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            placeholder="e.g. Watch on Netflix" />
          <Input label="Destination URL *" value={form.url}
            onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
            placeholder="https://..." />
          <Input label="Button Text *" value={form.button_text}
            onChange={e => setForm(f => ({ ...f, button_text: e.target.value }))}
            placeholder="Watch Now" />

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Button Color</label>
            <div className="flex items-center gap-2 flex-wrap mb-2">
              {PRESET_COLORS.map(c => (
                <button key={c.value} onClick={() => setForm(f => ({ ...f, button_color: c.value }))}
                  className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${form.button_color === c.value ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c.value }} title={c.name} />
              ))}
              <input type="color" value={form.button_color} onChange={e => setForm(f => ({ ...f, button_color: e.target.value }))}
                className="w-7 h-7 rounded cursor-pointer" />
            </div>

            {/* Preview */}
            <div className="bg-gray-800 rounded-lg p-4 text-center">
              <span className="px-5 py-2.5 rounded-xl text-white text-sm font-medium inline-flex items-center gap-2"
                style={{ backgroundColor: form.button_color }}>
                <ExternalLink size={14} />
                {form.button_text || 'Button Text'}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Attach to Movie (optional)</label>
            <select value={form.movie_id} onChange={e => setForm(f => ({ ...f, movie_id: e.target.value }))}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
              <option value="">Select movie</option>
              {movies.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
          </div>

          <div className="flex gap-3">
            <Button onClick={handleSave} loading={loading} className="flex-1">
              {editingLink ? 'Update Link' : 'Add Link'}
            </Button>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Delete" size="sm">
        <p className="text-gray-300 mb-4">Delete this smart link?</p>
        <div className="flex gap-3">
          <Button variant="danger" onClick={() => deleteId && handleDelete(deleteId)} className="flex-1">Delete</Button>
          <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
        </div>
      </Modal>
    </AdminLayout>
  );
};

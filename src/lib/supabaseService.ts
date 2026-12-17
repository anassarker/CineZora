import { supabase, isSupabaseConfigured } from './supabase';
import type { Category, Post } from './supabase';
import { mockCategories } from './mockData';

export const supabaseService = {
  async getPosts(): Promise<Post[]> {
    const { data, error } = await supabase.from('posts').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data as Post[];
  },
  async createPost(post: Omit<Post, 'id' | 'created_at' | 'updated_at'>): Promise<Post> {
    const { data, error } = await supabase.from('posts').insert(post).select().single();
    if (error) throw error;
    return data as Post;
  },
  async updatePost(id: string, post: Partial<Post>): Promise<Post> {
    const { data, error } = await supabase.from('posts').update(post).eq('id', id).select().single();
    if (error) throw error;
    return data as Post;
  },
  async deletePost(id: string): Promise<void> {
    const { error } = await supabase.from('posts').delete().eq('id', id);
    if (error) throw error;
  },
  async getCategories(): Promise<Category[]> {
    // Public read path: fall back to demo categories so navigation/pages never break.
    if (!isSupabaseConfigured) return mockCategories;
    try {
      const { data, error } = await supabase.from('categories').select('*').order('name');
      if (error) throw error;
      if (!data || data.length === 0) return mockCategories;
      // The categories table has no post_count column, so counts are
      // computed from published movies grouped by category_id.
      const categories = data as Category[];
      const { data: movieRows, error: movieError } = await supabase
        .from('movies').select('category_id').eq('status', 'published');
      if (!movieError && movieRows) {
        const counts = new Map<string, number>();
        for (const row of movieRows as { category_id: string }[]) {
          counts.set(row.category_id, (counts.get(row.category_id) || 0) + 1);
        }
        for (const cat of categories) cat.post_count = counts.get(cat.id) || 0;
      }
      return categories;
    } catch (err) {
      console.warn('Supabase categories unavailable, using demo data:', err);
      return mockCategories;
    }
  },
  async createCategory(category: Omit<Category, 'id' | 'created_at' | 'post_count'>): Promise<Category> {
    const { data, error } = await supabase.from('categories').insert(category).select().single();
    if (error) throw error;
    return data as Category;
  },
  async updateCategory(id: string, category: Partial<Omit<Category, 'id' | 'created_at'>>): Promise<Category> {
    const { data, error } = await supabase.from('categories').update(category).eq('id', id).select().single();
    if (error) throw error;
    return data as Category;
  },
  async deleteCategory(id: string): Promise<void> {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw error;
  },
  async getSettings(): Promise<Record<string, string>> {
    const { data, error } = await supabase.from('settings').select('*');
    if (error) throw error;
    return Object.fromEntries((data ?? []).map(({ key, value }) => [key, value]));
  },
  async saveSettings(settings: Record<string, string>): Promise<void> {
    const rows = Object.entries(settings).map(([key, value]) => ({ key, value: String(value ?? '') }));
    const { error } = await supabase.from('settings').upsert(rows, { onConflict: 'key' });
    if (error) throw error;
  },
};

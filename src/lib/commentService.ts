import { supabase } from './supabase';
import type { Comment } from './supabase';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** True when an id is a real database UUID (as opposed to a mock-data id like "1"). */
export function isUuid(value: string | undefined | null): boolean {
  return !!value && UUID_RE.test(value);
}

export interface CommentTarget {
  movieId?: string;
  postId?: string;
}

export const commentService = {
  /** Public read path — RLS only exposes approved comments to anonymous visitors. */
  async getApprovedComments({ movieId, postId }: CommentTarget): Promise<Comment[]> {
    let query = supabase
      .from('comments')
      .select('*')
      .eq('is_approved', true)
      .order('created_at', { ascending: true });
    if (movieId) query = query.eq('movie_id', movieId);
    if (postId) query = query.eq('post_id', postId);
    const { data, error } = await query;
    if (error) throw error;
    return (data || []) as Comment[];
  },

  /** Public write path — always inserted unapproved; an admin moderates it later. */
  async submitComment(input: {
    movie_id?: string;
    post_id?: string;
    author_name: string;
    author_email?: string;
    content: string;
  }): Promise<Comment> {
    const { data, error } = await supabase
      .from('comments')
      .insert({
        movie_id: input.movie_id ?? null,
        post_id: input.post_id ?? null,
        author_name: input.author_name,
        author_email: input.author_email ?? '',
        content: input.content,
        is_approved: false,
      })
      .select()
      .single();
    if (error) throw error;
    return data as Comment;
  },

  /** Admin read path — RLS lets admins (public.is_admin()) see every comment. */
  async getAllComments(): Promise<Comment[]> {
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []) as Comment[];
  },

  async setCommentApproval(id: string, isApproved: boolean): Promise<void> {
    const { error } = await supabase
      .from('comments')
      .update({ is_approved: isApproved })
      .eq('id', id);
    if (error) throw error;
  },

  async deleteComment(id: string): Promise<void> {
    const { error } = await supabase.from('comments').delete().eq('id', id);
    if (error) throw error;
  },
};

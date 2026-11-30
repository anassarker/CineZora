import { supabase } from './supabase';

export const movieService = {
  async getMovies() {
    const { data, error } = await supabase
      .from('movies')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error);
      return [];
    }

    return data;
  },

async createMovie(movie: any) {
  const { data, error } = await supabase
    .from('movies')
    .insert([movie])
    .select()
    .single();

  if (error) {
    console.error('CREATE MOVIE ERROR:', error);
    throw error;
  }

  return data;
},

  async updateMovie(id: string, movie: any) {
    const { data, error } = await supabase
      .from('movies')
      .update(movie)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error(error);
      throw error;
    }

    return data;
  },

  async deleteMovie(id: string) {
    const { error } = await supabase
      .from('movies')
      .delete()
      .eq('id', id);

    if (error) {
      console.error(error);
      throw error;
    }
  },
};

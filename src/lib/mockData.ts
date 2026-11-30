import type { Movie, Post, Category, Ad, Comment } from './supabase';

export const mockCategories: Category[] = [
  { id: '1', name: 'Action', slug: 'action', description: 'High-octane action movies', color: '#ef4444', created_at: '2025-01-01', post_count: 12 },
  { id: '2', name: 'Drama', slug: 'drama', description: 'Emotional drama films', color: '#8b5cf6', created_at: '2025-01-01', post_count: 8 },
  { id: '3', name: 'Sci-Fi', slug: 'sci-fi', description: 'Science fiction adventures', color: '#06b6d4', created_at: '2025-01-01', post_count: 15 },
  { id: '4', name: 'Horror', slug: 'horror', description: 'Scary horror films', color: '#f97316', created_at: '2025-01-01', post_count: 6 },
  { id: '5', name: 'Comedy', slug: 'comedy', description: 'Funny comedy movies', color: '#eab308', created_at: '2025-01-01', post_count: 9 },
  { id: '6', name: 'Thriller', slug: 'thriller', description: 'Suspenseful thriller films', color: '#ec4899', created_at: '2025-01-01', post_count: 11 },
  { id: '7', name: 'Reviews', slug: 'reviews', description: 'Movie reviews and critiques', color: '#10b981', created_at: '2025-01-01', post_count: 20 },
  { id: '8', name: 'News', slug: 'news', description: 'Latest entertainment news', color: '#6366f1', created_at: '2025-01-01', post_count: 25 },
];

export const mockMovies: Movie[] = [
  {
    id: '1',
    title: 'Dune: Part Two',
    slug: 'dune-part-two-2024',
    poster: 'https://images.unsplash.com/photo-1534809027769-b00d750a6bac?w=400&h=600&fit=crop',
    description: 'Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.',
    storyline: 'Following the events of Dune, Paul Atreides journeys into the desert world of Arrakis, joining the Fremen people in their fight against the Harkonnen oppressors.',
    genre: ['Sci-Fi', 'Adventure', 'Drama'],
    year: 2024,
    rating: 8.5,
    movie_cast: ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson', 'Josh Brolin'],
    director: 'Denis Villeneuve',
    trailer_url: 'https://www.youtube.com/embed/Way9Dexny3w',
    download_links: [
      { id: '1', title: '1080p BluRay', url: '#', quality: '1080p', size: '2.4 GB' },
      { id: '2', title: '720p WEB-DL', url: '#', quality: '720p', size: '1.2 GB' },
      { id: '3', title: '480p WEB-DL', url: '#', quality: '480p', size: '600 MB' },
    ],
    smart_links: [
      { id: '1', title: 'Watch Now', url: '#', button_color: '#ef4444', button_text: 'Watch Now', created_at: '2025-01-01' },
      { id: '2', title: 'Download', url: '#', button_color: '#10b981', button_text: 'Download Free', created_at: '2025-01-01' },
    ],
    status: 'published',
    seo_title: 'Dune: Part Two (2024) – Download & Watch Online',
    seo_description: 'Download Dune: Part Two in HD quality. Watch the epic sci-fi adventure.',
    views: 15420,
    category_id: '3',
    tags: ['dune', 'sci-fi', '2024', 'denis-villeneuve'],
    created_at: '2025-01-15',
    updated_at: '2025-01-15',
    category: mockCategories[2],
  },
  {
    id: '2',
    title: 'Oppenheimer',
    slug: 'oppenheimer-2023',
    poster: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&h=600&fit=crop',
    description: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II.',
    storyline: 'Based on the Pulitzer Prize-winning book, Oppenheimer explores the life of J. Robert Oppenheimer through the lens of the atomic bomb development.',
    genre: ['Drama', 'History', 'Thriller'],
    year: 2023,
    rating: 9.0,
    movie_cast: ['Cillian Murphy', 'Emily Blunt', 'Matt Damon', 'Robert Downey Jr.'],
    director: 'Christopher Nolan',
    trailer_url: 'https://www.youtube.com/embed/uYPbbksJxIg',
    download_links: [
      { id: '1', title: '4K HDR', url: '#', quality: '4K', size: '8.5 GB' },
      { id: '2', title: '1080p BluRay', url: '#', quality: '1080p', size: '3.1 GB' },
    ],
    smart_links: [
      { id: '1', title: 'Watch Now', url: '#', button_color: '#6366f1', button_text: 'Stream Now', created_at: '2025-01-01' },
    ],
    status: 'published',
    seo_title: 'Oppenheimer (2023) – Full Movie Download',
    seo_description: 'Download Oppenheimer directed by Christopher Nolan in HD and 4K quality.',
    views: 28930,
    category_id: '2',
    tags: ['oppenheimer', 'christopher-nolan', 'drama', '2023'],
    created_at: '2025-01-10',
    updated_at: '2025-01-10',
    category: mockCategories[1],
  },
  {
    id: '3',
    title: 'The Batman',
    slug: 'the-batman-2022',
    poster: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=400&h=600&fit=crop',
    description: 'When a sadistic serial killer begins murdering key political figures in Gotham, Batman is forced to investigate the city\'s hidden corruption.',
    storyline: 'Bruce Wayne ventures into Gotham\'s criminal underworld to track down a serial killer known as The Riddler.',
    genre: ['Action', 'Crime', 'Drama'],
    year: 2022,
    rating: 7.8,
    movie_cast: ['Robert Pattinson', 'Zoë Kravitz', 'Paul Dano', 'Colin Farrell'],
    director: 'Matt Reeves',
    trailer_url: 'https://www.youtube.com/embed/mqqft2x_Aa4',
    download_links: [
      { id: '1', title: '1080p BluRay', url: '#', quality: '1080p', size: '2.8 GB' },
      { id: '2', title: '720p WEB-DL', url: '#', quality: '720p', size: '1.4 GB' },
    ],
    smart_links: [
      { id: '1', title: 'Watch Now', url: '#', button_color: '#1d4ed8', button_text: 'Watch Free', created_at: '2025-01-01' },
    ],
    status: 'published',
    seo_title: 'The Batman (2022) – Download HD Movie',
    seo_description: 'Download The Batman starring Robert Pattinson in full HD quality.',
    views: 19850,
    category_id: '1',
    tags: ['batman', 'dc', 'action', '2022'],
    created_at: '2025-01-08',
    updated_at: '2025-01-08',
    category: mockCategories[0],
  },
  {
    id: '4',
    title: 'Avatar: The Way of Water',
    slug: 'avatar-way-of-water-2022',
    poster: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=600&fit=crop',
    description: 'Jake Sully lives with his newfound family formed on the planet of Pandora. Once a familiar threat returns to finish what was previously started, Jake must work with Neytiri.',
    storyline: 'Set more than a decade after the events of the first film, Avatar: The Way of Water begins to tell the story of the Sully family.',
    genre: ['Sci-Fi', 'Action', 'Adventure'],
    year: 2022,
    rating: 7.6,
    movie_cast: ['Sam Worthington', 'Zoe Saldana', 'Sigourney Weaver', 'Kate Winslet'],
    director: 'James Cameron',
    trailer_url: 'https://www.youtube.com/embed/d9MyW72ELq0',
    download_links: [
      { id: '1', title: '4K IMAX', url: '#', quality: '4K', size: '12 GB' },
      { id: '2', title: '1080p BluRay', url: '#', quality: '1080p', size: '3.8 GB' },
    ],
    smart_links: [],
    status: 'published',
    seo_title: 'Avatar: The Way of Water (2022) – Download Full Movie',
    seo_description: 'Download Avatar: The Way of Water in 4K and 1080p HD quality.',
    views: 22100,
    category_id: '3',
    tags: ['avatar', 'sci-fi', 'james-cameron'],
    created_at: '2025-01-05',
    updated_at: '2025-01-05',
    category: mockCategories[2],
  },
  {
    id: '5',
    title: 'John Wick: Chapter 4',
    slug: 'john-wick-chapter-4-2023',
    poster: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=400&h=600&fit=crop',
    description: 'John Wick uncovers a path to defeating The High Table. But before he can earn his freedom, Wick must face off against a new enemy.',
    storyline: 'John Wick must face the full might of the High Table to earn his freedom from the assassin world.',
    genre: ['Action', 'Crime', 'Thriller'],
    year: 2023,
    rating: 7.7,
    movie_cast: ['Keanu Reeves', 'Donnie Yen', 'Bill Skarsgård', 'Ian McShane'],
    director: 'Chad Stahelski',
    trailer_url: 'https://www.youtube.com/embed/qEVUtrk8_B4',
    download_links: [
      { id: '1', title: '1080p BluRay', url: '#', quality: '1080p', size: '2.6 GB' },
      { id: '2', title: '720p', url: '#', quality: '720p', size: '1.3 GB' },
    ],
    smart_links: [],
    status: 'published',
    seo_title: 'John Wick Chapter 4 (2023) – Download HD',
    seo_description: 'Download John Wick Chapter 4 in HD quality. Keanu Reeves action thriller.',
    views: 17650,
    category_id: '1',
    tags: ['john-wick', 'keanu-reeves', 'action'],
    created_at: '2025-01-03',
    updated_at: '2025-01-03',
    category: mockCategories[0],
  },
  {
    id: '6',
    title: 'Killers of the Flower Moon',
    slug: 'killers-flower-moon-2023',
    poster: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400&h=600&fit=crop',
    description: 'Members of the Osage Nation are murdered under mysterious circumstances in the 1920s sparking a major FBI investigation.',
    storyline: 'Based on the book by David Grann, the film follows the Osage murders and the birth of the FBI.',
    genre: ['Crime', 'Drama', 'History'],
    year: 2023,
    rating: 7.5,
    movie_cast: ['Leonardo DiCaprio', 'Robert De Niro', 'Lily Gladstone', 'Jesse Plemons'],
    director: 'Martin Scorsese',
    trailer_url: 'https://www.youtube.com/embed/EP34Yoxs3FQ',
    download_links: [
      { id: '1', title: '1080p WEB-DL', url: '#', quality: '1080p', size: '3.4 GB' },
    ],
    smart_links: [],
    status: 'published',
    seo_title: 'Killers of the Flower Moon (2023) – Full Movie Download',
    seo_description: 'Download Killers of the Flower Moon directed by Martin Scorsese.',
    views: 12300,
    category_id: '2',
    tags: ['scorsese', 'dicaprio', 'drama', 'crime'],
    created_at: '2025-01-01',
    updated_at: '2025-01-01',
    category: mockCategories[1],
  },
];

export const mockPosts: Post[] = [
  {
    id: '1',
    title: 'Top 10 Must-Watch Movies of 2024',
    slug: 'top-10-movies-2024',
    content: `<h2>The Best Films of 2024</h2><p>2024 has been an incredible year for cinema, with blockbusters and indie gems alike captivating audiences worldwide. Here are our top picks that you absolutely cannot miss.</p><h3>1. Dune: Part Two</h3><p>Denis Villeneuve's epic continuation of the Dune saga surpassed all expectations, delivering breathtaking visuals and a compelling narrative.</p><h3>2. Inside Out 2</h3><p>Pixar returned to form with this emotionally resonant sequel that explores teenage emotions with remarkable depth and humor.</p><p>These films represent the very best of what cinema has to offer in 2024, pushing boundaries and telling stories that will stay with audiences for years to come.</p>`,
    excerpt: 'Discover the best movies of 2024 that you absolutely cannot miss. From epic sci-fi adventures to heartfelt dramas.',
    featured_image: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&h=450&fit=crop',
    category_id: '7',
    tags: ['2024', 'best-movies', 'top-list'],
    status: 'published',
    seo_title: 'Top 10 Must-Watch Movies of 2024 – CineZora',
    seo_description: 'Our curated list of the top 10 movies you must watch in 2024.',
    views: 8920,
    author_id: '1',
    created_at: '2025-01-20',
    updated_at: '2025-01-20',
    type: 'blog',
    category: mockCategories[6],
  },
  {
    id: '2',
    title: 'Christopher Nolan\'s Filmography: A Complete Guide',
    slug: 'christopher-nolan-filmography-guide',
    content: `<h2>The Genius of Christopher Nolan</h2><p>Christopher Nolan is widely regarded as one of the greatest filmmakers of his generation. His films consistently challenge audiences while delivering spectacular entertainment.</p><h3>Early Career</h3><p>Starting with Following (1998) and Memento (2000), Nolan established his signature non-linear storytelling style.</p><h3>Blockbuster Era</h3><p>The Dark Knight trilogy, Inception, Interstellar, and Dunkirk cemented his place in cinema history.</p>`,
    excerpt: 'A comprehensive guide to every Christopher Nolan film, ranked and reviewed.',
    featured_image: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=800&h=450&fit=crop',
    category_id: '7',
    tags: ['christopher-nolan', 'director', 'filmography'],
    status: 'published',
    seo_title: 'Christopher Nolan Complete Filmography Guide – CineZora',
    seo_description: 'Explore every film by Christopher Nolan, from Memento to Oppenheimer.',
    views: 6540,
    author_id: '1',
    created_at: '2025-01-18',
    updated_at: '2025-01-18',
    type: 'blog',
    category: mockCategories[6],
  },
  {
    id: '3',
    title: 'MCU Phase 5: Everything You Need to Know',
    slug: 'mcu-phase-5-complete-guide',
    content: `<h2>Marvel Phase 5 Breakdown</h2><p>Phase 5 of the Marvel Cinematic Universe is officially underway, and it's bringing some of the most anticipated superhero stories to the big screen.</p><h3>What to Expect</h3><p>From the Thunderbolts to the Fantastic Four, Phase 5 is shaping up to be one of Marvel's most ambitious endeavors yet.</p>`,
    excerpt: 'Your complete guide to MCU Phase 5, including all upcoming movies, release dates, and what to expect.',
    featured_image: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?w=800&h=450&fit=crop',
    category_id: '8',
    tags: ['marvel', 'mcu', 'phase-5', 'superhero'],
    status: 'published',
    seo_title: 'MCU Phase 5 Complete Guide – CineZora',
    seo_description: 'Everything you need to know about Marvel Cinematic Universe Phase 5.',
    views: 11230,
    author_id: '1',
    created_at: '2025-01-15',
    updated_at: '2025-01-15',
    type: 'blog',
    category: mockCategories[7],
  },
  {
    id: '4',
    title: 'Best Streaming Services for Movie Lovers in 2025',
    slug: 'best-streaming-services-2025',
    content: `<h2>Where to Watch the Best Movies</h2><p>With so many streaming platforms available, choosing where to spend your subscription money can be overwhelming. We break down the best options for movie lovers.</p><h3>Netflix</h3><p>Still the king of streaming, Netflix offers an unparalleled library of original content and licensed films.</p><h3>HBO Max</h3><p>Home to Warner Bros. releases and HBO originals, this platform is essential for quality cinema.</p>`,
    excerpt: 'A comprehensive comparison of the best streaming platforms for movie enthusiasts in 2025.',
    featured_image: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=800&h=450&fit=crop',
    category_id: '8',
    tags: ['streaming', 'netflix', 'hbo', '2025'],
    status: 'published',
    seo_title: 'Best Streaming Services for Movies 2025 – CineZora',
    seo_description: 'Compare the best streaming platforms for movie lovers in 2025.',
    views: 7890,
    author_id: '1',
    created_at: '2025-01-12',
    updated_at: '2025-01-12',
    type: 'blog',
    category: mockCategories[7],
  },
  {
    id: '5',
    title: 'The Evolution of CGI in Hollywood Movies',
    slug: 'evolution-of-cgi-hollywood',
    content: `<h2>From Practical Effects to Digital Magic</h2><p>Computer-generated imagery has transformed Hollywood filmmaking over the past three decades, enabling storytellers to bring previously impossible visions to life.</p><h3>The Early Days</h3><p>Films like Jurassic Park (1993) and Terminator 2 (1991) showed the world what CGI could do.</p>`,
    excerpt: 'Explore how CGI has evolved over the decades to revolutionize movie-making and visual storytelling.',
    featured_image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&h=450&fit=crop',
    category_id: '7',
    tags: ['cgi', 'technology', 'hollywood', 'visual-effects'],
    status: 'published',
    seo_title: 'Evolution of CGI in Hollywood Movies – CineZora',
    seo_description: 'How CGI has evolved from Jurassic Park to modern blockbusters.',
    views: 5210,
    author_id: '1',
    created_at: '2025-01-10',
    updated_at: '2025-01-10',
    type: 'blog',
    category: mockCategories[6],
  },
  {
    id: '6',
    title: 'Upcoming Horror Movies to Watch in 2025',
    slug: 'upcoming-horror-movies-2025',
    content: `<h2>Scary Movies Coming in 2025</h2><p>Horror fans have a lot to look forward to in 2025. From supernatural thrillers to psychological horror, the genre is thriving.</p>`,
    excerpt: 'The most anticipated horror movies releasing in 2025 that will keep you up at night.',
    featured_image: 'https://images.unsplash.com/photo-1604681630977-25c8f3b44bb5?w=800&h=450&fit=crop',
    category_id: '4',
    tags: ['horror', '2025', 'upcoming'],
    status: 'published',
    seo_title: 'Best Upcoming Horror Movies 2025 – CineZora',
    seo_description: 'Discover the most anticipated horror movies of 2025.',
    views: 9340,
    author_id: '1',
    created_at: '2025-01-08',
    updated_at: '2025-01-08',
    type: 'blog',
    category: mockCategories[3],
  },
];

export const mockAds: Ad[] = [
  {
    id: '1',
    name: 'Header Banner',
    code: '<div style="background:linear-gradient(135deg,#1a1a2e,#16213e);padding:20px;text-align:center;border-radius:8px;border:1px dashed #374151"><p style="color:#6b7280;font-size:12px;margin:0">Advertisement – 728×90</p></div>',
    position: 'header',
    is_active: true,
    created_at: '2025-01-01',
  },
  {
    id: '2',
    name: 'Sidebar Ad',
    code: '<div style="background:linear-gradient(135deg,#1a1a2e,#16213e);padding:20px;text-align:center;border-radius:8px;border:1px dashed #374151;min-height:250px;display:flex;align-items:center;justify-content:center"><p style="color:#6b7280;font-size:12px;margin:0">Advertisement – 300×250</p></div>',
    position: 'sidebar',
    is_active: true,
    created_at: '2025-01-01',
  },
];

export const mockComments: Comment[] = [
  {
    id: '1',
    movie_id: '1',
    author_name: 'Alex Johnson',
    author_email: 'alex@example.com',
    content: 'Amazing movie! Villeneuve has outdone himself. The visuals are breathtaking.',
    is_approved: true,
    created_at: '2025-01-20',
  },
  {
    id: '2',
    movie_id: '1',
    author_name: 'Sarah Chen',
    author_email: 'sarah@example.com',
    content: 'Zendaya was phenomenal! Can\'t wait for part three.',
    is_approved: true,
    created_at: '2025-01-19',
  },
  {
    id: '3',
    movie_id: '2',
    author_name: 'Mike Davis',
    author_email: 'mike@example.com',
    content: 'Cillian Murphy deserved every award. This is cinema at its finest.',
    is_approved: true,
    created_at: '2025-01-18',
  },
];

// Local storage data service
const STORAGE_KEYS = {
  MOVIES: 'CineZora_movies',
  POSTS: 'CineZora_posts',
  CATEGORIES: 'CineZora_categories',
  ADS: 'CineZora_ads',
  COMMENTS: 'CineZora_comments',
  SETTINGS: 'CineZora_settings',
};

export const dataService = {
  // Movies
  getMovies: (): Movie[] => {
    const stored = localStorage.getItem(STORAGE_KEYS.MOVIES);
    return stored ? JSON.parse(stored) : mockMovies;
  },
  saveMovies: (movies: Movie[]) => {
    localStorage.setItem(STORAGE_KEYS.MOVIES, JSON.stringify(movies));
  },

  // Posts
  getPosts: (): Post[] => {
    const stored = localStorage.getItem(STORAGE_KEYS.POSTS);
    return stored ? JSON.parse(stored) : mockPosts;
  },
  savePosts: (posts: Post[]) => {
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
  },

  // Categories
  getCategories: (): Category[] => {
    const stored = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return stored ? JSON.parse(stored) : mockCategories;
  },
  saveCategories: (categories: Category[]) => {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  },

  // Ads
  getAds: (): Ad[] => {
    const stored = localStorage.getItem(STORAGE_KEYS.ADS);
    return stored ? JSON.parse(stored) : mockAds;
  },
  saveAds: (ads: Ad[]) => {
    localStorage.setItem(STORAGE_KEYS.ADS, JSON.stringify(ads));
  },

  // Comments
  getComments: (): Comment[] => {
    const stored = localStorage.getItem(STORAGE_KEYS.COMMENTS);
    return stored ? JSON.parse(stored) : mockComments;
  },
  saveComments: (comments: Comment[]) => {
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
  },

  // Settings
  getSettings: () => {
    const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return stored ? JSON.parse(stored) : null;
  },
  saveSettings: (settings: Record<string, string>) => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  generateId: () => Date.now().toString(36) + Math.random().toString(36).substr(2),

  generateSlug: (title: string) =>
    title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
};

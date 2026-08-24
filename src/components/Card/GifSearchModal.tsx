import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Search, X, Loader2, Sparkles } from 'lucide-react';
import { GiphyFetch } from '@giphy/js-fetch-api';

interface GifSearchModalProps {
  onClose: () => void;
  onSelect: (url: string) => void;
}

interface FallbackGif {
  id: string;
  title: string;
  url: string;
  tags: string[];
}

// Rich high-availability fallbacks for instantly searching GIFs, memes, cartoons, Hollywood movies, & dialogues
const FALLBACK_GIFS: FallbackGif[] = [
  // Memes & Comedy
  { id: '1', title: 'Mind Blown Meme', url: 'https://media.giphy.com/media/lXu72d4iKqsZQ2uxIY/200.gif', tags: ['meme', 'funny', 'mind blown', 'comedy', 'reaction'] },
  { id: '2', title: 'Success Kid Meme', url: 'https://media.giphy.com/media/t3Mzdx0O5p2Te/200.gif', tags: ['meme', 'success', 'funny', 'win', 'reaction', 'happy'] },
  { id: '3', title: 'Office Space Printer Smash', url: 'https://media.giphy.com/media/l2SpMD5N1fI3OlTfG/200.gif', tags: ['comedy', 'movie', 'dialogue', 'office', 'rage', 'funny', 'hollywood'] },
  { id: '4', title: 'Leonardo DiCaprio Cheers', url: 'https://media.giphy.com/media/g9582DNuQppxC/200.gif', tags: ['hollywood', 'movie', 'cheers', 'dialogue', 'celebration', 'actor', 'meme'] },
  { id: '5', title: 'Mr Bean Laughing', url: 'https://media.giphy.com/media/mF8pi0ggxM7dbE11Z9/200.gif', tags: ['comedy', 'funny', 'mr bean', 'laugh', 'cartoon', 'character'] },
  { id: '6', title: 'Jim Carrey Confusion', url: 'https://media.giphy.com/media/n4WpP39mwWrmg/200.gif', tags: ['comedy', 'jim carrey', 'hollywood', 'movie', 'funny', 'confused'] },
  { id: '7', title: 'Facepalm Meme', url: 'https://media.giphy.com/media/3o7TKr3nzbh5WgCFxe/200.gif', tags: ['meme', 'facepalm', 'funny', 'fail', 'reaction'] },
  { id: '8', title: 'This Is Fine Dog Meme', url: 'https://media.giphy.com/media/9M5jK4GXmD5o1irGrF/200.gif', tags: ['meme', 'this is fine', 'cartoon', 'funny', 'fire', 'reaction'] },

  // Cartoons & Animations & Characters
  { id: '9', title: 'SpongeBob Rainbow', url: 'https://media.giphy.com/media/BQUIpnYUXOaP6/200.gif', tags: ['cartoon', 'spongebob', 'character', 'animation', 'funny'] },
  { id: '10', title: 'Tom & Jerry Typing Fast', url: 'https://media.giphy.com/media/13HgwGsXF0aiGY/200.gif', tags: ['cartoon', 'tom and jerry', 'character', 'animation', 'coding', 'tech', 'developer'] },
  { id: '11', title: 'Homer Simpson Bushes', url: 'https://media.giphy.com/media/COYGe9rZvfiaQ/200.gif', tags: ['cartoon', 'simpsons', 'homer', 'character', 'animation', 'meme'] },
  { id: '12', title: 'Minions Celebrating', url: 'https://media.giphy.com/media/3o7qE1YN7aBOFPRw8E/200.gif', tags: ['cartoon', 'minions', 'character', 'animation', 'happy', 'dance', 'comedy'] },
  { id: '13', title: 'Rick and Morty Mind Blow', url: 'https://media.giphy.com/media/26ufdipQqU2lhNA4g/200.gif', tags: ['cartoon', 'rick and morty', 'character', 'animation', 'dialogue', 'sci-fi', 'meme'] },
  { id: '14', title: 'Pikachu Surprised Meme', url: 'https://media.giphy.com/media/6nWhy3NjDyc0w/200.gif', tags: ['cartoon', 'pokemon', 'pikachu', 'meme', 'character', 'shocked', 'funny'] },
  { id: '15', title: 'Mickey Mouse Dancing', url: 'https://media.giphy.com/media/cIauc8wuljcgI/200.gif', tags: ['cartoon', 'mickey mouse', 'character', 'animation', 'disney'] },

  // Hollywood Movies & Dialogues
  { id: '16', title: 'Jack Sparrow Captain', url: 'https://media.giphy.com/media/Jev4iU7821e1i/200.gif', tags: ['hollywood', 'movie', 'jack sparrow', 'pirates', 'dialogue', 'funny', 'quote'] },
  { id: '17', title: 'Tony Stark Eye Roll', url: 'https://media.giphy.com/media/qMFhaq1B97abC/200.gif', tags: ['hollywood', 'movie', 'marvel', 'iron man', 'tony stark', 'dialogue', 'reaction', 'quote'] },
  { id: '18', title: 'Matrix Bullet Dodge', url: 'https://media.giphy.com/media/eIm673c3ZuNZu/200.gif', tags: ['hollywood', 'movie', 'matrix', 'action', 'dialogue', 'neo', 'quote'] },
  { id: '19', title: 'Star Wars Yoda Wisdom', url: 'https://media.giphy.com/media/8hMD9YakVza3452SpN/200.gif', tags: ['hollywood', 'movie', 'star wars', 'yoda', 'dialogue', 'quote'] },
  { id: '20', title: 'The Godfather Nod', url: 'https://media.giphy.com/media/GA1sKPOyG8eVa/200.gif', tags: ['hollywood', 'movie', 'godfather', 'dialogue', 'classic', 'respect', 'quote'] },
  { id: '21', title: 'Avengers Assemble', url: 'https://media.giphy.com/media/13m24aDFZ545bO/200.gif', tags: ['hollywood', 'movie', 'marvel', 'avengers', 'dialogue', 'action', 'quote'] },

  // Coding & Tech
  { id: '22', title: 'Developer Dancing', url: 'https://media.giphy.com/media/26n6WywJyh39n1pBu/200.gif', tags: ['coding', 'tech', 'developer', 'hacker', 'dance'] },
  { id: '23', title: 'Bugs in Production', url: 'https://media.giphy.com/media/YyKPbc5OOTSQE/200.gif', tags: ['coding', 'tech', 'bugs', 'developer', 'funny'] },
  { id: '24', title: 'Team High Five', url: 'https://media.giphy.com/media/3oEjHV0z8S7qUD2jd6/200.gif', tags: ['tech', 'reaction', 'teamwork', 'success', 'happy'] },
  { id: '25', title: 'Cat Typing Fast', url: 'https://media.giphy.com/media/JIX9t2j0ZTN9S/200.gif', tags: ['coding', 'tech', 'cat', 'typing', 'funny', 'meme'] },
];

const filterFallbackGifs = (searchQuery: string) => {
  const query = searchQuery.trim().toLowerCase();
  if (!query) return FALLBACK_GIFS;

  const words = query.split(/\s+/);
  const filtered = FALLBACK_GIFS.filter(gif => {
    const textToMatch = `${gif.title} ${gif.tags.join(' ')}`.toLowerCase();
    return words.some(w => textToMatch.includes(w));
  });

  return filtered.length > 0 ? filtered : FALLBACK_GIFS;
};

export const GifSearchModal: React.FC<GifSearchModalProps> = ({ onClose, onSelect }) => {
  const [query, setQuery] = useState('');
  const [gifs, setGifs] = useState<{ id: string; title: string; url: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const GIPHY_API_KEY = import.meta.env.VITE_GIPHY_API_KEY || '';
  const isValidKey = GIPHY_API_KEY && GIPHY_API_KEY !== 'dc6zaTOxFJmzC' && GIPHY_API_KEY !== 'YOUR_GIPHY_API_KEY';
  const gf = isValidKey ? new GiphyFetch(GIPHY_API_KEY) : null;

  const fetchGifs = async (searchQuery: string) => {
    setLoading(true);

    // If no valid API key is configured in .env, use local GiphyFetch fallback engine
    if (!gf) {
      setTimeout(() => {
        setGifs(filterFallbackGifs(searchQuery));
        setLoading(false);
      }, 100);
      return;
    }

    try {
      const { data } = searchQuery.trim()
        ? await gf.search(searchQuery, { limit: 30, rating: 'g' })
        : await gf.trending({ limit: 30, rating: 'g' });

      if (data && data.length > 0) {
        const formatted = data.map((item: any) => ({
          id: String(item.id),
          title: item.title,
          url: item.images.fixed_height?.url || item.images.original?.url,
        }));
        setGifs(formatted);
      } else {
        setGifs(filterFallbackGifs(searchQuery));
      }
    } catch (err) {
      setGifs(filterFallbackGifs(searchQuery));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGifs('');
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchGifs(query);
  };

  return createPortal(
    <div 
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-[9999] flex items-start justify-center pt-10 sm:pt-14 p-4 bg-slate-950/35 backdrop-blur-[2px] select-none overflow-y-auto"
    >
      <div className="w-full max-w-xl glass-panel p-6 rounded-3xl shadow-2xl flex flex-col max-h-[75vh] border border-white/10">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h3 className="text-base font-bold text-slate-100">Attach GIF & Memes</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2 mb-4">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Search GIFs, memes, cartoons, dialogues..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full text-xs bg-slate-900 border border-white/10 rounded-xl py-2 pl-9 pr-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* GIFs Grid Body */}
        <div className="flex-1 overflow-y-auto min-h-0 pr-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-48 gap-2 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-400 text-amber-400" />
              <span className="text-xs font-medium">Fetching GIFs & Memes...</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-2.5">
              {gifs.map((gif) => (
                <button
                  key={gif.id}
                  onClick={() => onSelect(gif.url)}
                  className="relative group rounded-xl overflow-hidden aspect-video bg-slate-900 border border-white/5 hover:border-indigo-500 hover:scale-[1.02] transition-all duration-150 cursor-pointer shadow-md"
                >
                  <img 
                    src={gif.url} 
                    alt="" 
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Help label */}
        <div className="mt-3 text-[10px] text-slate-500 text-center">
          Click any GIF or meme to attach it to your retrospective card.
        </div>
      </div>
    </div>,
    document.body
  );
};

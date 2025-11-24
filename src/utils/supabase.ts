import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config';

if (!SUPABASE_ANON_KEY) {
  console.warn('Supabase anon key is not configured. Likes feature will not work.');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY || '', {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

// Database types
export interface TrackLike {
  track_id: string;
  track_title: string | null;
  track_name: string | null;
  track_album: string | null;
  track_artist: string | null;
  track_details: Record<string, any> | null; // JSONB column (kept for backward compatibility, but we use separate columns now)
  likes_count: number;
  created_at: string;
  updated_at: string;
}

// Helper function to extract track details from track object
const extractTrackFields = (track: Record<string, any> | undefined) => {
  if (!track) {
    return {
      name: null,
      album: null,
      artist: null,
      title: null
    };
  }
  
  return {
    name: track.name || track.original_title || track.title || 'Unknown Track',
    album: track.album || 'Unknown Album',
    artist: track.artist || 'Unknown Artist',
    title: track.title || track.original_title || track.name || 'Unknown Track'
  };
};

// Likes service functions
export const likesService = {
  // Get likes count for a track (returns 0 if track doesn't exist)
  async getLikesCount(trackId: string): Promise<number> {
    try {
      const { data, error } = await supabase
        .from('track_likes')
        .select('likes_count')
        .eq('track_id', trackId)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('Error fetching likes:', error);
        return 0;
      }

      return data?.likes_count || 0;
    } catch (error) {
      console.error('Error fetching likes count:', error);
      return 0;
    }
  },

  // Increment likes for a track
  async incrementLikes(trackId: string, trackTitle?: string, trackDetails?: Record<string, any>): Promise<number> {
    try {
      // Extract track fields to separate columns
      const fields = extractTrackFields(trackDetails);
      
      // First, get current count
      const currentData = await supabase
        .from('track_likes')
        .select('likes_count, track_title, track_name, track_album, track_artist')
        .eq('track_id', trackId)
        .single();

      if (currentData.data) {
        // Update existing record
        const newCount = (currentData.data.likes_count || 0) + 1;
        const updateData: any = { 
          likes_count: newCount,
          updated_at: new Date().toISOString()
        };
        
        // Update track_title if provided and current title is null
        if (trackTitle && !currentData.data.track_title) {
          updateData.track_title = trackTitle;
        }
        
        // Update separate columns if provided and not already set
        if (trackDetails) {
          if (!currentData.data.track_name && fields.name) {
            updateData.track_name = fields.name;
          }
          if (!currentData.data.track_album && fields.album) {
            updateData.track_album = fields.album;
          }
          if (!currentData.data.track_artist && fields.artist) {
            updateData.track_artist = fields.artist;
          }
        }

        const { data: updateResult, error: updateError } = await supabase
          .from('track_likes')
          .update(updateData)
          .eq('track_id', trackId)
          .select()
          .single();

        if (updateError) {
          console.error('Error updating likes:', updateError);
          return newCount; // Return optimistic value
        }

        return updateResult?.likes_count || newCount;
      } else {
        // Insert new record with separate columns
        const { data: insertData, error: insertError } = await supabase
          .from('track_likes')
          .insert({
            track_id: trackId,
            track_title: trackTitle || fields.title || null,
            track_name: fields.name || null,
            track_album: fields.album || null,
            track_artist: fields.artist || null,
            likes_count: 1
          })
          .select()
          .single();

        if (insertError) {
          console.error('Error inserting likes:', insertError);
          return 1; // Return optimistic value
        }

        return insertData?.likes_count || 1;
      }
    } catch (error) {
      console.error('Error incrementing likes:', error);
      return 0;
    }
  },

  // Decrement likes for a track (ensures count doesn't go below 0)
  async decrementLikes(trackId: string): Promise<number> {
    try {
      // First, get current count
      const currentData = await supabase
        .from('track_likes')
        .select('likes_count')
        .eq('track_id', trackId)
        .single();

      if (!currentData.data) {
        return 0; // Track doesn't exist, return 0
      }

      const newCount = Math.max((currentData.data.likes_count || 0) - 1, 0);
      const { data, error } = await supabase
        .from('track_likes')
        .update({ 
          likes_count: newCount,
          updated_at: new Date().toISOString()
        })
        .eq('track_id', trackId)
        .select()
        .single();

      if (error) {
        console.error('Error decrementing likes:', error);
        return newCount; // Return optimistic value
      }

      return data?.likes_count || newCount;
    } catch (error) {
      console.error('Error decrementing likes:', error);
      return 0;
    }
  },

  // Upsert likes count (useful for batch operations)
  async upsertLikes(trackId: string, count: number): Promise<number> {
    try {
      const { data, error } = await supabase
        .from('track_likes')
        .upsert({
          track_id: trackId,
          likes_count: count,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'track_id'
        })
        .select()
        .single();

      if (error) {
        console.error('Error upserting likes:', error);
        return count;
      }

      return data?.likes_count || count;
    } catch (error) {
      console.error('Error upserting likes:', error);
      return count;
    }
  }
};


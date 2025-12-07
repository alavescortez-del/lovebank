import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { CoupleContextType, Couple, Profile, CoupleStats, CreateCoupleResponse } from '../types';
import { useAuth } from './AuthContext';

const CoupleContext = createContext<CoupleContextType | undefined>(undefined);

export const useCouple = () => {
  const context = useContext(CoupleContext);
  if (!context) {
    throw new Error('useCouple must be used within CoupleProvider');
  }
  return context;
};

export const CoupleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile } = useAuth();
  const [couple, setCouple] = useState<Couple | null>(null);
  const [partner, setPartner] = useState<Profile | null>(null);
  const [stats, setStats] = useState<CoupleStats | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchCoupleData = async (coupleId: string) => {
    try {
      setLoading(true);

      // Fetch couple info
      const { data: coupleData, error: coupleError } = await supabase
        .from('couples')
        .select('*')
        .eq('id', coupleId)
        .single();

      if (coupleError) throw coupleError;
      setCouple(coupleData);

      // Fetch partner
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .eq('couple_id', coupleId)
        .neq('id', profile?.id);

      if (profilesError) throw profilesError;
      if (profiles.length > 0) {
        setPartner(profiles[0]);
      }

      // Fetch stats
      const { data: statsData, error: statsError } = await supabase
        .from('couple_stats')
        .select('*')
        .eq('couple_id', coupleId)
        .single();

      if (statsError) throw statsError;
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching couple data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.couple_id) {
      fetchCoupleData(profile.couple_id);
    } else {
      setCouple(null);
      setPartner(null);
      setStats(null);
    }
  }, [profile?.couple_id]);

  const createCouple = async (): Promise<CreateCoupleResponse> => {
    try {
      const { data, error } = await supabase.rpc('create_couple', {
        user_id: profile?.id,
      });

      if (error) throw error;

      // Refresh data
      await fetchCoupleData(data[0].couple_id);

      return data[0];
    } catch (error) {
      console.error('Error creating couple:', error);
      throw error;
    }
  };

  const joinCouple = async (inviteCode: string): Promise<void> => {
    try {
      const { data, error } = await supabase.rpc('join_couple', {
        user_id: profile?.id,
        invite_code: inviteCode.toUpperCase(),
      });

      if (error) throw error;

      // Refresh data
      await fetchCoupleData(data);
    } catch (error) {
      console.error('Error joining couple:', error);
      throw error;
    }
  };

  const refreshCouple = async () => {
    if (profile?.couple_id) {
      await fetchCoupleData(profile.couple_id);
    }
  };

  return (
    <CoupleContext.Provider
      value={{
        couple,
        partner,
        stats,
        loading,
        createCouple,
        joinCouple,
        refreshCouple,
      }}
    >
      {children}
    </CoupleContext.Provider>
  );
};

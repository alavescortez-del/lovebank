// =====================================================
// DATABASE TYPES
// =====================================================

export interface Profile {
  id: string;
  username: string;
  couple_id: string | null;
  balance: number;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Couple {
  id: string;
  code_invite: string;
  experience: number;
  level: number;
  created_at: string;
}

export interface Transaction {
  id: string;
  couple_id: string;
  performer_id: string;
  amount: number;
  description: string;
  category: TransactionCategory;
  is_anonymous: boolean;
  created_at: string;
}

export interface Reward {
  id: string;
  couple_id: string;
  created_by: string;
  title: string;
  description: string | null;
  cost: number;
  category: RewardCategory;
  is_active: boolean;
  created_at: string;
}

export interface TransactionFeed extends Transaction {
  performer_username: string;
  performer_avatar: string | null;
}

export interface CoupleStats {
  couple_id: string;
  code_invite: string;
  experience: number;
  level: number;
  created_at: string;
  member_count: number;
  total_balance: number;
  total_transactions: number;
}

// =====================================================
// ENUMS & TYPES
// =====================================================

export type TransactionCategory = 'challenge' | 'reward_soft' | 'reward_spicy' | 'reward_hot';
export type RewardCategory = 'soft' | 'spicy' | 'hot';

// =====================================================
// API RESPONSE TYPES
// =====================================================

export interface CreateCoupleResponse {
  couple_id: string;
  invite_code: string;
}

export interface AuthUser {
  id: string;
  email: string;
  profile?: Profile;
}

// =====================================================
// CONTEXT TYPES
// =====================================================

export interface AuthContextType {
  user: AuthUser | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, username: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

export interface CoupleContextType {
  couple: Couple | null;
  partner: Profile | null;
  stats: CoupleStats | null;
  loading: boolean;
  createCouple: () => Promise<CreateCoupleResponse>;
  joinCouple: (inviteCode: string) => Promise<void>;
  refreshCouple: () => Promise<void>;
}

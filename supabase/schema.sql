-- =====================================================
-- LOVEBANK DATABASE SCHEMA
-- Application de défis et récompenses pour couples
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABLE: couples
-- Représente un couple lié par un code d'invitation
-- =====================================================
CREATE TABLE couples (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code_invite TEXT UNIQUE NOT NULL,
    experience INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour recherche rapide par code
CREATE INDEX idx_couples_code_invite ON couples(code_invite);

-- =====================================================
-- TABLE: profiles
-- Extension de auth.users avec les données métier
-- =====================================================
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT NOT NULL,
    couple_id UUID REFERENCES couples(id) ON DELETE SET NULL,
    balance INTEGER DEFAULT 0 CHECK (balance >= 0),
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour les recherches par couple
CREATE INDEX idx_profiles_couple_id ON profiles(couple_id);

-- =====================================================
-- TABLE: transactions
-- Historique de toutes les transactions (gains/dépenses)
-- =====================================================
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    couple_id UUID NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
    performer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL,
    description TEXT NOT NULL,
    category TEXT, -- 'challenge', 'reward_soft', 'reward_spicy', 'reward_hot'
    is_anonymous BOOLEAN DEFAULT FALSE, -- Pour les achats "mystère"
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour requêtes par couple et date
CREATE INDEX idx_transactions_couple_id ON transactions(couple_id);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);

-- =====================================================
-- TABLE: rewards
-- Récompenses personnalisées créées par les utilisateurs
-- =====================================================
CREATE TABLE rewards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    couple_id UUID NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
    created_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    cost INTEGER NOT NULL CHECK (cost > 0),
    category TEXT NOT NULL CHECK (category IN ('soft', 'spicy', 'hot')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour recherche par couple et catégorie
CREATE INDEX idx_rewards_couple_id ON rewards(couple_id);
CREATE INDEX idx_rewards_category ON rewards(category);

-- =====================================================
-- FUNCTION: Générer un code d'invitation unique
-- =====================================================
CREATE OR REPLACE FUNCTION generate_invite_code()
RETURNS TEXT AS $$
DECLARE
    chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; -- Exclut I, O, 0, 1 pour éviter confusion
    result TEXT := '';
    i INTEGER;
BEGIN
    FOR i IN 1..6 LOOP
        result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
    END LOOP;
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- FUNCTION: Créer un nouveau couple
-- =====================================================
CREATE OR REPLACE FUNCTION create_couple(user_id UUID)
RETURNS TABLE(couple_id UUID, invite_code TEXT) AS $$
DECLARE
    new_couple_id UUID;
    new_invite_code TEXT;
    max_attempts INTEGER := 10;
    attempt INTEGER := 0;
BEGIN
    -- Vérifier que l'utilisateur n'est pas déjà dans un couple
    IF EXISTS (SELECT 1 FROM profiles WHERE id = user_id AND couple_id IS NOT NULL) THEN
        RAISE EXCEPTION 'User already in a couple';
    END IF;

    -- Générer un code unique (avec retry en cas de collision)
    LOOP
        new_invite_code := generate_invite_code();
        EXIT WHEN NOT EXISTS (SELECT 1 FROM couples WHERE code_invite = new_invite_code);
        attempt := attempt + 1;
        IF attempt >= max_attempts THEN
            RAISE EXCEPTION 'Could not generate unique invite code';
        END IF;
    END LOOP;

    -- Créer le couple
    INSERT INTO couples (code_invite)
    VALUES (new_invite_code)
    RETURNING id INTO new_couple_id;

    -- Lier l'utilisateur au couple
    UPDATE profiles
    SET couple_id = new_couple_id
    WHERE id = user_id;

    RETURN QUERY SELECT new_couple_id, new_invite_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- FUNCTION: Rejoindre un couple avec un code
-- =====================================================
CREATE OR REPLACE FUNCTION join_couple(user_id UUID, invite_code TEXT)
RETURNS UUID AS $$
DECLARE
    target_couple_id UUID;
    member_count INTEGER;
BEGIN
    -- Vérifier que l'utilisateur n'est pas déjà dans un couple
    IF EXISTS (SELECT 1 FROM profiles WHERE id = user_id AND couple_id IS NOT NULL) THEN
        RAISE EXCEPTION 'User already in a couple';
    END IF;

    -- Trouver le couple
    SELECT id INTO target_couple_id
    FROM couples
    WHERE code_invite = invite_code;

    IF target_couple_id IS NULL THEN
        RAISE EXCEPTION 'Invalid invite code';
    END IF;

    -- Vérifier qu'il y a moins de 2 membres
    SELECT COUNT(*) INTO member_count
    FROM profiles
    WHERE couple_id = target_couple_id;

    IF member_count >= 2 THEN
        RAISE EXCEPTION 'Couple is already full';
    END IF;

    -- Lier l'utilisateur au couple
    UPDATE profiles
    SET couple_id = target_couple_id
    WHERE id = user_id;

    RETURN target_couple_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- FUNCTION: Ajouter une transaction et mettre à jour la balance
-- =====================================================
CREATE OR REPLACE FUNCTION add_transaction(
    p_couple_id UUID,
    p_performer_id UUID,
    p_amount INTEGER,
    p_description TEXT,
    p_category TEXT DEFAULT 'challenge',
    p_is_anonymous BOOLEAN DEFAULT FALSE
)
RETURNS UUID AS $$
DECLARE
    new_transaction_id UUID;
    new_balance INTEGER;
BEGIN
    -- Vérifier que le performer fait partie du couple
    IF NOT EXISTS (
        SELECT 1 FROM profiles
        WHERE id = p_performer_id AND couple_id = p_couple_id
    ) THEN
        RAISE EXCEPTION 'Performer is not part of this couple';
    END IF;

    -- Pour les dépenses, vérifier le solde
    IF p_amount < 0 THEN
        SELECT balance INTO new_balance FROM profiles WHERE id = p_performer_id;
        IF new_balance + p_amount < 0 THEN
            RAISE EXCEPTION 'Insufficient balance';
        END IF;
    END IF;

    -- Créer la transaction
    INSERT INTO transactions (couple_id, performer_id, amount, description, category, is_anonymous)
    VALUES (p_couple_id, p_performer_id, p_amount, p_description, p_category, p_is_anonymous)
    RETURNING id INTO new_transaction_id;

    -- Mettre à jour la balance
    UPDATE profiles
    SET balance = balance + p_amount
    WHERE id = p_performer_id;

    -- Ajouter de l'XP au couple (même pour les dépenses)
    UPDATE couples
    SET experience = experience + ABS(p_amount) / 10
    WHERE id = p_couple_id;

    RETURN new_transaction_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- TRIGGER: Auto-créer un profil lors de l'inscription
-- =====================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (id, username, balance)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
        0
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

-- =====================================================
-- TRIGGER: Update level based on experience
-- =====================================================
CREATE OR REPLACE FUNCTION update_couple_level()
RETURNS TRIGGER AS $$
DECLARE
    new_level INTEGER;
BEGIN
    -- Simple formula: level = floor(sqrt(experience / 100)) + 1
    new_level := FLOOR(SQRT(NEW.experience::float / 100)) + 1;

    IF new_level != NEW.level THEN
        NEW.level := new_level;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_experience_update
    BEFORE UPDATE OF experience ON couples
    FOR EACH ROW
    WHEN (NEW.experience != OLD.experience)
    EXECUTE FUNCTION update_couple_level();

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE couples ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can see their own profile and their partner's
CREATE POLICY "Users can view own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can view partner's profile"
    ON profiles FOR SELECT
    USING (
        couple_id IS NOT NULL
        AND couple_id IN (
            SELECT couple_id FROM profiles WHERE id = auth.uid()
        )
    );

CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id);

-- Couples: Members can view their couple
CREATE POLICY "Members can view their couple"
    ON couples FOR SELECT
    USING (
        id IN (
            SELECT couple_id FROM profiles WHERE id = auth.uid()
        )
    );

-- Transactions: Members can view couple's transactions
CREATE POLICY "Members can view couple transactions"
    ON transactions FOR SELECT
    USING (
        couple_id IN (
            SELECT couple_id FROM profiles WHERE id = auth.uid()
        )
    );

-- Rewards: Members can view and manage couple's rewards
CREATE POLICY "Members can view couple rewards"
    ON rewards FOR SELECT
    USING (
        couple_id IN (
            SELECT couple_id FROM profiles WHERE id = auth.uid()
        )
    );

CREATE POLICY "Members can create rewards"
    ON rewards FOR INSERT
    WITH CHECK (
        couple_id IN (
            SELECT couple_id FROM profiles WHERE id = auth.uid()
        )
        AND created_by = auth.uid()
    );

CREATE POLICY "Members can update their rewards"
    ON rewards FOR UPDATE
    USING (created_by = auth.uid());

-- =====================================================
-- VIEWS: Pour faciliter les requêtes
-- =====================================================

-- Vue pour le feed de transactions (avec infos du performer)
CREATE OR REPLACE VIEW transaction_feed AS
SELECT
    t.id,
    t.couple_id,
    t.performer_id,
    p.username as performer_username,
    p.avatar_url as performer_avatar,
    t.amount,
    t.description,
    t.category,
    t.is_anonymous,
    t.created_at
FROM transactions t
JOIN profiles p ON t.performer_id = p.id
ORDER BY t.created_at DESC;

-- Vue pour les stats du couple
CREATE OR REPLACE VIEW couple_stats AS
SELECT
    c.id as couple_id,
    c.code_invite,
    c.experience,
    c.level,
    c.created_at,
    COUNT(DISTINCT p.id) as member_count,
    COALESCE(SUM(p.balance), 0) as total_balance,
    (
        SELECT COUNT(*)
        FROM transactions t
        WHERE t.couple_id = c.id
    ) as total_transactions
FROM couples c
LEFT JOIN profiles p ON p.couple_id = c.id
GROUP BY c.id, c.code_invite, c.experience, c.level, c.created_at;

-- =====================================================
-- DONNÉES DE TEST (optionnel)
-- =====================================================
-- Décommentez pour ajouter des récompenses par défaut
/*
INSERT INTO couples (code_invite, experience, level) VALUES ('TEST01', 100, 2);

INSERT INTO profiles (id, username, couple_id, balance)
SELECT
    uuid_generate_v4(),
    'TestUser1',
    (SELECT id FROM couples WHERE code_invite = 'TEST01'),
    150;
*/

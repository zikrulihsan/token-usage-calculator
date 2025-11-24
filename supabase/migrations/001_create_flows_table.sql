-- Create flows table
CREATE TABLE IF NOT EXISTS public.flows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    total_transactions INTEGER NOT NULL DEFAULT 1,
    processes JSONB DEFAULT '[]'::jsonb,
    total_cost NUMERIC(12, 6),
    cost_per_transaction NUMERIC(12, 6),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on user_id for faster queries
CREATE INDEX IF NOT EXISTS idx_flows_user_id ON public.flows(user_id);

-- Create index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_flows_created_at ON public.flows(created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.flows ENABLE ROW LEVEL SECURITY;

-- Create policy to allow users to view their own flows
CREATE POLICY "Users can view their own flows"
    ON public.flows
    FOR SELECT
    USING (auth.uid() = user_id);

-- Create policy to allow users to insert their own flows
CREATE POLICY "Users can insert their own flows"
    ON public.flows
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Create policy to allow users to update their own flows
CREATE POLICY "Users can update their own flows"
    ON public.flows
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Create policy to allow users to delete their own flows
CREATE POLICY "Users can delete their own flows"
    ON public.flows
    FOR DELETE
    USING (auth.uid() = user_id);

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to call the function
CREATE TRIGGER update_flows_updated_at
    BEFORE UPDATE ON public.flows
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

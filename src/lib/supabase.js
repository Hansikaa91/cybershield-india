const noopQuery = {
  select: () => Promise.resolve({ data: [], error: null }),
  insert: () => Promise.resolve({ data: null, error: null }),
  update: () => Promise.resolve({ data: null, error: null }),
  delete: () => Promise.resolve({ data: null, error: null }),
  eq: () => noopQuery,
  single: () => Promise.resolve({ data: null, error: null }),
};

export const isSupabaseConfigured = false;

export const supabase = {
  from: () => noopQuery,
  functions: {
    invoke: () => Promise.resolve({ data: null, error: null }),
  },
  auth: {
    getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
  },
};

export default supabase;

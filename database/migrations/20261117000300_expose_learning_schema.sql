-- Expose only the protected learning schema through Supabase Data API.
-- Table grants and row-level security remain the authorization boundary.
alter role authenticator set pgrst.db_schemas = 'public, graphql_public, learning';

notify pgrst, 'reload config';

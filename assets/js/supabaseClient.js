// Supabase Client initialization
// CDN script <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
// sudah membuat window.supabase tersedia. File ini hanya menginisialisasi klien.

const SUPABASE_URL = 'https://zbprqmrojqroisycmwkg.supabase.co';

const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpicHJxbXJvanFyb2lzeWNtd2tnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEyMzEzODUsImV4cCI6MjA5NjgwNzM4NX0.eVsa_FQCzYYdmXAKz9b3zRB1rI0VvxO2uPmmRjrQToA';

// Inisialisasi supabase client dan ekspor ke window supabaseClient
// agar bisa diakses dari auth.js, login.js, register.js tanpa konflik deklarasi
window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
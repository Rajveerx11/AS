import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nzqhemsirmwplplkoaax.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im56cWhlbXNpcm13cGxwbGtvYWF4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcxNjk3NTIsImV4cCI6MjA4Mjc0NTc1Mn0.adaZQrvZuMv_FdTLe9n9g7EMm5DhHmf5vQxX_qqRdOI';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

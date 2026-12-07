const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://gttvhsraamuyammqhiqu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd0dHZoc3JhYW11eWFtbXFoaXF1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxMjQ5NjksImV4cCI6MjA5NTcwMDk2OX0.QfFwYZsJeHY5AEi4pTwe29454gM4hHUwddKhckT4Uf0';

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  console.log('Inspecting Supabase database schemas...');

  // Since RPC or raw SQL might be blocked, we can fetch one row from each table
  // and examine the keys of the returned object to see all column names!
  // If it's empty, we can try to insert a dummy row or check error messages.
  
  const tables = ['menu_categories', 'menu_items', 'gallery_photos', 'events', 'contact_submissions', 'reservations'];
  
  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('*').limit(1);
    console.log(`\n=== Table: ${table} ===`);
    if (error) {
      console.log('Error:', error);
    } else {
      console.log('Columns fetched:', data.length > 0 ? Object.keys(data[0]) : 'Empty table (cannot extract columns directly)');
    }
  }
}

check();

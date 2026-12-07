const Url = 'https://gttvhsraamuyammqhiqu.supabase.co/rest/v1/?apikey=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd0dHZoc3JhYW11eWFtbXFoaXF1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxMjQ5NjksImV4cCI6MjA5NTcwMDk2OX0.QfFwYZsJeHY5AEi4pTwe29454gM4hHUwddKhckT4Uf0';

async function run() {
  console.log('Fetching OpenAPI schema from Supabase...');
  try {
    const res = await fetch(Url);
    const data = await res.json();
    
    console.log('Tables discovered:', Object.keys(data.definitions || {}));
    
    // Print definitions for menu_categories and menu_items
    console.log('\n=== menu_categories columns ===');
    console.log(data.definitions.menu_categories ? data.definitions.menu_categories.properties : 'Not found');
    console.log('Required properties:', data.definitions.menu_categories ? data.definitions.menu_categories.required : 'None');

    console.log('\n=== menu_items columns ===');
    console.log(data.definitions.menu_items ? data.definitions.menu_items.properties : 'Not found');
    console.log('Required properties:', data.definitions.menu_items ? data.definitions.menu_items.required : 'None');

    console.log('\n=== gallery_photos columns ===');
    console.log(data.definitions.gallery_photos ? data.definitions.gallery_photos.properties : 'Not found');
    console.log('Required properties:', data.definitions.gallery_photos ? data.definitions.gallery_photos.required : 'None');

    console.log('\n=== events columns ===');
    console.log(data.definitions.events ? data.definitions.events.properties : 'Not found');
    console.log('Required properties:', data.definitions.events ? data.definitions.events.required : 'None');
  } catch (err) {
    console.error('Error:', err);
  }
}

run();

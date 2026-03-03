const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = "https://brwpfemavosirqmktdux.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJyd3BmZW1hdm9zaXJxbWt0ZHV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA0NzI5ODYsImV4cCI6MjA4NjA0ODk4Nn0.QjzdQBEr4Re8wZsvCp3qrddBkuiY2VjZe31I92isk1E";

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
    console.log("Checking columns...");
    // Try to select the specific columns we are trying to update
    const { data: selectData, error: selectError } = await supabase
        .from('concessions')
        .select('*')
        .limit(1);

    if (selectError) {
        console.error("Select Error (Schema Mismatch?):", selectError);
    } else {
        console.log("Columns verified successfully:", selectData ? "Yes" : "No data but query worked");
        if (selectData && selectData.length > 0) {
            console.log("Sample Data Clean:", selectData[0]);
            console.log("COLUMNS_LIST:");
            Object.keys(selectData[0]).forEach(col => console.log(" - " + col));
        }
    }
}

checkSchema();

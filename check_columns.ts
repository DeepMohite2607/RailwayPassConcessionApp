import { supabase } from './src/services/supabase'

async function checkColumns() {
    console.log("Checking 'concessions' table columns...")
    const { data, error } = await supabase
        .from('concessions')
        .select('*')
        .limit(1)

    if (error) {
        console.error('Error fetching concessions:', error)
    } else if (data && data.length > 0) {
        console.log('Concessions Columns:', Object.keys(data[0]))
    } else {
        console.log('No data in concessions table to check columns.')
    }
}

checkColumns()

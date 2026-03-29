export type Role = 'student' | 'admin';

export interface Profile {
    id: string;
    email: string;
    role: Role;
    full_name?: string;
    roll_number?: string;
    department?: string;
    year?: string;
    home_address?: string;
    nearest_station?: string;
    created_at?: string;
}

export interface Concession {
    id: string;
    student_id: string;
    from_station: string;
    to_station: string;
    class_type: string;
    duration: string;
    railway_line?: 'Western' | 'Central' | 'Harbour';
    last_pass_id?: string;
    last_pass_start_date?: string;
    last_pass_end_date?: string;
    status: 'pending' | 'approved' | 'rejected' | 'collected';
    remarks?: string;
    collection_room?: string;
    timeslot?: string;
    created_at: string;
    profiles?: Profile;
}

export interface Event {
    id: string;
    title: string;
    description?: string;
    image_url?: string;
    event_date?: string;
    created_at: string;
}

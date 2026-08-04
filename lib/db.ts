import { supabase } from './supabase';
import { Car } from './type';

/**
 * Fetches all available cars from your Supabase database.
 */
export async function getCars(): Promise<Car[]> {
  const { data, error } = await supabase
    .from('cars')
    .select('*')
    .eq('is_available', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching cars:', error);
    return [];
  }

  return data as Car[];
}

/**
 * Fetches only the booked/blocked dates for a specific car.
 * This calls our secure Database Function (RPC) so no customer personal data is exposed!
 */
export async function getBookedDatesForCar(carId: string): Promise<string[]> {
  const { data, error } = await supabase
    .rpc('get_booked_dates', { target_car_id: carId });

  if (error) {
    console.error('Error fetching booked dates:', error);
    return [];
  }

  // Map the table response to an array of simple date strings (YYYY-MM-DD)
  return (data as { booked_date: string }[]).map((item) => item.booked_date);
}
export async function getCarById(id: string): Promise<Car | null> {
  const { data, error } = await supabase
    .from('cars')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching car:', error);
    return null;
  }
  return data;
}
export interface Car {
  id: string;
  name: string;
  brand: string;
  type: string; // e.g., 'SUV', 'Sedan', 'Luxury'
  image_url: string;
  price_per_day: number;
  interior_images?:string[];
  transmission: 'Automatic' | 'Manual';
  fuel_type: 'Petrol' | 'Diesel' | 'Electric';
  seats: number;
  whatsapp_number: string; // The client's linked contact number
  is_available: boolean;
  created_at: string;
}

export interface Booking {
  id: string;
  car_id: string;
  customer_name: string;
  customer_email?: string;
  customer_whatsapp: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: 'confirmed' | 'cancelled' | 'blocked_manually';
  created_at: string;
}

-- TABLA DE HABITACIONES
CREATE TABLE rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  number TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Disponible',
  price DECIMAL NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- TABLA DE HUÉSPEDES
CREATE TABLE guests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  id_number TEXT,
  room_id UUID REFERENCES rooms(id),
  check_in DATE,
  check_out DATE,
  total_price DECIMAL,
  anticipo DECIMAL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- TABLA DE RESERVAS
CREATE TABLE reservations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  guest_id UUID REFERENCES guests(id) ON DELETE CASCADE,
  room_id UUID REFERENCES rooms(id) ON DELETE SET NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Confirmada',
  total_price DECIMAL NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- TABLA DE MANTENIMIENTO
CREATE TABLE maintenance_tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES rooms(id),
  description TEXT NOT NULL,
  status TEXT DEFAULT 'Pendiente',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- HABITAR RLS (Seguridad opcional por ahora)
-- ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Permitir lectura publica" ON rooms FOR SELECT USING (true);
-- Repetir para las demás tablas...

-- INSERTAR DATOS INICIALES (HABITACIONES)
INSERT INTO rooms (number, type, status, price) VALUES
('101', 'Individual', 'Disponible', 45),
('102', 'Doble', 'Ocupada', 75),
('103', 'Suite', 'Limpieza', 120),
('201', 'Dormitorio', 'Disponible', 25),
('202', 'Dormitorio', 'Mantenimiento', 25);

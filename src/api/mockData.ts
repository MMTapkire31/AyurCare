export const MOCK_USERS = [
  {
    username: 'patient1',
    password: 'test123',
    role: 'patient',
    name: 'Aditi Awate',
    email: 'aditi@test.com',
  },
  {
    username: 'admin1',
    password: 'admin123',
    role: 'admin',
    name: 'Dr. Abhaya Derle',
    email: 'abhaya@test.com',
  },
];

export const MOCK_THERAPIES = [
  {
    id: 1,
    name: 'Abhyanga',
    description: 'Full body oil massage that nourishes tissues and improves circulation.',
    duration_minutes: 60,
    price: 1500,
    icon: '💆',
  },
  {
    id: 2,
    name: 'Shirodhara',
    description: 'Warm oil poured on forehead for stress relief and mental clarity.',
    duration_minutes: 45,
    price: 2000,
    icon: '🫗',
  },
  {
    id: 3,
    name: 'Swedana',
    description: 'Herbal steam therapy for detoxification and joint pain relief.',
    duration_minutes: 30,
    price: 1000,
    icon: '🌿',
  },
  {
    id: 4,
    name: 'Basti',
    description: 'Medicated enema therapy for vata disorders and colon cleansing.',
    duration_minutes: 90,
    price: 2500,
    icon: '🏺',
  },
  {
    id: 5,
    name: 'Nasya',
    description: 'Nasal administration of medicated oils for sinus and headache.',
    duration_minutes: 30,
    price: 800,
    icon: '🌸',
  },
];

export const MOCK_APPOINTMENTS = [
  {
    id: 1,
    patient_name: 'Aditi Awate',
    therapy_name: 'Abhyanga',
    therapy_icon: '💆',
    scheduled_at: '2026-03-15 10:00',
    status: 'confirmed',
    notes: 'First session',
  },
  {
    id: 2,
    patient_name: 'Aditi Awate',
    therapy_name: 'Shirodhara',
    therapy_icon: '🫗',
    scheduled_at: '2026-03-18 11:30',
    status: 'pending',
    notes: 'Follow up',
  },
  {
    id: 3,
    patient_name: 'Mayuri Tapkire',
    therapy_name: 'Swedana',
    therapy_icon: '🌿',
    scheduled_at: '2026-03-20 09:00',
    status: 'completed',
    notes: 'Completed successfully',
  },
  {
    id: 4,
    patient_name: 'Ravi Sharma',
    therapy_name: 'Basti',
    therapy_icon: '🏺',
    scheduled_at: '2026-03-21 14:00',
    status: 'pending',
    notes: 'New patient',
  },
];

export const MOCK_PATIENTS = [
  {
    id: 1,
    name: 'Aditi Awate',
    age: 25,
    phone: '9876543210',
    therapies: 3,
    status: 'Active',
  },
  {
    id: 2,
    name: 'Mayuri Tapkire',
    age: 22,
    phone: '9123456780',
    therapies: 2,
    status: 'Active',
  },
  {
    id: 3,
    name: 'Ravi Sharma',
    age: 45,
    phone: '9988776655',
    therapies: 5,
    status: 'Active',
  },
  {
    id: 4,
    name: 'Priya Patil',
    age: 35,
    phone: '9871234560',
    therapies: 1,
    status: 'Inactive',
  },
];
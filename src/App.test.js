import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  localStorage.clear();
});

test('opens the child profile setup for a new device', () => {
  render(<App />);
  expect(screen.getByText(/tell us about the child/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument();
});

test('opens saved profiles when profiles are available', async () => {
  localStorage.setItem('safechild_profiles', JSON.stringify([{
    id: '1',
    name: 'Mia',
    age: '6 yrs',
    bodyType: 'Girl',
    disability: 'Autism Spectrum',
    communication: 'Limited Verbal',
    mobility: 'Fully Mobile',
    behavioral: 'None',
    allergies: '',
    guardianName: 'Ana',
    guardianPhone: '+63 900 000 0000',
  }]));

  render(<App />);
  expect(await screen.findByText('Mia')).toBeInTheDocument();
  expect(screen.getByText(/who is using safechild/i)).toBeInTheDocument();
});

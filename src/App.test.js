import { fireEvent, render, screen } from '@testing-library/react';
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

test('confirms guardian and local emergency calls separately', async () => {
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
    guardianPhone: '09171234567',
    emergencyPhone: '911',
  }]));

  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: /open my board/i }));
  fireEvent.click(screen.getByRole('button', { name: /call home/i }));

  expect(screen.getByText(/who do you want to call/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /call guardian: ana/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /call emergency: 911/i })).toBeInTheDocument();
});

import { fireEvent, render, screen } from '@testing-library/react';
import Dashboard from './Dashboard';

const profile = {
  name: 'Mia',
  bodyType: 'Girl',
};

const preferences = {
  language: 'en',
  voiceEnabled: true,
  largeText: false,
  highContrast: false,
  reducedMotion: false,
};

test('offers detailed clickable body regions', () => {
  render(<Dashboard profile={profile} triggerAction={jest.fn()} setShowResponderCard={jest.fn()} goBack={jest.fn()} preferences={preferences} updatePreference={jest.fn()} />);

  expect(screen.getByRole('button', { name: 'Select Left Eye' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Select Right Eye' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Select Left Hand' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Select Right Hand' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Select Left Knee' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Select Right Knee' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Select Left Toe' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Select Right Toe' })).toBeInTheDocument();
});

test('sends communication card messages through the emergency action flow', () => {
  const triggerAction = jest.fn();
  render(<Dashboard profile={profile} triggerAction={triggerAction} setShowResponderCard={jest.fn()} goBack={jest.fn()} preferences={preferences} updatePreference={jest.fn()} />);

  fireEvent.click(screen.getByRole('button', { name: /quiet place/i }));
  expect(triggerAction).toHaveBeenCalledWith('communication', expect.objectContaining({
    en: 'I need a quiet place, please.',
  }));
});

test('reports the selected anatomical side from the body image', () => {
  const triggerAction = jest.fn();
  render(<Dashboard profile={profile} triggerAction={triggerAction} setShowResponderCard={jest.fn()} goBack={jest.fn()} preferences={preferences} updatePreference={jest.fn()} />);

  fireEvent.click(screen.getByRole('button', { name: 'Select Left Hand' }));
  expect(triggerAction).toHaveBeenCalledWith('pain', 'Left Hand');
});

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

  expect(screen.getAllByRole('button', { name: 'Select Eye' })).toHaveLength(2);
  expect(screen.getAllByRole('button', { name: 'Select Hand' })).toHaveLength(2);
  expect(screen.getAllByRole('button', { name: 'Select Knee' })).toHaveLength(2);
  expect(screen.getAllByRole('button', { name: 'Select Toe' })).toHaveLength(2);
});

test('sends communication card messages through the emergency action flow', () => {
  const triggerAction = jest.fn();
  render(<Dashboard profile={profile} triggerAction={triggerAction} setShowResponderCard={jest.fn()} goBack={jest.fn()} preferences={preferences} updatePreference={jest.fn()} />);

  fireEvent.click(screen.getByRole('button', { name: /quiet place/i }));
  expect(triggerAction).toHaveBeenCalledWith('communication', expect.objectContaining({
    en: 'I need a quiet place, please.',
  }));
});

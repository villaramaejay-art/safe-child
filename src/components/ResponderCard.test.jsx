import { fireEvent, render, screen } from '@testing-library/react';
import ResponderCard, { buildEmergencyPayload } from './ResponderCard';

const profile = {
  name: 'Mia',
  age: '6 yrs',
  disability: 'Autism Spectrum',
  allergies: 'Peanuts',
  guardianName: 'Ana',
  guardianPhone: '09171234567',
  secondaryGuardianName: 'Ben',
  secondaryGuardianPhone: '09170000000',
  communication: 'Limited Verbal',
  mobility: 'Fully Mobile',
  behavioral: 'Fear of Strangers',
};

test('limits QR data to essential emergency details', () => {
  const payload = buildEmergencyPayload(profile, 'Avoid loud sounds.', 'Offer headphones.');

  expect(payload).toContain('Child: Mia');
  expect(payload).toContain('Guardian phone: 09171234567');
  expect(payload).toContain('Allergies: Peanuts');
  expect(payload).toContain('Approach: Avoid loud sounds.');
  expect(payload).not.toContain('Autism Spectrum');
  expect(payload).not.toContain('Ben');
});

test('asks for guardian approval before printing the wallet card', () => {
  const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(false);
  const printSpy = jest.spyOn(window, 'print').mockImplementation(() => {});
  render(<ResponderCard showResponderCard setShowResponderCard={jest.fn()} profile={profile} triggerAction={jest.fn()} />);

  fireEvent.click(screen.getByRole('button', { name: /print child id/i }));
  expect(confirmSpy).toHaveBeenCalled();
  expect(printSpy).not.toHaveBeenCalled();

  confirmSpy.mockReturnValue(true);
  fireEvent.click(screen.getByRole('button', { name: /print child id/i }));
  expect(printSpy).toHaveBeenCalled();
});

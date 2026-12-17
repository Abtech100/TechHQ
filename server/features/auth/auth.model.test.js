const User = require('./auth.model');

describe('User profile projections', () => {
  test('public profiles do not expose private account fields', () => {
    const user = new User({
      name: 'Public User',
      email: 'public@example.com',
      password: 'Password123',
      followers: [],
      following: []
    });

    const profile = user.getPublicProfile();
    expect(profile).not.toHaveProperty('email');
    expect(profile).not.toHaveProperty('password');
    expect(profile.name).toBe('Public User');
  });
});

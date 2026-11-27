module.exports = {
  'src/**/*.{ts,tsx}': ['eslint --fix', () => 'npm run typecheck'],
  '{src,public}/**/*.scss': 'stylelint --fix',
};

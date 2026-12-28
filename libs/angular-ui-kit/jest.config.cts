module.exports = {
  displayName: 'angular-ui-kit',
  preset: '../../jest.preset.js',
  globalSetup: '<rootDir>/jest.global-setup.mjs',
  setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],
  // An axe audit takes up to 2 s alone and several times that with every worker busy: Jest's 5 s
  // stopped other audits in each full run. A test that hangs still ends, after 30 s.
  testTimeout: 30_000,
  coverageDirectory: '../../coverage/libs/angular-ui-kit',
  transform: {
    '^.+\\.(ts|mjs|js|html)$': [
      'jest-preset-angular',
      {
        tsconfig: '<rootDir>/tsconfig.spec.json',
        stringifyContentPathRegex: '\\.(html|svg)$',
      },
    ],
  },
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$)'],
  snapshotSerializers: [
    'jest-preset-angular/build/serializers/no-ng-attributes',
    'jest-preset-angular/build/serializers/ng-snapshot',
    'jest-preset-angular/build/serializers/html-comment',
  ],
};

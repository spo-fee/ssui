const common = {
  clearMocks: true,
  testEnvironment: 'jsdom',
  testPathIgnorePatterns: ['/node_modules/', '/lib/', '/es/', '/dist/'],
  transform: {
    '^.+\\.[tj]sx?$': [
      'ts-jest',
      { tsconfig: { ...require('./tsconfig.json').compilerOptions, allowJs: true } },
    ],
  },
};

module.exports = {
  coverageDirectory: 'test/coverage',
  collectCoverage: true,
  coveragePathIgnorePatterns: common.testPathIgnorePatterns,
  // Next.js 会扩展 React 全局类型，需隔离 ts-jest 的编译上下文。
  projects: [
    {
      ...common,
      displayName: 'ssui',
      testPathIgnorePatterns: [...common.testPathIgnorePatterns, '/packages/ec-hooks/'],
    },
    {
      ...common,
      displayName: 'ec-hooks',
      roots: ['<rootDir>/packages/ec-hooks'],
    },
  ],
};

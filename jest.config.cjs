/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  transform: {
    // ტესტებისთვის TypeScript CommonJS-ად კომპილირდება, რომ Jest-მა წაიკითხოს
    '^.+\\.ts$': ['ts-jest', { tsconfig: { module: 'commonjs', esModuleInterop: true, types: ['jest'] } }],
  },
};
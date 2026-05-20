module.exports = {
  default: {
    requireModule: ['ts-node/register'],
    require: [
      'test/automated/support/hooks.ts',
      'test/automated/step-definitions/**/*.ts',
    ],
    format: ['progress-bar'],
    features: ['test/automated/features/**/*.feature'],
    publishQuiet: true,
  },
};

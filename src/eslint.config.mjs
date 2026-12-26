import globals from 'globals';
export default [{ files: ['*.js'], ignores: ['bundle*.js', 'vendor*.js'], languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...globals.browser, ...globals.node } }, linterOptions: { reportUnusedDisableDirectives: false }, rules: { 'no-undef': 'error' } }];

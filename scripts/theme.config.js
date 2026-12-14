module.exports = {
    baseFile: 'theme/system24.theme.css',
    // public defaults; the base theme and every flavor must declare the same variables
    defaultsFile: 'src/main.css',
    buildFile: 'build/system24.css',
    buildImport: "@import url('https://cdn.jsdelivr.net/gh/aflbos/system24@2/build/system24.css');",
    displayName: 'system24',
    sourceFiles: [
        'main.css',
        'ascii.css',
        'colors.css',
        'panel-labels.css',
        'spotify-bar.css',
        'unrounding.css',
    ],
};

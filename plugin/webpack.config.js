const path = require('path');
const Dotenv = require('dotenv-webpack');

module.exports = {
    entry: './toolbar.js',
    output: {
        filename: 'YourInclusion.js',
        path: path.resolve(__dirname, 'dist'),
        library: 'YourInclusion',
        libraryTarget: 'umd',
    },
    module: {
        rules: [
            {
                test: /\.css$/,
                use: ['style-loader', 'css-loader'],
            },
        ],
    },
    plugins: [
        new Dotenv({
            path: `./.env.${process.env.NODE_ENV}`, // Load different .env files based on NODE_ENV
        }),
    ],
    mode: process.env.NODE_ENV || 'development',
};

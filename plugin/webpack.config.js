const path = require('path');
const Dotenv = require('dotenv-webpack');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = {
    entry: './toolbar.js',
    output: {
        filename: 'YourInclusion.js',
        path: path.resolve(__dirname, 'dist'), // Only one 'dist'
        library: 'YourInclusion',
        libraryTarget: 'umd',
    },
    module: {
        rules: [
            {
                test: /\.css$/,
                use: [MiniCssExtractPlugin.loader, 'css-loader'], // Extracts CSS into a separate file
            },
            {
                test: /\.(ttf|woff|woff2|eot|otf)$/,
                type: 'asset/resource',
                generator: {
                    filename: 'assets/[name][ext]', // Keeps original font names
                },
            },
        ],
    },
    plugins: [
        new Dotenv({
            path: `./.env.${process.env.NODE_ENV}`, // Load different .env files based on NODE_ENV
        }),
        new MiniCssExtractPlugin({
            filename: 'toolbar.css', // Extracted CSS file
        }),
        new CopyWebpackPlugin({
            patterns: [
                { from: 'assets', to: 'assets' }, // Keeps assets inside 'dist/assets' without renaming
            ],
        }),
    ],
    mode: process.env.NODE_ENV || 'development',
};

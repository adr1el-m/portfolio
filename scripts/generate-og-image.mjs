#!/usr/bin/env node
// Build the portfolio link preview locally, without a running preview server.
import sharp from 'sharp';
import path from 'node:path';

const dir = path.resolve(import.meta.dirname, '..', 'public', 'images');
const output = path.join(dir, 'portfolio-preview.jpg');
const portrait = await sharp(path.join(dir, 'portrait/adriel-800.webp'))
  .resize(560, 700).grayscale().png().toBuffer();
const type = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="shade">
      <stop offset="0" stop-color="#05070b"/>
      <stop offset=".38" stop-color="#05070b" stop-opacity=".82"/>
      <stop offset=".72" stop-color="#05070b" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="base" x2="0" y2="1">
      <stop offset=".68" stop-color="#07090d" stop-opacity="0"/>
      <stop offset="1" stop-color="#07090d"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#shade)"/>
  <rect width="1200" height="630" fill="url(#base)"/>
  <g fill="#f8f9fa">
    <text x="72" y="314" font-family="Times New Roman,serif" font-size="94" letter-spacing="-4">Adriel Magalona</text>
    <text x="77" y="379" font-family="Helvetica Neue,Arial,sans-serif" font-size="32" fill="#c5d5e7">Full-stack developer in Metro Manila</text>
    <text x="77" y="563" font-family="Helvetica Neue,Arial,sans-serif" font-size="24" fill="#c5d5e7">adrielmagalona.com</text>
  </g>
</svg>`);
const layer = await sharp({create:{width:1200,height:770,channels:4,background:'#0000'}})
  .composite([{input:portrait, left:623,top:50}]).png().toBuffer();
const cropped = await sharp(layer).extract({left:0,top:0,width:1200,height:630}).png().toBuffer();
await sharp(path.join(dir,'horizon.webp')).resize(1200,630,{fit:'fill'})
  .composite([{input:cropped},{input:type}]).jpeg({quality:90,mozjpeg:true}).toFile(output);
console.log('Generated', output);

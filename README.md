# Createcolor

PROJECT: Interactive Drawing & Colouring Book Website

ROLE

Act as a professional full-stack web developer and UI/UX designer. Build a fully functional, interactive online Drawing and Colouring Book website for children and students.

1. MAIN OBJECTIVE

Create a beautiful digital colouring book where users can:

Open black-and-white drawing pages.

Colour different areas of drawings.

Draw freely using a paintbrush.

Use an eraser to correct mistakes.

Save their completed artwork.

Download drawings as PNG images.

Print colouring pages.

2. FIRST DRAWING PAGE — UPLOADED IMAGE

Use the uploaded Doraemon line-art image as the first drawing-book page.

Important requirements:

Preserve the original drawing and its proportions.

Maintain clean black outlines.

Keep the background white.

Make the image fit properly inside the drawing canvas.

Do not stretch, crop, distort, or blur the image.

Make the black outlined regions colourable.

Preserve the original outlines above the applied colours.

Make sure colours do not accidentally cover the black outlines.

The first page should be titled: "Doraemon – My Colouring Page".

3. DRAWING EDITOR

Create a professional drawing workspace with:

Colouring Tools

Paint bucket / fill tool.

Freehand paintbrush.

Eraser.

Colour picker.

Custom HEX colour input.

Adjustable brush size.

Undo and redo buttons.

Clear canvas button.

Colour Palette

Include:

Red

Blue

Green

Yellow

Orange

Pink

Purple

Brown

Black

White

Custom colours.

Users should also be able to select any colour using a colour wheel.

4. WEBSITE LAYOUT

Navigation Bar

Website logo: Creative Colouring Book

Home

Drawing Pages

My Artwork

About

Main Homepage

Display a welcoming heading:

"Welcome to Your Creative World!"

Subtitle:
"Pick a drawing, choose your favourite colours, and bring your imagination to life."

Show the Doraemon drawing as the featured first colouring page.

Add a prominent "Start Colouring" button.

Drawing Workspace

Use a two-panel layout:

LEFT PANEL:

Colour palette

Brush tool

Eraser

Fill tool

Brush size

Undo / Redo

RIGHT PANEL:

Large drawing canvas

Save artwork

Download PNG

Print drawing

Reset page

5. ADDITIONAL FEATURES

Allow users to upload their own black-and-white drawings.

Automatically fit uploaded drawings into the canvas.

Allow multiple colouring pages.

Create a gallery of completed artworks.

Save artwork locally using browser storage.

Add a dark/light theme toggle.

Make the interface responsive for desktop, tablets and mobile phones.

6. DESIGN STYLE

Create a modern, colourful, child-friendly interface.

Visual direction:

Soft pastel background.

Rounded cards and buttons.

Smooth hover animations.

Clean typography.

Colourful illustrations.

Comfortable spacing.

Simple navigation.

Professional application-like appearance.

Avoid excessive animations or clutter.

7. TECHNICAL REQUIREMENTS

Use:

React

HTML5

CSS3

JavaScript

HTML Canvas API

Use suitable libraries only when genuinely necessary.

The colouring system must be functional, not just decorative.

Technical priorities:

Accurate colour filling inside enclosed regions.

Preserve black outlines.

Smooth freehand drawing.

Reliable undo and redo.

Correct PNG export.

High-quality printing.

Responsive design.

For the paint bucket tool, implement a proper flood-fill algorithm with boundary detection and tolerance so that colours remain within enclosed drawing regions.

8. IMPORTANT INSTRUCTIONS

Build the complete working website, not just a homepage mockup.

Do not use placeholder buttons.

Every visible tool must perform its intended function.

Do not replace the uploaded Doraemon image with a random image.

Keep the original uploaded drawing as the first colouring page.

Organise the code into reusable React components.

Handle errors properly.

Test the drawing, colouring, saving, downloading and printing features.

Do not leave unfinished functionality.

FINAL RESULT

Deliver a fully functional online drawing and colouring book where a user can open the Doraemon page, select any colour, fill individual regions, draw manually, undo mistakes and download their finished artwork.

The website should feel like a real interactive digital colouring book application, not a static image gallery.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://createcolor.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f10c7bdb-18e5-582e-b2ef-bcd153749192).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

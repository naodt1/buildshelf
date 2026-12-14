# Buildshelf design

## Visual identity

The amber mark shows three books on a shelf. Set the wordmark in lowercase Archivo, weight 800. Use Buildshelf in prose.

Use the shared theme in `src/app/globals.css`. The canvas is near black (#0b0b0c), raised panels are charcoal (#18181a) and primary text is off-white (#faf9f7). Use amber (#ffbf24) for primary actions, the selected item and the brand. Set black text on amber. Project artwork keeps its own colors.

## Typography and layout

Use Archivo with tight, bold headings, normal sentence case and short labels. Reserve monospace for commands and code. Use a single main action per group. Put secondary details in the project page or setup section. Keep Ship or skip available in navigation.

## Project covers

Show public projects on the homepage. Each book opens the build and identifies its author. A screenshot takes priority over the illustrated demo editions in `public/book-art.webp`. Otherwise, show a mark from the project’s stack or a code icon. Render the title as live text. Show the author on the community shelf. Reuse the artwork in Explore and project details.

## Interaction

Books settle onto the shelf, lift and face the reader on hover or focus, and shift when browsed. Keep browsing manual. Preserve keyboard, swipe and direct selection controls. Motion stops when the visitor prefers reduced motion. Use visible focus rings and a clear pressed state on controls.

## Builder shelves

Show every visible build in shelf rows on the profile and My shelf. Two books fit across a phone, three across a tablet and four on desktop. Center small collections and mark private builds for their owner. Use compact clickable logos for the AI tools and tech stack. Give each a name for screen readers and link it to filtered Explore results. Only display tokens burned when the builder has provided a total.

## Shared navigation and forms

Use the same header and footer on the landing page and in the app. Keep the four destinations visible on mobile, with the current page underlined in amber. Reserve the top right for sign-in and account actions. Use plain underlined tabs for filters. On the new build page, show the live book cover using the same artwork as the shelf. Keep the visibility setting explicit.

Show the setup instructions for one Claude client at a time. Display a masked command after a token is created and copy the full command only on request.

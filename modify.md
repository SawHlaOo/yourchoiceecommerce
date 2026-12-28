---
name: yourchoice-hairstyle-gallery
description: Redesign YourChoiceCommerce into a polished, Pinterest-inspired hairstyle discovery and hair-product shopping experience while preserving the existing ecommerce storefront and adding complete admin management for hairstyle content and product associations.
---

# YourChoiceCommerce — Hairstyle Discovery & Commerce Skill

## Purpose

Use this skill when modifying the existing YourChoiceCommerce application:

- Production reference: https://yourchoicecommerce.vercel.app/
- Primary goal: add a visually rich, Pinterest-inspired gallery for men's haircuts and hairstyles.
- Each hairstyle should show the hair products that suit it directly on the image/card as compact badges. Example: a Slick Back image can display a **Pomade** badge.
- Do **not** create a separate detail-view page for every hairstyle. Discovery should happen in the gallery itself.
- Preserve the existing product-selling experience. This is an enhancement to the current ecommerce application, not a replacement or a redesign that removes the shop.
- Include the complete admin-side workflow for managing hairstyles and their associated products.
- Prioritize excellent UI/UX, visual quality, responsiveness, accessibility, and performance.

## Non-negotiable requirements

1. **Inspect before changing anything.**
   - Inspect the repository, package scripts, framework, routing, styling system, component conventions, authentication, database schema, API patterns, image handling, and existing admin dashboard.
   - Inspect the deployed website as a visual reference where possible.
   - Identify the current homepage, product listing, product detail, cart, checkout, account, and admin flows.
   - Do not assume a framework, database, ORM, or folder structure. Follow what the repository actually uses.
   - Write a short implementation plan before making broad changes.

2. **Protect existing commerce functionality.**
   - Do not delete, replace, rename destructively, or break existing products, product categories, product detail pages, cart, checkout, authentication, order management, payment integrations, or admin product management.
   - Keep existing selling products discoverable and purchasable.
   - Reuse existing product cards, product data, product routes, and design tokens when appropriate.
   - Do not create duplicate product records just to display a product on a hairstyle card.
   - Avoid destructive database migrations. Prefer additive, backward-compatible schema changes.

3. **Gallery-first hairstyle discovery.**
   - Build a Pinterest-inspired, responsive masonry or staggered grid gallery.
   - Use image-led cards with varied natural image heights; avoid making every image look like a generic equal-height ecommerce product tile.
   - Keep the gallery on a collection/listing experience. No individual hairstyle detail page is required.
   - Do not route a hairstyle card to a newly invented detail page.
   - A card may have lightweight interactions such as save/favorite, hover actions, or product badge links, provided they do not interrupt browsing.
   - If the project already has a favorites/saved-items system, reuse it rather than creating a competing system.

4. **Product suitability badges on hairstyle cards.**
   - Display one or more compact badges overlaid on or immediately associated with each hairstyle image.
   - Example: `Slick Back` image → `Pomade` badge.
   - Other possible product types include `Sea Salt Spray`, `Clay`, `Wax`, `Texture Powder`, `Hair Spray`, and `Shampoo`, but only show products that are actually associated with that hairstyle in the data.
   - Badges must be legible over photos, have sufficient contrast, and not obscure the haircut.
   - Make badges interactive where practical: clicking a badge should navigate to the existing relevant product/category listing or product page. Use existing routes and real product records.
   - If several products suit a hairstyle, show a restrained number of badges and a clear `+N` overflow indicator rather than covering the image with pills.
   - Do not imply a product is available, suitable, or in stock unless the underlying product data supports that claim.
   - The badge label should be the product's real type/category or a concise product name, not an invented product.

5. **Admin-side content management is required.**
   - Add hairstyle management to the existing admin area and follow its navigation, authorization, layout, form, table, validation, and notification patterns.
   - Admins must be able to:
     - View/search/filter the hairstyle collection.
     - Create a hairstyle.
     - Edit a hairstyle.
     - Publish/unpublish or activate/deactivate a hairstyle.
     - Feature/unfeature a hairstyle.
     - Upload/select/replace its image using the project's existing media workflow.
     - Assign and remove existing products that suit the hairstyle.
     - Set its display name, slug if the project uses slugs, category/style tags, short caption, image alt text, and sort/featured order where appropriate.
     - Delete or archive a hairstyle with a confirmation step and safe handling of linked records.
   - Admins must be able to manage the product associations without creating duplicate products.
   - Validate required fields and image requirements. Show actionable validation and save errors.
   - Protect all admin APIs/actions server-side. Hiding admin UI is not authorization.
   - Follow the existing role/permission system. Do not weaken or bypass authentication.

## Experience and information architecture

### Customer-facing navigation

Integrate hairstyle discovery into the existing storefront navigation without removing the current Shop / Products experience.

Suggested navigation label: **Hairstyles** or **Style Inspiration**. Choose the wording that best matches the current brand voice.

Suggested page structure:

1. Existing site header and navigation.
2. A compact, editorial hero introducing hairstyle inspiration.
3. Search and filter controls.
4. Pinterest-style hairstyle gallery.
5. Existing product-selling sections and routes remain available.
6. Existing footer.

Do not force a new homepage structure if the current homepage already has a strong information hierarchy. Integrate the gallery in the most natural place and retain the shop as a first-class destination.

### Gallery controls

Provide useful controls without overwhelming the page:

- Search by hairstyle name.
- Filter by hairstyle category or tags (for example: Slick Back, Middle Part, Textured, Fringe, Fade, Curly, Short, Medium, Long).
- Optional filter by associated product type.
- Optional sort such as Featured, Newest, or A–Z if the existing data supports it.
- A clear reset-filters action.
- Empty state with a helpful message and a way to clear filters.
- Loading skeletons and error/retry states.
- Preserve filters in the URL query string if that matches the application's routing conventions and is practical.

Do not invent a large filter system that makes a small collection difficult to use. Start with the smallest useful set.

### Hairstyle card design

Each card should prioritize the photo and quick recognition:

- High-quality, properly cropped hairstyle photography.
- Responsive image aspect ratios and masonry/staggered heights.
- Rounded corners and restrained shadows/borders consistent with the brand.
- Hairstyle name and optional concise caption.
- Product-type badges associated with the hairstyle.
- Optional save action if supported by existing account/favorites functionality.
- Subtle hover/focus treatment on desktop; clear tap affordances on mobile.
- Avoid excessive text, giant buttons, and overlays that hide the haircut.
- Use a sensible fallback image or placeholder when an image is missing.

The user should understand the haircut and its recommended product types without opening another page.

### Visual direction

Aim for a premium, modern men's grooming and fashion editorial feel:

- Strong typography hierarchy.
- Generous spacing and intentional alignment.
- High-quality photography as the main visual element.
- Neutral, sophisticated surfaces with restrained accent colors based on the existing brand.
- Consistent radii, shadows, borders, and spacing.
- Clear contrast and readable text.
- Consistent light/dark behavior if the existing application supports themes.
- Avoid generic dashboard aesthetics on the customer-facing gallery.
- Avoid unnecessary gradients, excessive glassmorphism, too many pills, and decorative UI that competes with the photos.

Do not blindly copy Pinterest branding or its exact interface. Use the masonry discovery pattern as inspiration while maintaining YourChoiceCommerce's identity.

## Data model and relationships

First inspect the existing schema and product model. Implement the smallest additive model that fits the current architecture.

A hairstyle record will generally need fields equivalent to:

- `id`
- `name`
- `slug` (only if the application uses slugs)
- `imageUrl` or the existing media relation
- `imageAlt`
- `caption` (optional short text)
- `category` or existing taxonomy relation
- `tags` (use the project's established approach)
- `isActive` / `isPublished`
- `isFeatured`
- `sortOrder`
- `createdAt`
- `updatedAt`

A hairstyle can be associated with multiple existing products, and a product can suit multiple hairstyles. Prefer a many-to-many relationship when consistent with the existing ORM/database:

- Hairstyle
- Product
- HairstyleProduct (join table), if required by the ORM

The join table may include an optional display order or recommendation label, but do not duplicate product names, prices, inventory, or descriptions into the association record.

Important data rules:

- Reference existing product IDs.
- Respect product active/published status and availability rules.
- Avoid orphaned associations.
- Use database constraints and indexes where appropriate.
- Validate IDs on the server.
- Handle deletion/archive behavior deliberately.
- Do not expose unpublished hairstyles to public users.
- Do not expose admin-only fields in public API responses.

## API and application behavior

Follow existing API conventions. Reuse existing service/repository patterns and validation libraries.

Implement the equivalent of these operations, adapted to the current codebase:

### Public
- List published hairstyles.
- Search/filter published hairstyles.
- Return associated product information needed for badges and links.
- Return only safe, necessary product fields.
- Paginate or progressively load results if the collection can grow.

### Admin
- List all hairstyles, including unpublished entries.
- Create hairstyle.
- Update hairstyle.
- Publish/unpublish.
- Feature/unfeature.
- Assign/unassign existing products.
- Delete/archive with safe relationship handling.

Security and correctness:

- Validate and sanitize all incoming data.
- Enforce admin permissions on every protected server operation.
- Do not trust client-provided role values, product prices, stock, or product names.
- Avoid N+1 database queries; fetch associations efficiently.
- Use transactions for multi-step writes where appropriate.
- Return consistent errors that the UI can present.
- Keep public endpoints read-only unless the existing architecture explicitly requires otherwise.

## Product discovery and conversion

The hairstyle gallery should help customers discover relevant products without turning every card into a hard-sell advertisement.

- Product badges should link to the existing product page or relevant product category.
- If the existing app supports add-to-cart from cards, it may be used where it fits naturally; do not build a second cart flow.
- Preserve product pricing, stock, variants, and cart rules from the existing commerce implementation.
- Do not create fake product prices or mock availability in production UI.
- Keep a clear path from hairstyle inspiration to the existing shop.
- Consider a restrained section such as "Shop the look" only if it can be powered by real associated products and does not require a hairstyle detail page.

## Responsive behavior

Test at minimum:

- Small mobile: 320–375 px.
- Typical mobile: 390–430 px.
- Tablet: 768 px.
- Desktop: 1280 px.
- Wide desktop: 1440 px and above.

Requirements:

- Masonry/grid columns adapt naturally to screen width.
- No horizontal overflow.
- Product badges remain readable and tappable.
- Filters are usable on mobile; use a compact toolbar or accessible drawer/sheet if appropriate.
- Header/navigation remains usable.
- Images preserve their intended crop and do not cause layout shifts.
- Admin tables/forms remain usable on smaller screens.

## Accessibility

- Use semantic landmarks and heading order.
- Use buttons for actions and links for navigation.
- Give every meaningful image descriptive alt text; decorative images should use empty alt text.
- Ensure keyboard navigation and visible focus states.
- Ensure badge text and controls meet contrast requirements.
- Do not rely on color alone to communicate state.
- Provide accessible names for icon-only controls.
- Ensure filter controls have labels and announce result updates where appropriate.
- Respect reduced-motion preferences.

## Performance and reliability

- Use the framework's existing image optimization solution.
- Set image dimensions or aspect ratios to reduce layout shift.
- Lazy-load off-screen gallery images; prioritize only the above-the-fold hero/first visible images.
- Use responsive image sizes and modern formats when supported.
- Avoid loading every full-resolution image at once.
- Debounce search if it triggers network requests.
- Keep filters responsive and avoid unnecessary rerenders.
- Use pagination/infinite loading only if appropriate; if infinite loading is used, provide a usable fallback and preserve keyboard/accessibility behavior.
- Avoid adding large dependencies for a masonry layout if CSS columns/grid can meet the requirement.
- Keep bundle size and API payloads reasonable.
- Add useful error handling and logging consistent with the project.

## Admin UX details

The admin experience should feel like a natural extension of the existing dashboard.

Recommended form sections:

1. **Basic information** — name, slug if applicable, caption.
2. **Media** — image upload/selection, preview, alt text.
3. **Classification** — category and tags.
4. **Recommended products** — searchable multi-select using existing products, with product name, thumbnail, and type/category where available.
5. **Publishing** — draft/published, featured, sort order.

Admin list view should include:

- Thumbnail.
- Hairstyle name.
- Category/tags.
- Number of associated products.
- Publication status.
- Featured status.
- Updated date if available.
- Edit and safe delete/archive actions.

Include loading, empty, validation, success, and failure states. Prevent accidental double submission. Confirm destructive actions. Do not expose this management interface to non-admin users.

## Implementation workflow

Work in this order:

1. **Audit**
   - Inspect the whole relevant application structure.
   - Identify existing product, media, authentication, admin, routing, and design-system implementations.
   - Run the existing app and tests if possible.
   - Record constraints and potential regression risks.

2. **Plan**
   - Propose the smallest architecture changes.
   - Identify schema changes, API changes, routes, components, and admin changes.
   - Confirm that the existing shop and checkout remain untouched unless integration requires a minimal compatible change.

3. **Data and backend**
   - Add the hairstyle model and product association using a safe migration.
   - Implement public read and admin CRUD operations.
   - Add server-side authorization and validation.
   - Test association behavior and publication visibility.

4. **Admin**
   - Add hairstyle list and create/edit management.
   - Add image/media handling and product association controls.
   - Test authorization and CRUD flows.

5. **Customer gallery**
   - Add navigation entry and gallery route/page.
   - Build responsive masonry cards, badges, search, and filters.
   - Link badges to existing product routes.
   - Keep the existing shop navigation and purchase flows intact.

6. **Polish**
   - Add loading, empty, error, and responsive states.
   - Review typography, spacing, image crops, badge placement, and hover/focus states.
   - Check mobile and desktop behavior.

7. **Regression testing**
   - Run lint, typecheck, unit tests, integration tests, and production build using the scripts that actually exist in the repository.
   - Test existing product browsing, product details, cart, checkout, login/register, and admin product management.
   - Test hairstyle CRUD, product associations, publishing, filtering, and public visibility.
   - Fix regressions before considering the work complete.

8. **Delivery**
   - Summarize files changed and architecture decisions.
   - List migrations and commands required to run them.
   - Report tests actually executed and their results.
   - Clearly disclose anything not completed or not verifiable.
   - Do not claim deployment success unless a deployment was actually performed and verified.

## Acceptance criteria

The work is complete only when all applicable criteria pass:

- [ ] Existing product-selling pages and purchase flows still work.
- [ ] Existing products remain intact; no duplicate product catalog is created.
- [ ] Customers can browse hairstyles in a Pinterest-inspired masonry/staggered gallery.
- [ ] Hairstyle cards show the hairstyle name and associated product-type badges.
- [ ] Example: a Slick Back card can show a Pomade badge when linked to a real existing pomade product.
- [ ] Clicking a product badge leads to a valid existing product or category destination.
- [ ] There is no required individual hairstyle detail page or newly created hairstyle detail route.
- [ ] Customers can search and filter the gallery.
- [ ] Admins can create, view, edit, publish/unpublish, feature, and safely delete/archive hairstyles.
- [ ] Admins can associate and disassociate existing products with hairstyles.
- [ ] All admin operations are protected by server-side authorization.
- [ ] The gallery and admin pages work on mobile, tablet, and desktop.
- [ ] Loading, empty, error, and validation states are handled.
- [ ] Accessibility and image performance have been checked.
- [ ] Lint/typecheck/tests/build pass, or any existing failures are documented accurately.
- [ ] Existing shop, cart, checkout, and admin product-management behavior has been regression-tested.

## Guardrails

- Do not rebuild the application from scratch.
- Do not replace the existing ecommerce homepage with a hairstyle-only website.
- Do not remove selling products, product categories, product detail pages, cart, checkout, orders, or payment behavior.
- Do not create one detail page per hairstyle.
- Do not hardcode fake products or product associations as the production data source.
- Do not invent product availability, stock, prices, or routes.
- Do not bypass or weaken authentication/authorization.
- Do not introduce an unrelated UI framework or large dependency without a clear need.
- Do not make broad unrelated refactors.
- Do not change branding arbitrarily; evolve the existing visual identity.
- Prefer small, reviewable, backward-compatible changes.

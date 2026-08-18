# Terra - Premium Shopify Theme

Terra is a complete, production-ready Shopify Online Store 2.0 ecommerce theme for a premium bamboo homeware brand. It is designed to feel like a premium Scandinavian/European lifestyle brand.

## Theme Features

- **Shopify Online Store 2.0 Architecture**: Full support for JSON templates, sections everywhere, and app blocks.
- **Premium Design System**: Scandinavian-inspired minimalism, warm ivory/bamboo palette, and elegant typography (Cormorant Garamond & Inter).
- **Responsive & Mobile-First**: Deliberate mobile layouts, touch-friendly components, and optimized for all screen sizes.
- **Performance Optimized**: Vanilla JavaScript, lazy-loaded images with `srcset`, CSS custom properties, and no heavy frameworks.
- **Conversion-Focused**: Sticky header, cart drawer with free shipping progress and recommendations, quick add, quick view, and predictive search.
- **Accessibility**: ARIA attributes, keyboard navigation, focus trapping, and `prefers-reduced-motion` support.
- **Theme Editor Ready**: Extensive section schemas, global theme settings, and fully customizable content.

## Architecture

The theme follows standard Shopify theme architecture:
- `assets/`: Theme CSS and vanilla JavaScript.
- `config/`: Global theme settings (`settings_schema.json`) and presets (`settings_data.json`).
- `layout/`: Main layout file (`theme.liquid`).
- `locales/`: Translation files (English default provided).
- `sections/`: Global and template-specific sections with JSON schemas.
- `snippets/`: Reusable Liquid components (cards, icons, buttons, modals, etc.).
- `templates/`: JSON templates for pages and customer areas.

## Local Development

To run this theme locally and connect it to a Shopify development store, use the [Shopify CLI](https://shopify.dev/docs/themes/tools/cli).

1. Install Shopify CLI if you haven't already.
2. Navigate to the theme directory:
   ```bash
   cd path/to/shopifytemplate
   ```
3. Authenticate and run the local development server:
   ```bash
   shopify theme dev
   ```
4. To check the theme for errors using Theme Check:
   ```bash
   shopify theme check
   ```

## Deployment

To deploy the theme to a Shopify store:
```bash
shopify theme push
```
Select your store and the target theme environment.

## Customization Highlights

- **Colors & Typography**: Managed in Theme Settings -> Colors/Typography.
- **Header**: Configurable sticky behavior, transparent mode on homepage, and mega menu support.
- **Hero Section**: Supports desktop/mobile images, video URLs, and overlay opacity.
- **Cart**: Switch between Cart Drawer and Cart Page, configure free shipping threshold, and manage recommendations.
- **Product Page**: Fully modular with blocks for title, price, description, variants, collapsible tabs, and related products.
# shopifytemplate

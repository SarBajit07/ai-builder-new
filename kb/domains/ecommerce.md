---
KB-VERSION: 1.0.0
PRIORITY: 90
SCOPE: domain/ecommerce
LAST-UPDATED: 2026-02-01
---

# E-commerce Domain Patterns

## Core Features
- **Product Grid**: Responsive display with hover effects, Price display, and "Add to Cart" quick actions.
- **Cart Management**: Persistent state, quantity updates, and mini-cart previews.
- **Checkout Flow**: Multi-step forms (Shipping -> Payment -> Review), validation, and success states.
- **Product Details**: Image galleries, variant selectors (size/color), and detailed descriptions.

## UI Requirements
- **Trust Elements**: High-quality imagery, badges (Free Shipping, Secure Payment), and customer reviews.
- **Navigation**: Clear categories, search bar with suggestions, and user account/cart icons in header.
- **Filter/Sort**: Sidebar or horizontal filters for price, category, and rating.

## Implementation Rules
- Use `framer-motion` for smooth product entrance animations.
- Implement "Out of Stock" states and badges.
- Ensure "Add to Cart" provides immediate visual feedback (toast or animation).
- Mobile-optimized "Buy Now" buttons (sticky if necessary).

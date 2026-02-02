
import { Template } from '../types';

export const TEMPLATES: Template[] = [
  {
    id: 'saas-landing',
    name: 'SaaS Landing Page',
    description: 'A professional landing page with hero, features, pricing, and FAQ sections.',
    prompt: 'Create a modern SaaS landing page for a cloud productivity tool. Include a glassmorphism hero section, 3 pricing tiers, a features grid with icons, and a smooth FAQ accordion.',
    type: 'website',
    icon: 'Globe'
  },
  {
    id: 'ecom-store',
    name: 'E-commerce UI',
    description: 'Modern storefront with product grid, categories, and shopping cart functionality.',
    prompt: 'Build a sleek e-commerce store interface for a luxury watch brand. Feature a product grid with hover effects, a functional cart sidebar, category filters, and a search bar.',
    type: 'webapp',
    icon: 'Smartphone'
  },
  {
    id: 'admin-dashboard',
    name: 'Admin Dashboard',
    description: 'A feature-rich analytics dashboard with charts, stats, and user management.',
    prompt: 'Create a dark-themed admin dashboard for a CRM system. Include a sidebar menu, 4 stats cards with colorful icons, a line chart for "Revenue", and a data table for recent users.',
    type: 'webapp',
    icon: 'Layout'
  },
  {
    id: 'portfolio-dark',
    name: 'Creative Portfolio',
    description: 'Minimalist dark portfolio for designers and developers.',
    prompt: 'Design a minimalist creative portfolio for a senior developer. Use a split-screen layout, a project masonry grid with large images, an "about" section with a skill cloud, and a footer with social links.',
    type: 'website',
    icon: 'User'
  },
  {
    id: 'app-waitlist',
    name: 'App Waitlist Page',
    description: 'High-converting coming soon page with email capture.',
    prompt: 'Build a high-converting waitlist page for a new AI mobile app. Feature a bold headline, a countdown timer, an email input with validation, and a mock-up of the mobile app screen.',
    type: 'website',
    icon: 'Zap'
  },
  {
    id: 'social-feed',
    name: 'Social Media Feed',
    description: 'Dynamic feed layout with post creation and interaction UI.',
    prompt: 'Create a social media feed UI similar to Instagram. Include a "stories" bar at the top, a post creation box, and a scrollable feed of cards with images, captions, and like/comment buttons.',
    type: 'webapp',
    icon: 'MessageSquare'
  }
];

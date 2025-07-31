# MideCook - Food Ordering & Delivery Application

A modern, full-featured food ordering and delivery application built with Next.js, TypeScript, and Tailwind CSS. Features both customer and admin interfaces with real-time order management, payment integration, and responsive design.

## 🚀 Features

### Customer Features
- **User Authentication** - Register, login, and profile management
- **Menu Browsing** - Browse food items by category with search functionality
- **Shopping Cart** - Add items, modify quantities, and manage orders
- **Order Placement** - Place orders with delivery address
- **Payment Integration** - Paystack integration for secure payments
- **Order History** - View past orders and track status
- **Responsive Design** - Works seamlessly on desktop and mobile
- **Dark/Light Mode** - Theme switching support

### Admin Features
- **Admin Dashboard** - Overview of orders, revenue, and customers
- **Menu Management** - Create, update, delete menu items with image upload
- **Order Management** - View and update order status
- **Customer Management** - View registered customers
- **Payment Management** - Track and confirm payments
- **Real-time Updates** - Live order status updates

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Animations**: Framer Motion
- **State Management**: React Hooks
- **API Integration**: Fetch API with custom hooks
- **Authentication**: JWT tokens with localStorage
- **Icons**: Lucide React
- **Theme**: next-themes for dark/light mode

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (version 18.0 or higher)
- **npm** or **yarn** package manager
- **Git** for version control

## 🏠 Local Development Setup

### 1. Clone the Repository

\`\`\`bash
git clone <your-repository-url>
cd midecook-app
\`\`\`

### 2. Install Dependencies

Using npm:
\`\`\`bash
npm install
\`\`\`

Using yarn:
\`\`\`bash
yarn install
\`\`\`

### 3. Environment Configuration

Create a `.env.local` file in the root directory:

\`\`\`env
# API Configuration
NEXT_PUBLIC_API_BASE_URL=https://foodie-tqgd.onrender.com

# Optional: Add other environment variables as needed
NEXT_PUBLIC_APP_NAME=MideCook
NEXT_PUBLIC_APP_VERSION=1.0.0
\`\`\`

### 4. Start Development Server

Using npm:
\`\`\`bash
npm run dev
\`\`\`

Using yarn:
\`\`\`bash
yarn dev
\`\`\`

The application will be available at `http://localhost:3000`

### 5. Build for Production (Local Testing)

\`\`\`bash
npm run build
npm run start
\`\`\`

## 🌐 Deployment Guide

### Option 1: Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications:

#### Method A: Deploy from GitHub

1. **Push to GitHub**:
   \`\`\`bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   \`\`\`

2. **Connect to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Sign up/login with your GitHub account
   - Click "New Project"
   - Import your repository
   - Configure project settings:
     - **Framework Preset**: Next.js
     - **Root Directory**: `./` (if app is in root)
     - **Build Command**: `npm run build`
     - **Output Directory**: `.next`

3. **Environment Variables**:
   - In Vercel dashboard, go to Project Settings → Environment Variables
   - Add your environment variables:
     \`\`\`
     NEXT_PUBLIC_API_BASE_URL=https://foodie-tqgd.onrender.com
     \`\`\`

4. **Deploy**:
   - Click "Deploy"
   - Your app will be live at `https://your-project-name.vercel.app`

#### Method B: Deploy with Vercel CLI

1. **Install Vercel CLI**:
   \`\`\`bash
   npm install -g vercel
   \`\`\`

2. **Login to Vercel**:
   \`\`\`bash
   vercel login
   \`\`\`

3. **Deploy**:
   \`\`\`bash
   vercel
   \`\`\`

4. **Set Environment Variables**:
   \`\`\`bash
   vercel env add NEXT_PUBLIC_API_BASE_URL
   # Enter: https://foodie-tqgd.onrender.com
   \`\`\`

5. **Redeploy with Environment Variables**:
   \`\`\`bash
   vercel --prod
   \`\`\`

### Option 2: Netlify

1. **Build the Application**:
   \`\`\`bash
   npm run build
   npm run export  # If using static export
   \`\`\`

2. **Deploy to Netlify**:
   - Go to [netlify.com](https://netlify.com)
   - Drag and drop your `out` folder (for static export) or `dist` folder
   - Or connect your GitHub repository

3. **Configure Build Settings**:
   - **Build Command**: `npm run build`
   - **Publish Directory**: `.next` or `out`

4. **Environment Variables**:
   - Go to Site Settings → Environment Variables
   - Add your variables

### Option 3: Railway

1. **Install Railway CLI**:
   \`\`\`bash
   npm install -g @railway/cli
   \`\`\`

2. **Login and Deploy**:
   \`\`\`bash
   railway login
   railway init
   railway up
   \`\`\`

3. **Set Environment Variables**:
   \`\`\`bash
   railway variables set NEXT_PUBLIC_API_BASE_URL=https://foodie-tqgd.onrender.com
   \`\`\`

### Option 4: DigitalOcean App Platform

1. **Create App**:
   - Go to DigitalOcean → Apps
   - Create new app from GitHub repository

2. **Configure Build**:
   - **Build Command**: `npm run build`
   - **Run Command**: `npm start`

3. **Environment Variables**:
   - Add in App Settings → Environment Variables

### Option 5: AWS Amplify

1. **Connect Repository**:
   - Go to AWS Amplify Console
   - Connect your GitHub repository

2. **Build Settings** (amplify.yml):
   \`\`\`yaml
   version: 1
   frontend:
     phases:
       preBuild:
         commands:
           - npm install
       build:
         commands:
           - npm run build
     artifacts:
       baseDirectory: .next
       files:
         - '**/*'
     cache:
       paths:
         - node_modules/**/*
   \`\`\`

## 🔧 Configuration

### API Configuration

The application connects to your backend API. Update the base URL in `lib/api.ts`:

\`\`\`typescript
const BASE_URL = "https://foodie-tqgd.onrender.com"
\`\`\`

### Theme Configuration

Customize themes in `tailwind.config.ts`:

\`\`\`typescript
module.exports = {
  // ... other config
  theme: {
    extend: {
      colors: {
        // Customize your brand colors
        primary: {
          50: '#fff7ed',
          500: '#f97316', // Orange
          600: '#ea580c',
        }
      }
    }
  }
}
\`\`\`

## 📱 Testing

### Local Testing

1. **Development Mode**:
   \`\`\`bash
   npm run dev
   \`\`\`

2. **Production Build Testing**:
   \`\`\`bash
   npm run build
   npm run start
   \`\`\`

3. **Linting**:
   \`\`\`bash
   npm run lint
   \`\`\`

### Testing Checklist

- [ ] User registration and login
- [ ] Menu browsing and filtering
- [ ] Add items to cart
- [ ] Place orders
- [ ] Payment flow (test mode)
- [ ] Admin login
- [ ] Menu management (CRUD)
- [ ] Order management
- [ ] Image upload functionality
- [ ] Responsive design on mobile
- [ ] Theme switching

## 🚨 Troubleshooting

### Common Issues

1. **Build Errors**:
   \`\`\`bash
   # Clear Next.js cache
   rm -rf .next
   npm run build
   \`\`\`

2. **API Connection Issues**:
   - Check if backend API is running
   - Verify API base URL in environment variables
   - Check CORS settings on backend

3. **Image Upload Issues**:
   - Verify upload endpoint is accessible
   - Check file size limits
   - Ensure proper file types are allowed

4. **Authentication Issues**:
   - Clear localStorage: `localStorage.clear()`
   - Check JWT token expiration
   - Verify API endpoints

### Environment Variables Not Working

1. **Restart Development Server**:
   \`\`\`bash
   # Stop server (Ctrl+C)
   npm run dev
   \`\`\`

2. **Check Variable Names**:
   - Must start with `NEXT_PUBLIC_` for client-side access
   - No spaces around `=` in `.env.local`

3. **Verify File Location**:
   - `.env.local` should be in project root
   - Not in subdirectories

## 📚 Project Structure

\`\`\`
midecook-app/
├── app/                    # Next.js app directory
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page component
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── admin-*.tsx       # Admin components
│   ├── auth-screen.tsx   # Authentication
│   ├── home-screen.tsx   # Home page
│   └── ...               # Other components
├── hooks/                # Custom React hooks
├── lib/                  # Utility functions
│   ├── api.ts           # API integration
│   └── utils.ts         # Helper functions
├── public/              # Static assets
├── .env.local          # Environment variables
├── next.config.js      # Next.js configuration
├── package.json        # Dependencies
├── tailwind.config.ts  # Tailwind configuration
└── tsconfig.json       # TypeScript configuration
\`\`\`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues:

1. Check this README for common solutions
2. Search existing GitHub issues
3. Create a new issue with detailed description
4. Include error messages and steps to reproduce

## 🔄 Updates

To update the application:

1. **Pull Latest Changes**:
   \`\`\`bash
   git pull origin main
   \`\`\`

2. **Update Dependencies**:
   \`\`\`bash
   npm update
   \`\`\`

3. **Rebuild**:
   \`\`\`bash
   npm run build
   \`\`\`

4. **Redeploy** (if using manual deployment)

---

**Happy Coding! 🚀**

For more information about Next.js deployment, visit the [Next.js deployment documentation](https://nextjs.org/docs/deployment).
